/**
 * The address of a pickup location.
 */
export interface StorePickupLocationAddress {
  /**
   * The first address line of the pickup location.
   */
  address_1: string
  /**
   * The second address line of the pickup location.
   */
  address_2: string | null
  /**
   * The city of the pickup location.
   */
  city: string | null
  /**
   * The country code of the pickup location.
   */
  country_code: string
  /**
   * The province of the pickup location.
   */
  province: string | null
  /**
   * The postal code of the pickup location.
   */
  postal_code: string | null
  /**
   * The phone number of the pickup location.
   */
  phone: string | null
}

/**
 * The details of a location that customers can pick up their orders at.
 */
export interface StorePickupLocation {
  /**
   * The pickup location's ID. It's the ID of the underlying stock location.
   */
  id: string
  /**
   * The pickup location's name.
   */
  name: string
  /**
   * The time, in minutes, the location needs to prepare an order, if set.
   */
  prep_time_minutes: number | null
  /**
   * The pickup location's address.
   */
  address: StorePickupLocationAddress | null
  /**
   * Key-value pairs of custom data of the pickup location.
   */
  metadata: Record<string, unknown> | null
}

/**
 * The availability of a variant in a pickup location.
 */
export interface StorePickupLocationVariantAvailability {
  /**
   * The variant's ID.
   */
  variant_id: string
  /**
   * The quantity of the variant that can be ordered from the location. It's the
   * location's stocked quantity minus its reserved quantity, and is `null` if
   * the variant's inventory isn't managed.
   */
  available_quantity: number | null
}

/**
 * The availability of variants in a pickup location.
 */
export interface StorePickupLocationAvailability {
  /**
   * The pickup location's ID.
   */
  location_id: string
  /**
   * The availability of each of the requested variants in the location.
   */
  variants: StorePickupLocationVariantAvailability[]
}
