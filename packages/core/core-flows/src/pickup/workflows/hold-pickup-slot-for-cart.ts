import { PickupReservationDTO } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import {
  WorkflowData,
  WorkflowResponse,
  createWorkflow,
  transform,
} from "@medusajs/framework/workflows-sdk"
import { createRemoteLinkStep } from "../../common"
import { acquireLockStep } from "../../locking/steps/acquire-lock"
import { releaseLockStep } from "../../locking/steps/release-lock"
import { holdPickupSlotStep, releaseCartPickupHoldsStep } from "../steps"

const THIRTY_SECONDS = 30
const TWO_MINUTES = 60 * 2

export interface HoldPickupSlotForCartWorkflowInput {
  /**
   * The ID of the slot to hold.
   */
  slot_id: string

  /**
   * The ID of the cart the slot is held for.
   */
  cart_id: string

  /**
   * The ID of the customer the slot is held for.
   */
  customer_id?: string | null

  /**
   * The number of seconds the hold is valid for. If not provided, the hold does not expire.
   */
  hold_ttl_seconds?: number
}

/**
 * The reservation that holds the slot for the cart.
 */
export type HoldPickupSlotForCartWorkflowOutput = PickupReservationDTO

export const holdPickupSlotForCartWorkflowId = "hold-pickup-slot-for-cart"
/**
 * This workflow holds a pickup slot for a cart, replacing any pickup slot the cart
 * held before, and links the reservation to the cart.
 *
 * The slot is locked for the duration of the workflow so that two simultaneous
 * checkouts cannot oversell the same pickup window. The hold is released again if
 * a later step of the workflow, or of the workflow it runs in, fails.
 *
 * @example
 * const { result } = await holdPickupSlotForCartWorkflow(container)
 * .run({
 *   input: {
 *     slot_id: "puslot_123",
 *     cart_id: "cart_123",
 *     hold_ttl_seconds: 900
 *   }
 * })
 *
 * @summary
 *
 * Hold a pickup slot for a cart.
 */
export const holdPickupSlotForCartWorkflow = createWorkflow(
  holdPickupSlotForCartWorkflowId,
  (
    input: WorkflowData<HoldPickupSlotForCartWorkflowInput>
  ): WorkflowResponse<HoldPickupSlotForCartWorkflowOutput> => {
    acquireLockStep({
      key: input.slot_id,
      timeout: THIRTY_SECONDS,
      ttl: TWO_MINUTES,
      executeOnSubWorkflow: true,
    })

    const reservation = holdPickupSlotStep({
      slot_id: input.slot_id,
      cart_id: input.cart_id,
      customer_id: input.customer_id,
      hold_ttl_seconds: input.hold_ttl_seconds,
    })

    const previousHolds = transform(
      { input, reservation },
      ({ input, reservation }) => {
        return {
          cart_id: input.cart_id,
          keep_reservation_ids: [reservation.id],
        }
      }
    )

    releaseCartPickupHoldsStep(previousHolds)

    const cartReservationLink = transform({ input, reservation }, (data) => {
      return [
        {
          [Modules.CART]: { cart_id: data.input.cart_id },
          [Modules.PICKUP]: { pickup_reservation_id: data.reservation.id },
        },
      ]
    })

    createRemoteLinkStep(cartReservationLink).config({
      name: "cart-pickup-reservation-link",
    })

    releaseLockStep({
      key: input.slot_id,
    })

    return new WorkflowResponse(reservation)
  }
)
