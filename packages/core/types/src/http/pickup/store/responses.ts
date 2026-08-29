import { StorePickupReservation, StorePickupSlot } from "./entities"

export interface StorePickupSlotListResponse {
  /**
   * The available pickup slots.
   */
  pickup_slots: StorePickupSlot[]
}

export interface StorePickupReservationResponse {
  /**
   * The reservation that holds the slot for the cart.
   */
  pickup_reservation: StorePickupReservation
}
