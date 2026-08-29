import {
  BasePickupReservation,
  BasePickupSchedule,
  BasePickupSlot,
} from "../entities"

export interface AdminPickupSchedule extends BasePickupSchedule {}

export interface AdminPickupSlot extends BasePickupSlot {
  /**
   * The number of reservations the slot still accepts.
   */
  available_capacity: number

  /**
   * The share of the slot's capacity that is taken, between 0 and 1.
   */
  utilization: number
}

export interface AdminPickupReservation extends BasePickupReservation {}
