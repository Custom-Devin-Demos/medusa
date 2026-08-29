import { MedusaStoreRequest } from "@medusajs/framework/http"
import { HttpTypes } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  getPickupLocationMetadata,
} from "@medusajs/framework/utils"
import { transformAndValidateSalesChannelIds } from "../../utils/middlewares/products/filter-by-valid-sales-channels"

const addressFields = [
  "address.address_1",
  "address.address_2",
  "address.city",
  "address.country_code",
  "address.province",
  "address.postal_code",
  "address.phone",
]

const locationFields = ["id", "name", "metadata", ...addressFields]

type QueriedStockLocation = {
  id: string
  name: string
  metadata?: Record<string, unknown> | null
  address?: HttpTypes.StorePickupLocationAddress | null
}

/**
 * Maps a stock location to a pickup location, exposing the pickup
 * configuration held in the location's metadata.
 */
export const toPickupLocation = (
  location: QueriedStockLocation
): HttpTypes.StorePickupLocation => {
  const { prep_time_minutes } = getPickupLocationMetadata(location)

  return {
    id: location.id,
    name: location.name,
    prep_time_minutes,
    address: location.address ?? null,
    metadata: location.metadata ?? null,
  }
}

/**
 * Lists the pickup-enabled stock locations that are associated with the sales
 * channels of the request's publishable key.
 */
export const listPickupLocationsForRequest = async (
  req: MedusaStoreRequest
): Promise<HttpTypes.StorePickupLocation[]> => {
  const salesChannelIds = transformAndValidateSalesChannelIds(req)

  if (!salesChannelIds.length) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Publishable key needs to have a sales channel configured`
    )
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { data: salesChannels } = await query.graph({
    entity: "sales_channel",
    fields: locationFields.map((field) => `stock_locations.${field}`),
    filters: { id: salesChannelIds },
  })

  const locations = new Map<string, HttpTypes.StorePickupLocation>()

  for (const salesChannel of salesChannels) {
    for (const location of salesChannel.stock_locations ?? []) {
      if (!location || locations.has(location.id)) {
        continue
      }

      if (getPickupLocationMetadata(location).pickup_enabled) {
        locations.set(location.id, toPickupLocation(location))
      }
    }
  }

  return Array.from(locations.values())
}

/**
 * Retrieves a pickup-enabled stock location that is available to the request's
 * sales channels. It throws an error if the location doesn't exist, isn't
 * enabled for pickup, or isn't available to the request's sales channels.
 */
export const retrievePickupLocationForRequest = async (
  req: MedusaStoreRequest,
  id: string
): Promise<HttpTypes.StorePickupLocation> => {
  const locations = await listPickupLocationsForRequest(req)
  const location = locations.find((location) => location.id === id)

  if (!location) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Pickup location with id '${id}' not found`
    )
  }

  return location
}
