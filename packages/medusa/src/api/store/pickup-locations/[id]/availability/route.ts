import { listLocationAvailabilityWorkflow } from "@medusajs/core-flows"
import { MedusaResponse, MedusaStoreRequest } from "@medusajs/framework/http"
import { HttpTypes } from "@medusajs/framework/types"
import { retrievePickupLocationForRequest } from "../../helpers"

export const GET = async (
  req: MedusaStoreRequest,
  res: MedusaResponse<HttpTypes.StorePickupLocationAvailabilityResponse>
) => {
  const { variant_ids: variantIds } = req.validatedQuery as {
    variant_ids: string[]
  }

  const location = await retrievePickupLocationForRequest(req, req.params.id)

  const { result } = await listLocationAvailabilityWorkflow(req.scope).run({
    input: {
      variant_ids: variantIds,
      location_ids: [location.id],
    },
  })

  res.json({
    availability: result.locations[0] ?? {
      location_id: location.id,
      variants: [],
    },
  })
}
