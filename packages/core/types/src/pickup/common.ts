import { BaseFilterable, OperatorMap } from "../dal"

/**
 * The status of a pickup slot.
 */
export type PickupSlotStatus = "open" | "full" | "closed"

/**
 * The status of a pickup reservation.
 */
export type PickupReservationStatus = "held" | "confirmed" | "released"

/**
 * The pickup schedule details. A schedule is a recurring weekly template that
 * pickup slots are materialized from.
 */
export interface PickupScheduleDTO {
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
   * The local time of day the location opens for pickup, formatted as "HH:mm".
   */
  opens_at: string

  /**
   * The local time of day the location closes for pickup, formatted as "HH:mm".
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

  /**
   * The date and time the schedule was created.
   */
  created_at: Date | string

  /**
   * The date and time the schedule was updated.
   */
  updated_at: Date | string

  /**
   * The date and time the schedule was deleted.
   */
  deleted_at: Date | string | null
}

/**
 * The pickup slot details. A slot is a concrete, capacity-limited pickup window.
 */
export interface PickupSlotDTO {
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
  starts_at: Date | string

  /**
   * The date and time the pickup window ends at.
   */
  ends_at: Date | string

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

  /**
   * The date and time the slot was created.
   */
  created_at: Date | string

  /**
   * The date and time the slot was updated.
   */
  updated_at: Date | string

  /**
   * The date and time the slot was deleted.
   */
  deleted_at: Date | string | null
}

/**
 * The pickup reservation details.
 */
export interface PickupReservationDTO {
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
  expires_at: Date | string | null

  /**
   * Holds custom data in key-value pairs.
   */
  metadata?: Record<string, unknown> | null

  /**
   * The date and time the reservation was created.
   */
  created_at: Date | string

  /**
   * The date and time the reservation was updated.
   */
  updated_at: Date | string

  /**
   * The date and time the reservation was deleted.
   */
  deleted_at: Date | string | null
}

/**
 * The filters to apply on the retrieved pickup schedules.
 */
export interface FilterablePickupScheduleProps
  extends BaseFilterable<FilterablePickupScheduleProps> {
  id?: string | string[]
  location_id?: string | string[]
  day_of_week?: number | number[]
  is_active?: boolean
  created_at?: OperatorMap<string>
  updated_at?: OperatorMap<string>
  deleted_at?: OperatorMap<string>
}

/**
 * The filters to apply on the retrieved pickup slots.
 */
export interface FilterablePickupSlotProps
  extends BaseFilterable<FilterablePickupSlotProps> {
  id?: string | string[]
  schedule_id?: string | string[]
  location_id?: string | string[]
  status?: PickupSlotStatus | PickupSlotStatus[]
  starts_at?: OperatorMap<string>
  ends_at?: OperatorMap<string>
  created_at?: OperatorMap<string>
  updated_at?: OperatorMap<string>
  deleted_at?: OperatorMap<string>
}

/**
 * The filters to apply on the retrieved pickup reservations.
 */
export interface FilterablePickupReservationProps
  extends BaseFilterable<FilterablePickupReservationProps> {
  id?: string | string[]
  slot_id?: string | string[]
  cart_id?: string | string[]
  order_id?: string | string[]
  customer_id?: string | string[]
  status?: PickupReservationStatus | PickupReservationStatus[]
  expires_at?: OperatorMap<string>
  created_at?: OperatorMap<string>
  updated_at?: OperatorMap<string>
  deleted_at?: OperatorMap<string>
}
