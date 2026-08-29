import { IPickupModuleService } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

/**
 * The IDs of the pickup schedules to delete.
 */
export type DeletePickupSchedulesStepInput = string[]

export const deletePickupSchedulesStepId = "delete-pickup-schedules"
/**
 * This step soft deletes pickup schedules. The slots that were already generated
 * from them are kept.
 *
 * @example
 * deletePickupSchedulesStep(["pusch_123"])
 */
export const deletePickupSchedulesStep = createStep(
  deletePickupSchedulesStepId,
  async (ids: DeletePickupSchedulesStepInput, { container }) => {
    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    await service.softDeletePickupSchedules(ids)

    return new StepResponse(void 0, ids)
  },
  async (ids, { container }) => {
    if (!ids?.length) {
      return
    }

    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    await service.restorePickupSchedules(ids)
  }
)
