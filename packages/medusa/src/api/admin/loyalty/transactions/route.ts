import { adjustLoyaltyPointsWorkflow } from "@medusajs/core-flows"
import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { HttpTypes } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

export const GET = async (
  req: MedusaRequest<HttpTypes.AdminLoyaltyTransactionListParams>,
  res: MedusaResponse<HttpTypes.AdminLoyaltyTransactionListResponse>
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { data: loyaltyTransactions, metadata } = await query.graph({
    entity: "loyalty_transaction",
    fields: req.queryConfig.fields,
    filters: req.filterableFields,
    pagination: req.queryConfig.pagination,
  })

  res.json({
    loyalty_transactions: loyaltyTransactions,
    count: metadata?.count ?? 0,
    offset: metadata?.skip ?? 0,
    limit: metadata?.take ?? 0,
  })
}

export const POST = async (
  req: MedusaRequest<HttpTypes.AdminCreateLoyaltyAdjustment>,
  res: MedusaResponse<HttpTypes.AdminLoyaltyTransactionResponse>
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { result } = await adjustLoyaltyPointsWorkflow(req.scope).run({
    input: req.validatedBody,
  })

  const {
    data: [loyaltyTransaction],
  } = await query.graph({
    entity: "loyalty_transaction",
    fields: req.queryConfig.fields,
    filters: { id: result.id },
  })

  res.status(200).json({ loyalty_transaction: loyaltyTransaction })
}
