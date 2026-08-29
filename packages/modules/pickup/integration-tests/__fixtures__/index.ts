import { IPickupModuleService, PickupTypes } from "@medusajs/framework/types"

export const LOCATION_ID = "sloc_test_restaurant"

/**
 * A Monday, used so that the generated schedules land on a known week day.
 */
export const MONDAY = "2030-01-07T00:00:00.000Z"
export const TUESDAY = "2030-01-08T00:00:00.000Z"

export const createScheduleFixture = async (
  service: IPickupModuleService,
  data: Partial<PickupTypes.CreatePickupScheduleDTO> = {}
): Promise<PickupTypes.PickupScheduleDTO> => {
  return await service.createPickupSchedules({
    location_id: LOCATION_ID,
    day_of_week: 1,
    opens_at: "10:00",
    closes_at: "12:00",
    slot_duration_minutes: 30,
    capacity_per_slot: 2,
    lead_time_minutes: 0,
    ...data,
  })
}
