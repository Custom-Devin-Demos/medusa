import {
  ILoyaltyModuleService,
  LoyaltyRedemptionResultDTO,
  RedeemLoyaltyPointsForCartWorkflowInput,
} from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

export const redeemLoyaltyPointsStepId = "redeem-loyalty-points"
/**
 * This step deducts loyalty points from a customer's account for a cart and
 * returns the currency amount to credit the cart with. The compensation
 * restores the deducted points.
 *
 * @example
 * const redemption = redeemLoyaltyPointsStep({
 *   customer_id: "cus_123",
 *   cart_id: "cart_123",
 *   points: 500,
 *   currency_code: "usd",
 *   max_amount: 100,
 * })
 */
export const redeemLoyaltyPointsStep = createStep(
  redeemLoyaltyPointsStepId,
  async (input: RedeemLoyaltyPointsForCartWorkflowInput, { container }) => {
    const service = container.resolve<ILoyaltyModuleService>(Modules.LOYALTY)

    const redemption = await service.redeemPoints(input)

    return new StepResponse<LoyaltyRedemptionResultDTO, string>(
      redemption,
      redemption.transaction_id
    )
  },
  async (transactionId, { container }) => {
    if (!transactionId) {
      return
    }

    const service = container.resolve<ILoyaltyModuleService>(Modules.LOYALTY)

    await service.revertRedemption({ transaction_id: transactionId })
  }
)
