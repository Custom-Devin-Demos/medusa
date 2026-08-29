import {
  GeneratePickupSlotsDTO,
  IPickupModuleService,
} from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

/**
 * The location and date range to generate pickup slots for.
 */
export type GeneratePickupSlotsStepInput = GeneratePickupSlotsDTO

export const generatePickupSlotsStepId = "generate-pickup-slots"
/**
 * This step materializes the pickup slots of a location for a date range from its
 * active pickup schedules. Slots that already exist are left untouched.
 *
 * @example
 * const data = generatePickupSlotsStep({
 *   location_id: "sloc_123",
 *   from: "2026-01-01T00:00:00.000Z",
 *   to: "2026-01-07T00:00:00.000Z"
 * })
 */
export const generatePickupSlotsStep = createStep(
  generatePickupSlotsStepId,
  async (data: GeneratePickupSlotsStepInput, { container }) => {
    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    const created = await service.generateSlots(data)

    return new StepResponse(
      created,
      created.map((slot) => slot.id)
    )
  },
  async (createdIds, { container }) => {
    if (!createdIds?.length) {
      return
    }

    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    await service.deletePickupSlots(createdIds)
  }
)
