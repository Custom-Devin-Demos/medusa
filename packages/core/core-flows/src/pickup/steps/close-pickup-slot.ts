import { IPickupModuleService, PickupSlotDTO } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

/**
 * The ID of the pickup slot to close.
 */
export type ClosePickupSlotStepInput = {
  slot_id: string
}

export const closePickupSlotStepId = "close-pickup-slot"
/**
 * This step closes a pickup slot so that no new reservation can be held on it.
 * The reservations that are already held or confirmed on it are kept.
 *
 * @example
 * const data = closePickupSlotStep({ slot_id: "puslot_123" })
 */
export const closePickupSlotStep = createStep(
  closePickupSlotStepId,
  async (data: ClosePickupSlotStepInput, { container }) => {
    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    const previous = await service.retrievePickupSlot(data.slot_id)

    const [slot] = await service.updatePickupSlots([
      { id: data.slot_id, status: "closed" },
    ])

    return new StepResponse<PickupSlotDTO, PickupSlotDTO>(slot, previous)
  },
  async (previous, { container }) => {
    if (!previous) {
      return
    }

    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    await service.updatePickupSlots([
      { id: previous.id, status: previous.status },
    ])
  }
)
