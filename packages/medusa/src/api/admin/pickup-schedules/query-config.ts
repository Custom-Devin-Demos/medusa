export const defaultAdminPickupScheduleFields = [
  "id",
  "location_id",
  "day_of_week",
  "opens_at",
  "closes_at",
  "slot_duration_minutes",
  "capacity_per_slot",
  "lead_time_minutes",
  "is_active",
  "metadata",
  "created_at",
  "updated_at",
]

export const retrieveTransformQueryConfig = {
  defaults: defaultAdminPickupScheduleFields,
  isList: false,
}

export const listTransformQueryConfig = {
  ...retrieveTransformQueryConfig,
  isList: true,
}
