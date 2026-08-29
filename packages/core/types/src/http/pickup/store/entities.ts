import { BasePickupReservation, BasePickupSlot } from "../entities"

export interface StorePickupSlot
  extends Omit<
    BasePickupSlot,
    "reserved_count" | "metadata" | "deleted_at" | "created_at" | "updated_at"
  > {
  /**
   * The number of reservations the slot still accepts.
   */
  available_capacity: number
}

export interface StorePickupReservation
  extends Omit<BasePickupReservation, "metadata" | "deleted_at"> {}
