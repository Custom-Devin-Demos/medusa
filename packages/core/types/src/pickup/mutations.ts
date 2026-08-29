import { PickupReservationStatus, PickupSlotStatus } from "./common"

/**
 * The pickup schedule to be created.
 */
export interface CreatePickupScheduleDTO {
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
  slot_duration_minutes?: number

  /**
   * The number of reservations a single pickup slot accepts.
   */
  capacity_per_slot?: number

  /**
   * The minimum number of minutes between the moment of generation and the start of a slot.
   */
  lead_time_minutes?: number

  /**
   * Whether slots are generated from this schedule.
   */
  is_active?: boolean

  /**
   * Holds custom data in key-value pairs.
   */
  metadata?: Record<string, unknown> | null
}

/**
 * The data to update in a pickup schedule.
 */
export interface UpdatePickupScheduleDTO
  extends Partial<CreatePickupScheduleDTO> {
  /**
   * The ID of the pickup schedule.
   */
  id: string
}

/**
 * The pickup slot to be created.
 */
export interface CreatePickupSlotDTO {
  schedule_id: string
  location_id: string
  starts_at: Date | string
  ends_at: Date | string
  capacity?: number
  reserved_count?: number
  status?: PickupSlotStatus
  metadata?: Record<string, unknown> | null
}

/**
 * The data to update in a pickup slot.
 */
export interface UpdatePickupSlotDTO extends Partial<CreatePickupSlotDTO> {
  /**
   * The ID of the pickup slot.
   */
  id: string
}

/**
 * The pickup reservation to be created.
 */
export interface CreatePickupReservationDTO {
  slot_id: string
  cart_id?: string | null
  order_id?: string | null
  customer_id?: string | null
  status?: PickupReservationStatus
  expires_at?: Date | string | null
  metadata?: Record<string, unknown> | null
}

/**
 * The data to update in a pickup reservation.
 */
export interface UpdatePickupReservationDTO
  extends Partial<CreatePickupReservationDTO> {
  /**
   * The ID of the pickup reservation.
   */
  id: string
}

/**
 * The details of the slots to generate for a location and date range.
 */
export interface GeneratePickupSlotsDTO {
  /**
   * The ID of the stock location to generate slots for.
   */
  location_id: string

  /**
   * The start of the date range to generate slots for.
   */
  from: Date | string

  /**
   * The end of the date range to generate slots for.
   */
  to: Date | string
}

/**
 * The filters used to retrieve available pickup slots.
 */
export interface ListAvailablePickupSlotsDTO {
  /**
   * The ID of the stock location to retrieve slots for.
   */
  location_id: string

  /**
   * The start of the date range to retrieve slots for.
   */
  from: Date | string

  /**
   * The end of the date range to retrieve slots for.
   */
  to: Date | string
}

/**
 * The details of the hold to place on a pickup slot.
 */
export interface HoldPickupSlotDTO {
  /**
   * The ID of the slot to hold.
   */
  slot_id: string

  /**
   * The ID of the cart the hold is placed for.
   */
  cart_id?: string | null

  /**
   * The ID of the customer the hold is placed for.
   */
  customer_id?: string | null

  /**
   * The number of seconds the hold is valid for. If not provided, the hold does not expire.
   */
  hold_ttl_seconds?: number

  /**
   * Holds custom data in key-value pairs.
   */
  metadata?: Record<string, unknown> | null
}

/**
 * The details of the reservation to confirm.
 */
export interface ConfirmPickupReservationDTO {
  /**
   * The ID of the reservation to confirm.
   */
  reservation_id: string

  /**
   * The ID of the order the reservation is confirmed for.
   */
  order_id: string
}

/**
 * The details of the reservation to release.
 */
export interface ReleasePickupReservationDTO {
  /**
   * The ID of the reservation to release.
   */
  reservation_id: string
}
