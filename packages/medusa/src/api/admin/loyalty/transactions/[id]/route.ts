import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { HttpTypes } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"

export const GET = async (
  req: MedusaRequest<HttpTypes.SelectParams>,
  res: MedusaResponse<HttpTypes.AdminLoyaltyTransactionResponse>
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const {
    data: [loyaltyTransaction],
  } = await query.graph({
    entity: "loyalty_transaction",
    fields: req.queryConfig.fields,
    filters: { id: req.params.id },
  })

  if (!loyaltyTransaction) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Loyalty transaction with id '${req.params.id}' was not found`
    )
  }

  res.json({ loyalty_transaction: loyaltyTransaction })
}
