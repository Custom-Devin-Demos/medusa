import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { HttpTypes } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"

export const GET = async (
  req: MedusaRequest<HttpTypes.SelectParams>,
  res: MedusaResponse<HttpTypes.AdminLoyaltyAccountResponse>
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const {
    data: [loyaltyAccount],
  } = await query.graph({
    entity: "loyalty_account",
    fields: req.queryConfig.fields,
    filters: { id: req.params.id },
  })

  if (!loyaltyAccount) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Loyalty account with id '${req.params.id}' was not found`
    )
  }

  res.json({ loyalty_account: loyaltyAccount })
}
