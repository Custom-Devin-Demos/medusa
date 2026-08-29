import { HttpTypes, PickupSlotDTO } from "@medusajs/framework/types"

export const toAdminPickupSlot = (
  slot: PickupSlotDTO
): HttpTypes.AdminPickupSlot => {
  const available_capacity = Math.max(slot.capacity - slot.reserved_count, 0)

  return {
    ...slot,
    starts_at: new Date(slot.starts_at).toISOString(),
    ends_at: new Date(slot.ends_at).toISOString(),
    created_at: new Date(slot.created_at).toISOString(),
    updated_at: new Date(slot.updated_at).toISOString(),
    deleted_at: slot.deleted_at
      ? new Date(slot.deleted_at).toISOString()
      : null,
    available_capacity,
    utilization: slot.capacity ? slot.reserved_count / slot.capacity : 0,
  }
}
