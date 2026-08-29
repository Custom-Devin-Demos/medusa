import {
  ConfirmPickupReservationDTO,
  PickupReservationDTO,
} from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import {
  WorkflowData,
  WorkflowResponse,
  createWorkflow,
  transform,
} from "@medusajs/framework/workflows-sdk"
import { createRemoteLinkStep } from "../../common"
import { confirmPickupReservationStep } from "../steps"

/**
 * The reservation to confirm and the order it belongs to.
 */
export type ConfirmPickupReservationWorkflowInput = ConfirmPickupReservationDTO

/**
 * The confirmed reservation.
 */
export type ConfirmPickupReservationWorkflowOutput = PickupReservationDTO

export const confirmPickupReservationWorkflowId = "confirm-pickup-reservation"
/**
 * This workflow confirms a held pickup reservation and links it to the order it
 * was placed for. The capacity the hold took in its slot is kept.
 *
 * It is the seam that a checkout flow uses once an order exists for the cart that
 * placed the hold.
 *
 * @example
 * const { result } = await confirmPickupReservationWorkflow(container)
 * .run({
 *   input: {
 *     reservation_id: "pures_123",
 *     order_id: "order_123"
 *   }
 * })
 *
 * @summary
 *
 * Confirm a pickup reservation for an order.
 */
export const confirmPickupReservationWorkflow = createWorkflow(
  confirmPickupReservationWorkflowId,
  (
    input: WorkflowData<ConfirmPickupReservationWorkflowInput>
  ): WorkflowResponse<ConfirmPickupReservationWorkflowOutput> => {
    const reservation = confirmPickupReservationStep(input)

    const orderReservationLink = transform({ input, reservation }, (data) => {
      return [
        {
          [Modules.ORDER]: { order_id: data.input.order_id },
          [Modules.PICKUP]: { pickup_reservation_id: data.reservation.id },
        },
      ]
    })

    createRemoteLinkStep(orderReservationLink).config({
      name: "order-pickup-reservation-link",
    })

    return new WorkflowResponse(reservation)
  }
)
