import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { HttpTypes, ILoyaltyModuleService } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

const RECENT_TRANSACTIONS_LIMIT = 20

export const GET = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<HttpTypes.StoreLoyaltyAccountResponse>
) => {
  const loyaltyModuleService = req.scope.resolve<ILoyaltyModuleService>(
    Modules.LOYALTY
  )
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const customerId = req.auth_context.actor_id

  const { id: accountId } = await loyaltyModuleService.getOrCreateAccount(
    customerId
  )

  const {
    data: [loyaltyAccount],
  } = await query.graph({
    entity: "loyalty_account",
    fields: [
      "id",
      "customer_id",
      "balance",
      "lifetime_earned",
      "metadata",
      "created_at",
      "updated_at",
    ],
    filters: { id: accountId },
  })

  const { data: transactions } = await query.graph({
    entity: "loyalty_transaction",
    fields: [
      "id",
      "account_id",
      "type",
      "points",
      "amount",
      "currency_code",
      "order_id",
      "cart_id",
      "metadata",
      "created_at",
      "updated_at",
    ],
    filters: { account_id: accountId },
    pagination: {
      take: RECENT_TRANSACTIONS_LIMIT,
      order: { created_at: "DESC" },
    },
  })

  const { data: policies } = await query.graph({
    entity: "loyalty_policy",
    fields: [
      "id",
      "points_per_currency_unit",
      "currency_value_per_point",
      "min_redemption_points",
      "max_redemption_ratio",
      "is_active",
      "created_at",
      "updated_at",
    ],
    filters: { is_active: true },
  })

  res.json({
    loyalty_account: loyaltyAccount,
    transactions,
    policy: policies[0],
  })
}
