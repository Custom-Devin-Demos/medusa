/**
 * The pickup configuration of a stock location, stored in the location's
 * `metadata`. A stock location is treated as a restaurant / pickup location
 * when `pickup_enabled` is set to `true`.
 */
export interface PickupLocationMetadata {
  /**
   * Whether customers can pick up orders at the stock location.
   */
  pickup_enabled: boolean
  /**
   * The time, in minutes, the location needs to prepare an order.
   */
  prep_time_minutes: number | null
}

/**
 * A stock location with the metadata fields required to read its pickup
 * configuration.
 */
export interface StockLocationWithPickupMetadata {
  /**
   * Key-value pairs of custom data, holding the pickup configuration.
   */
  metadata?: Record<string, unknown> | null
}
