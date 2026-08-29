import {
  CreatePickupScheduleDTO,
  IPickupModuleService,
} from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

/**
 * The pickup schedules to create.
 */
export type CreatePickupSchedulesStepInput = CreatePickupScheduleDTO[]

export const createPickupSchedulesStepId = "create-pickup-schedules"
/**
 * This step creates pickup schedules.
 *
 * @example
 * const data = createPickupSchedulesStep([{
 *   location_id: "sloc_123",
 *   day_of_week: 1,
 *   opens_at: "10:00",
 *   closes_at: "20:00"
 * }])
 */
export const createPickupSchedulesStep = createStep(
  createPickupSchedulesStepId,
  async (data: CreatePickupSchedulesStepInput, { container }) => {
    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    const created = await service.createPickupSchedules(data)

    return new StepResponse(
      created,
      created.map((schedule) => schedule.id)
    )
  },
  async (createdIds, { container }) => {
    if (!createdIds?.length) {
      return
    }

    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    await service.deletePickupSchedules(createdIds)
  }
)
