import { redeemLoyaltyPointsForCartWorkflow } from "@medusajs/core-flows"
import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { HttpTypes } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"
import { refetchCart } from "../../helpers"

export const POST = async (
  req: AuthenticatedMedusaRequest<
    HttpTypes.StoreCreateCartLoyaltyRedemption,
    HttpTypes.SelectParams
  >,
  res: MedusaResponse<HttpTypes.StoreCartLoyaltyRedemptionResponse>
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const customerId = req.auth_context.actor_id

  const {
    data: [cart],
  } = await query.graph({
    entity: "cart",
    fields: ["id", "customer_id", "currency_code", "total"],
    filters: { id: req.params.id },
  })

  if (!cart) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Cart with id '${req.params.id}' not found`
    )
  }

  if (cart.customer_id !== customerId) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      `Cart with id '${cart.id}' does not belong to the authenticated customer`
    )
  }

  const { result } = await redeemLoyaltyPointsForCartWorkflow(req.scope).run({
    input: {
      customer_id: customerId,
      cart_id: cart.id,
      points: req.validatedBody.points,
      currency_code: cart.currency_code,
      max_amount: cart.total,
    },
  })

  const {
    data: [redemption],
  } = await query.graph({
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
    filters: { id: result.redemption.transaction_id },
  })

  const refetchedCart = await refetchCart(
    cart.id,
    req.scope,
    req.queryConfig.fields
  )

  res.status(200).json({ cart: refetchedCart, redemption })
}
