import {
  PickupLocationMetadata,
  StockLocationWithPickupMetadata,
} from "@medusajs/types"

/**
 * The metadata key marking a stock location as a pickup location.
 */
export const PICKUP_ENABLED_METADATA_KEY = "pickup_enabled"

/**
 * The metadata key holding the preparation time of a pickup location.
 */
export const PREP_TIME_MINUTES_METADATA_KEY = "prep_time_minutes"

/**
 * Reads the pickup configuration of a stock location from its metadata.
 *
 * @param location - The stock location to read the pickup configuration of.
 * @returns The location's pickup configuration.
 */
export const getPickupLocationMetadata = (
  location: StockLocationWithPickupMetadata
): PickupLocationMetadata => {
  const metadata = location?.metadata ?? {}
  const prepTime = metadata[PREP_TIME_MINUTES_METADATA_KEY]
  const parsedPrepTime = Number(prepTime)

  return {
    pickup_enabled: metadata[PICKUP_ENABLED_METADATA_KEY] === true,
    prep_time_minutes:
      prepTime === null || prepTime === undefined || isNaN(parsedPrepTime)
        ? null
        : parsedPrepTime,
  }
}

/**
 * Checks whether a stock location is a pickup location.
 *
 * @param location - The stock location to check.
 * @returns Whether orders can be picked up at the location.
 */
export const isPickupLocation = (
  location: StockLocationWithPickupMetadata
): boolean => {
  return getPickupLocationMetadata(location).pickup_enabled
}
