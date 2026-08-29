import {
  EarnLoyaltyPointsWorkflowInput,
  ILoyaltyModuleService,
  LoyaltyTransactionDTO,
} from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

export const earnLoyaltyPointsStepId = "earn-loyalty-points"
/**
 * This step credits the loyalty points earned on an order to the customer's
 * account. It's idempotent on the order's ID, so retrying it never credits the
 * points twice.
 *
 * @example
 * const transaction = earnLoyaltyPointsStep({
 *   customer_id: "cus_123",
 *   order_id: "order_123",
 *   amount: 100,
 *   currency_code: "usd",
 * })
 */
export const earnLoyaltyPointsStep = createStep(
  earnLoyaltyPointsStepId,
  async (input: EarnLoyaltyPointsWorkflowInput, { container }) => {
    const service = container.resolve<ILoyaltyModuleService>(Modules.LOYALTY)

    const idempotencyKey = input.idempotency_key ?? input.order_id
    const [existing] = await service.listLoyaltyTransactions(
      { idempotency_key: idempotencyKey },
      { take: 1 }
    )

    const transaction = await service.earnPoints(input)

    return new StepResponse<
      LoyaltyTransactionDTO,
      { transaction_id: string | null }
    >(transaction, {
      transaction_id: existing ? null : transaction.id,
    })
  },
  async (compensateInput, { container }) => {
    if (!compensateInput?.transaction_id) {
      return
    }

    const service = container.resolve<ILoyaltyModuleService>(Modules.LOYALTY)

    await service.revertEarning({
      transaction_id: compensateInput.transaction_id,
    })
  }
)
