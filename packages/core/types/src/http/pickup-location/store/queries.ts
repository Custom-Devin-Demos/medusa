/**
 * The filters to apply when listing pickup locations.
 */
export interface StoreGetPickupLocationsParams {
  /**
   * The maximum number of pickup locations to return.
   */
  limit?: number
  /**
   * The number of pickup locations to skip.
   */
  offset?: number
}

/**
 * The filters to apply when retrieving the availability of a pickup location.
 */
export interface StoreGetPickupLocationAvailabilityParams {
  /**
   * The IDs of the variants to retrieve the availability of.
   */
  variant_ids: string[]
}
