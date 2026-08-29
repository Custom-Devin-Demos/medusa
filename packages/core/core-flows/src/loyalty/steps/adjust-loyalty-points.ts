import {
  AdjustLoyaltyPointsWorkflowInput,
  ILoyaltyModuleService,
  LoyaltyTransactionDTO,
} from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

export const adjustLoyaltyPointsStepId = "adjust-loyalty-points"
/**
 * This step manually credits or debits the points of a customer's loyalty
 * account, writing an `adjust` entry to its ledger.
 *
 * @example
 * const transaction = adjustLoyaltyPointsStep({
 *   customer_id: "cus_123",
 *   points: 500,
 * })
 */
export const adjustLoyaltyPointsStep = createStep(
  adjustLoyaltyPointsStepId,
  async (input: AdjustLoyaltyPointsWorkflowInput, { container }) => {
    const service = container.resolve<ILoyaltyModuleService>(Modules.LOYALTY)

    const transaction = await service.adjustPoints(input)

    return new StepResponse<LoyaltyTransactionDTO, { transaction_id: string }>(
      transaction,
      { transaction_id: transaction.id }
    )
  },
  async (compensateInput, { container }) => {
    if (!compensateInput?.transaction_id) {
      return
    }

    const service = container.resolve<ILoyaltyModuleService>(Modules.LOYALTY)

    await service.revertAdjustment({
      transaction_id: compensateInput.transaction_id,
    })
  }
)
