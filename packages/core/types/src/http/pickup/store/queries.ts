export interface StorePickupSlotListParams {
  /**
   * The ID of the stock location to retrieve available slots for.
   */
  location_id: string

  /**
   * The date to retrieve available slots for, formatted as "YYYY-MM-DD". Defaults to the current day.
   */
  date?: string
}
