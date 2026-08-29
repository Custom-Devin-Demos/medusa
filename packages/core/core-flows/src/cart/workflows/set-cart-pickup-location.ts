import {
  AdditionalData,
  ConfirmVariantInventoryWorkflowInputDTO,
} from "@medusajs/framework/types"
import {
  CartWorkflowEvents,
  Modules,
  deduplicate,
} from "@medusajs/framework/utils"
import {
  WorkflowData,
  WorkflowResponse,
  createHook,
  createWorkflow,
  transform,
  when,
} from "@medusajs/framework/workflows-sdk"
import { useQueryGraphStep } from "../../common"
import { createRemoteLinkStep } from "../../common/steps/create-remote-links"
import { dismissRemoteLinkStep } from "../../common/steps/dismiss-remote-links"
import { emitEventStep } from "../../common/steps/emit-event"
import { validateCartStep } from "../steps/validate-cart"
import { validateCartPickupLocationStep } from "../steps/validate-cart-pickup-location"
import { productVariantsFields } from "../utils/fields"
import { requiredVariantFieldsForInventoryConfirmation } from "../utils/prepare-confirm-inventory-input"
import { confirmVariantInventoryWorkflow } from "./confirm-variant-inventory"

/**
 * The details of the cart's pickup location.
 */
export interface SetCartPickupLocationWorkflowInput {
  /**
   * The ID of the cart to set the pickup location of.
   */
  cart_id: string
  /**
   * The ID of the stock location to pick the cart's items up at.
   */
  location_id: string
}

const cartFields = [
  "id",
  "completed_at",
  "sales_channel_id",
  "items.id",
  "items.variant_id",
  "items.quantity",
  "pickup_location.id",
]

const locationFields = ["id", "name", "metadata", "sales_channels.id"]

const variantFields = deduplicate([
  ...productVariantsFields,
  ...requiredVariantFieldsForInventoryConfirmation,
])

export const setCartPickupLocationWorkflowId = "set-cart-pickup-location"
/**
 * This workflow assigns a pickup location to a cart, so that the cart's items
 * are confirmed and reserved in that location only. It validates that the stock
 * location is enabled for pickup and associated with the cart's sales channel,
 * replaces the cart's existing pickup location, then confirms that every line
 * item is available in the new location.
 *
 * @example
 * const { result } = await setCartPickupLocationWorkflow(container)
 *   .run({
 *     input: {
 *       cart_id: "cart_123",
 *       location_id: "sloc_123",
 *     }
 *   })
 *
 * @summary
 *
 * Set the pickup location of a cart.
 *
 * @property hooks.validate - This hook is executed after the cart and location are validated and before the pickup location is set. You can consume this hook to perform any custom validation. If validation fails, you can throw an error to stop the workflow execution.
 */
export const setCartPickupLocationWorkflow = createWorkflow(
  setCartPickupLocationWorkflowId,
  (
    input: WorkflowData<SetCartPickupLocationWorkflowInput & AdditionalData>
  ) => {
    const { data: cart } = useQueryGraphStep({
      entity: "cart",
      filters: { id: input.cart_id },
      fields: cartFields,
      options: { throwIfKeyNotFound: true, isList: false },
    }).config({ name: "get-cart" })

    validateCartStep({ cart })

    const { data: location } = useQueryGraphStep({
      entity: "stock_location",
      filters: { id: input.location_id },
      fields: locationFields,
      options: { throwIfKeyNotFound: true, isList: false },
    }).config({ name: "get-pickup-location" })

    validateCartPickupLocationStep({ cart, location })

    const validate = createHook("validate", {
      input,
      cart,
      location,
    })

    const linksToDismiss = transform({ cart }, ({ cart }) => {
      const existingLocationId = cart.pickup_location?.id

      if (!existingLocationId) {
        return []
      }

      return [
        {
          [Modules.CART]: { cart_id: cart.id },
          [Modules.STOCK_LOCATION]: { stock_location_id: existingLocationId },
        },
      ]
    })

    dismissRemoteLinkStep(linksToDismiss)

    const linksToCreate = transform(
      { cart, location },
      ({ cart, location }) => {
        return [
          {
            [Modules.CART]: { cart_id: cart.id },
            [Modules.STOCK_LOCATION]: { stock_location_id: location.id },
          },
        ]
      }
    )

    createRemoteLinkStep(linksToCreate)

    const locationIds = transform({ input }, ({ input }) => [input.location_id])

    const variantIds = transform({ cart }, ({ cart }) => {
      return deduplicate(
        (cart.items ?? [])
          .map((item) => item.variant_id)
          .filter((variantId): variantId is string => !!variantId)
      )
    })

    when("has-items-to-confirm", { variantIds }, ({ variantIds }) => {
      return !!variantIds.length
    }).then(() => {
      const { data: variants } = useQueryGraphStep({
        entity: "variants",
        fields: variantFields,
        filters: { id: variantIds },
      }).config({ name: "get-variants" })

      const items = transform({ cart }, ({ cart }) => {
        return (cart.items ?? []).map((item) => ({
          id: item.id,
          variant_id: item.variant_id,
          quantity: item.quantity,
        }))
      })

      confirmVariantInventoryWorkflow.runAsStep({
        input: {
          sales_channel_id: cart.sales_channel_id,
          location_ids: locationIds,
          variants:
            variants as unknown as ConfirmVariantInventoryWorkflowInputDTO["variants"],
          items,
        },
      })
    })

    emitEventStep({
      eventName: CartWorkflowEvents.UPDATED,
      data: { id: input.cart_id },
    })

    return new WorkflowResponse(void 0, {
      hooks: [validate] as const,
    })
  }
)
