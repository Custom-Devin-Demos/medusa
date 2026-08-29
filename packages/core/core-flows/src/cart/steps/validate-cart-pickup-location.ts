import { MedusaError, isPickupLocation } from "@medusajs/framework/utils"
import { createStep } from "@medusajs/framework/workflows-sdk"

/**
 * The details of the cart and pickup location to validate.
 */
export interface ValidateCartPickupLocationStepInput {
  /**
   * The cart to set the pickup location of.
   */
  cart: {
    /**
     * The cart's ID.
     */
    id: string
    /**
     * The ID of the cart's sales channel.
     */
    sales_channel_id?: string | null
  }
  /**
   * The stock location to use as the cart's pickup location.
   */
  location: {
    /**
     * The stock location's ID.
     */
    id: string
    /**
     * The stock location's metadata, holding its pickup configuration.
     */
    metadata?: Record<string, unknown> | null
    /**
     * The sales channels the stock location is associated with.
     */
    sales_channels?: { id: string }[] | null
  }
}

export const validateCartPickupLocationStepId = "validate-cart-pickup-location"
/**
 * This step validates that a stock location can be used as a cart's pickup
 * location. It throws an error if the location isn't pickup-enabled, or if it
 * isn't associated with the cart's sales channel.
 *
 * @example
 * validateCartPickupLocationStep({
 *   cart: {
 *     id: "cart_123",
 *     sales_channel_id: "sc_123",
 *   },
 *   location: {
 *     id: "sloc_123",
 *     metadata: { pickup_enabled: true },
 *     sales_channels: [{ id: "sc_123" }],
 *   },
 * })
 */
export const validateCartPickupLocationStep = createStep(
  validateCartPickupLocationStepId,
  async (data: ValidateCartPickupLocationStepInput) => {
    const { cart, location } = data

    if (!isPickupLocation(location)) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Stock location ${location.id} is not enabled for pickup.`
      )
    }

    if (!cart.sales_channel_id) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Cart ${cart.id} does not have a sales channel, so its pickup location cannot be set.`
      )
    }

    const isInSalesChannel = (location.sales_channels ?? []).some(
      (salesChannel) => salesChannel.id === cart.sales_channel_id
    )

    if (!isInSalesChannel) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Stock location ${location.id} is not associated with sales channel ${cart.sales_channel_id}.`
      )
    }
  }
)
