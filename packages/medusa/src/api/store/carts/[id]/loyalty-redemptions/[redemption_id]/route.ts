import { revertLoyaltyRedemptionWorkflow } from "@medusajs/core-flows"
import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { HttpTypes, ILoyaltyModuleService } from "@medusajs/framework/types"
import { MedusaError, Modules } from "@medusajs/framework/utils"
import { refetchCart } from "../../../helpers"

export const DELETE = async (
  req: AuthenticatedMedusaRequest<unknown, HttpTypes.SelectParams>,
  res: MedusaResponse<HttpTypes.StoreCartLoyaltyRedemptionDeleteResponse>
) => {
  const loyaltyModuleService = req.scope.resolve<ILoyaltyModuleService>(
    Modules.LOYALTY
  )

  const { id: cartId, redemption_id: redemptionId } = req.params

  const [account] = await loyaltyModuleService.listLoyaltyAccounts(
    { customer_id: req.auth_context.actor_id },
    { take: 1 }
  )

  const [redemption] = await loyaltyModuleService.listLoyaltyTransactions(
    { id: redemptionId, cart_id: cartId, type: "redeem" },
    { take: 1 }
  )

  if (!redemption || !account || redemption.account_id !== account.id) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Loyalty redemption with id '${redemptionId}' was not found on cart '${cartId}'`
    )
  }

  await revertLoyaltyRedemptionWorkflow(req.scope).run({
    input: {
      transaction_id: redemption.id,
    },
  })

  const cart = await refetchCart(cartId, req.scope, req.queryConfig.fields)

  res.status(200).json({ cart })
}
