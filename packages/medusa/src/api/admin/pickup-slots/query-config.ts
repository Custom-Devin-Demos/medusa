export const defaultAdminPickupSlotFields = [
  "id",
  "schedule_id",
  "location_id",
  "starts_at",
  "ends_at",
  "capacity",
  "reserved_count",
  "status",
  "metadata",
  "created_at",
  "updated_at",
]

export const retrieveTransformQueryConfig = {
  defaults: defaultAdminPickupSlotFields,
  isList: false,
}

export const listTransformQueryConfig = {
  ...retrieveTransformQueryConfig,
  isList: true,
}
