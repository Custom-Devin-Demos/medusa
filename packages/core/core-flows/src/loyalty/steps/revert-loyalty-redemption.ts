import {
  ILoyaltyModuleService,
  LoyaltyTransactionDTO,
  RevertLoyaltyRedemptionWorkflowInput,
} from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

export const revertLoyaltyRedemptionStepId = "revert-loyalty-redemption"
/**
 * This step restores the points of a redemption to the customer's account by
 * writing a `revert` transaction. It's idempotent, so a redemption is never
 * reverted twice.
 *
 * @example
 * const transaction = revertLoyaltyRedemptionStep({
 *   transaction_id: "loytrx_123",
 * })
 */
export const revertLoyaltyRedemptionStep = createStep(
  revertLoyaltyRedemptionStepId,
  async (input: RevertLoyaltyRedemptionWorkflowInput, { container }) => {
    const service = container.resolve<ILoyaltyModuleService>(Modules.LOYALTY)

    const transaction = await service.revertRedemption(input)

    return new StepResponse<LoyaltyTransactionDTO, void>(transaction)
  }
)
