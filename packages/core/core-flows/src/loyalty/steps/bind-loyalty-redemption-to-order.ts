import {
  BindLoyaltyRedemptionToOrderWorkflowInput,
  ILoyaltyModuleService,
  LoyaltyTransactionDTO,
} from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

export const bindLoyaltyRedemptionToOrderStepId =
  "bind-loyalty-redemption-to-order"
/**
 * This step attaches the redemptions of a cart to the order created from it, so
 * that the ledger stays auditable per order.
 *
 * @example
 * const transactions = bindLoyaltyRedemptionToOrderStep({
 *   cart_id: "cart_123",
 *   order_id: "order_123",
 * })
 */
export const bindLoyaltyRedemptionToOrderStep = createStep(
  bindLoyaltyRedemptionToOrderStepId,
  async (input: BindLoyaltyRedemptionToOrderWorkflowInput, { container }) => {
    const service = container.resolve<ILoyaltyModuleService>(Modules.LOYALTY)

    const transactions = await service.bindRedemptionToOrder(input)

    return new StepResponse<LoyaltyTransactionDTO[], string[]>(
      transactions,
      transactions.map((transaction) => transaction.id)
    )
  },
  async (transactionIds, { container }) => {
    if (!transactionIds?.length) {
      return
    }

    const service = container.resolve<ILoyaltyModuleService>(Modules.LOYALTY)

    await service.updateLoyaltyTransactions(
      transactionIds.map((id) => ({ id, order_id: null }))
    )
  }
)
