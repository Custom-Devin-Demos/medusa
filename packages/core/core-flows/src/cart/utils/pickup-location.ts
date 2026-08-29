/**
 * A cart with its linked pickup location, as retrieved by the query graph.
 */
export type CartWithPickupLocation = {
  /**
   * The cart's pickup location, if one is set.
   */
  pickup_location?: { id?: string | null } | null
}

/**
 * Returns the stock locations that a cart's inventory availability must be
 * confirmed and reserved in. The list holds the cart's pickup location, when
 * one is set, and is empty otherwise, in which case the locations of the cart's
 * sales channel are used.
 *
 * @param cart - The cart to read the pickup location of.
 * @returns The IDs of the stock locations to restrict the inventory to.
 */
export const getCartPickupLocationIds = (
  cart?: CartWithPickupLocation | null
): string[] => {
  const pickupLocationId = cart?.pickup_location?.id

  return pickupLocationId ? [pickupLocationId] : []
}
