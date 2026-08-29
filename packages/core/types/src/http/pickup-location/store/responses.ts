import {
  StorePickupLocation,
  StorePickupLocationAvailability,
} from "./entities"

/**
 * The response of listing pickup locations.
 */
export interface StorePickupLocationListResponse {
  /**
   * The pickup locations of the request's sales channel.
   */
  pickup_locations: StorePickupLocation[]
  /**
   * The total number of pickup locations.
   */
  count: number
  /**
   * The number of pickup locations skipped.
   */
  offset: number
  /**
   * The maximum number of pickup locations returned.
   */
  limit: number
}

/**
 * The response of retrieving the availability of a pickup location.
 */
export interface StorePickupLocationAvailabilityResponse {
  /**
   * The availability of the requested variants in the pickup location.
   */
  availability: StorePickupLocationAvailability
}
