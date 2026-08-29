export interface StoreHoldCartPickupSlot {
  /**
   * The ID of the slot to hold for the cart.
   */
  slot_id: string

  /**
   * The number of seconds the hold is valid for. If not provided, the hold does not expire.
   */
  hold_ttl_seconds?: number
}
