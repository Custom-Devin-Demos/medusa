import {
  ConfirmPickupReservationDTO,
  IPickupModuleService,
} from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

/**
 * The reservation to confirm.
 */
export type ConfirmPickupReservationStepInput = ConfirmPickupReservationDTO

export const confirmPickupReservationStepId = "confirm-pickup-reservation"
/**
 * This step confirms a held pickup reservation and attaches it to an order. The
 * reservation is put back into the `held` status if the workflow it runs in fails.
 *
 * @example
 * const data = confirmPickupReservationStep({
 *   reservation_id: "pures_123",
 *   order_id: "order_123"
 * })
 */
export const confirmPickupReservationStep = createStep(
  confirmPickupReservationStepId,
  async (data: ConfirmPickupReservationStepInput, { container }) => {
    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    const reservation = await service.retrievePickupReservation(
      data.reservation_id
    )

    const confirmed = await service.confirmReservation(data)

    return new StepResponse(confirmed, {
      id: reservation.id,
      status: reservation.status,
      order_id: reservation.order_id,
      expires_at: reservation.expires_at,
    })
  },
  async (previous, { container }) => {
    if (!previous) {
      return
    }

    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    await service.updatePickupReservations([previous])
  }
)
