import {
  IPickupModuleService,
  UpdatePickupScheduleDTO,
} from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

/**
 * The pickup schedules to update.
 */
export type UpdatePickupSchedulesStepInput = UpdatePickupScheduleDTO[]

export const updatePickupSchedulesStepId = "update-pickup-schedules"
/**
 * This step updates pickup schedules.
 *
 * @example
 * const data = updatePickupSchedulesStep([{
 *   id: "pusch_123",
 *   capacity_per_slot: 4
 * }])
 */
export const updatePickupSchedulesStep = createStep(
  updatePickupSchedulesStepId,
  async (data: UpdatePickupSchedulesStepInput, { container }) => {
    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    const previous = await service.listPickupSchedules({
      id: data.map((schedule) => schedule.id),
    })

    const updated = await service.updatePickupSchedules(data)

    return new StepResponse(updated, previous)
  },
  async (previous, { container }) => {
    if (!previous?.length) {
      return
    }

    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    await service.updatePickupSchedules(
      previous.map((schedule) => ({
        id: schedule.id,
        location_id: schedule.location_id,
        day_of_week: schedule.day_of_week,
        opens_at: schedule.opens_at,
        closes_at: schedule.closes_at,
        slot_duration_minutes: schedule.slot_duration_minutes,
        capacity_per_slot: schedule.capacity_per_slot,
        lead_time_minutes: schedule.lead_time_minutes,
        is_active: schedule.is_active,
        metadata: schedule.metadata,
      }))
    )
  }
)
