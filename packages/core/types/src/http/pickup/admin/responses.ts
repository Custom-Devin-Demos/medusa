import { DeleteResponse, PaginatedResponse } from "../../common"
import {
  AdminPickupReservation,
  AdminPickupSchedule,
  AdminPickupSlot,
} from "./entities"

export interface AdminPickupScheduleResponse {
  /**
   * The pickup schedule's details.
   */
  pickup_schedule: AdminPickupSchedule
}

export type AdminPickupScheduleListResponse = PaginatedResponse<{
  /**
   * The list of pickup schedules.
   */
  pickup_schedules: AdminPickupSchedule[]
}>

export interface AdminPickupScheduleDeleteResponse
  extends DeleteResponse<"pickup_schedule"> {}

export interface AdminPickupSlotResponse {
  /**
   * The pickup slot's details.
   */
  pickup_slot: AdminPickupSlot
}

export type AdminPickupSlotListResponse = PaginatedResponse<{
  /**
   * The list of pickup slots.
   */
  pickup_slots: AdminPickupSlot[]
}>

export interface AdminGeneratePickupSlotsResponse {
  /**
   * The slots that were created. Slots that already existed are not returned.
   */
  pickup_slots: AdminPickupSlot[]
}

export interface AdminPickupReservationResponse {
  /**
   * The pickup reservation's details.
   */
  pickup_reservation: AdminPickupReservation
}
