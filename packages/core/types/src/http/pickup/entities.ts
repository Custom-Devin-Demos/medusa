import { PickupReservationStatus, PickupSlotStatus } from "../../pickup/common"

/**
 * A recurring weekly pickup template of a location.
 */
export interface BasePickupSchedule {
  /**
   * The ID of the pickup schedule.
   */
  id: string

  /**
   * The ID of the stock location the schedule belongs to.
   */
  location_id: string

  /**
   * The day of the week the schedule applies to, where 0 is Sunday and 6 is Saturday.
   */
  day_of_week: number

  /**
   * The time of day the location opens for pickup, formatted as "HH:mm".
   */
  opens_at: string

  /**
   * The time of day the location closes for pickup, formatted as "HH:mm".
   */
  closes_at: string

  /**
   * The duration of a single pickup slot in minutes.
   */
  slot_duration_minutes: number

  /**
   * The number of reservations a single pickup slot accepts.
   */
  capacity_per_slot: number

  /**
   * The minimum number of minutes between the moment of generation and the start of a slot.
   */
  lead_time_minutes: number

  /**
   * Whether slots are generated from this schedule.
   */
  is_active: boolean

  /**
   * Holds custom data in key-value pairs.
   */
  metadata?: Record<string, unknown> | null

  created_at: string
  updated_at: string
  deleted_at: string | null
}

/**
 * A concrete, capacity-limited pickup window.
 */
export interface BasePickupSlot {
  /**
   * The ID of the pickup slot.
   */
  id: string

  /**
   * The ID of the schedule the slot was generated from.
   */
  schedule_id: string

  /**
   * The ID of the stock location the slot belongs to.
   */
  location_id: string

  /**
   * The date and time the pickup window starts at.
   */
  starts_at: string

  /**
   * The date and time the pickup window ends at.
   */
  ends_at: string

  /**
   * The number of reservations the slot accepts.
   */
  capacity: number

  /**
   * The number of reservations currently held or confirmed on the slot.
   */
  reserved_count: number

  /**
   * The status of the slot.
   */
  status: PickupSlotStatus

  /**
   * Holds custom data in key-value pairs.
   */
  metadata?: Record<string, unknown> | null

  created_at: string
  updated_at: string
  deleted_at: string | null
}

/**
 * A hold or confirmed booking of a pickup slot.
 */
export interface BasePickupReservation {
  /**
   * The ID of the pickup reservation.
   */
  id: string

  /**
   * The ID of the slot the reservation belongs to.
   */
  slot_id: string

  /**
   * The ID of the cart the reservation was made for.
   */
  cart_id: string | null

  /**
   * The ID of the order the reservation was confirmed for.
   */
  order_id: string | null

  /**
   * The ID of the customer the reservation was made for.
   */
  customer_id: string | null

  /**
   * The status of the reservation.
   */
  status: PickupReservationStatus

  /**
   * The date and time a held reservation expires at.
   */
  expires_at: string | null

  /**
   * Holds custom data in key-value pairs.
   */
  metadata?: Record<string, unknown> | null

  created_at: string
  updated_at: string
  deleted_at: string | null
}
