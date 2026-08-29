import { MedusaResponse, MedusaStoreRequest } from "@medusajs/framework/http"
import { HttpTypes } from "@medusajs/framework/types"
import { listPickupLocationsForRequest } from "./helpers"

export const GET = async (
  req: MedusaStoreRequest,
  res: MedusaResponse<HttpTypes.StorePickupLocationListResponse>
) => {
  const { limit, offset } = req.validatedQuery as {
    limit: number
    offset: number
  }

  const locations = await listPickupLocationsForRequest(req)

  res.json({
    pickup_locations: locations.slice(offset, offset + limit),
    count: locations.length,
    offset,
    limit,
  })
}
