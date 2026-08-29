import {
  HoldPickupSlotDTO,
  IPickupModuleService,
} from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

/**
 * The hold to place on a pickup slot.
 */
export type HoldPickupSlotStepInput = HoldPickupSlotDTO

export const holdPickupSlotStepId = "hold-pickup-slot"
/**
 * This step holds a spot in a pickup slot. The hold is released again if the
 * workflow it runs in fails.
 *
 * @example
 * const data = holdPickupSlotStep({
 *   slot_id: "puslot_123",
 *   cart_id: "cart_123",
 *   hold_ttl_seconds: 900
 * })
 */
export const holdPickupSlotStep = createStep(
  holdPickupSlotStepId,
  async (data: HoldPickupSlotStepInput, { container }) => {
    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    const reservation = await service.holdSlot(data)

    return new StepResponse(reservation, reservation.id)
  },
  async (reservationId, { container }) => {
    if (!reservationId) {
      return
    }

    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    await service.releaseReservation({ reservation_id: reservationId })
  }
)
