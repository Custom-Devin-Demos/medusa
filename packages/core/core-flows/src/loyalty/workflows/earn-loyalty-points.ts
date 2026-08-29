import {
  EarnLoyaltyPointsWorkflowInput,
  LoyaltyTransactionDTO,
} from "@medusajs/framework/types"
import {
  WorkflowData,
  WorkflowResponse,
  createWorkflow,
} from "@medusajs/framework/workflows-sdk"
import { earnLoyaltyPointsStep } from "../steps/earn-loyalty-points"

export const earnLoyaltyPointsWorkflowId = "earn-loyalty-points"
/**
 * This workflow credits the loyalty points earned on a placed order to the
 * customer's account. It's idempotent on the order's ID, so running it again
 * for the same order returns the existing transaction instead of crediting the
 * points twice.
 *
 * @example
 * const { result } = await earnLoyaltyPointsWorkflow(container)
 * .run({
 *   input: {
 *     customer_id: "cus_123",
 *     order_id: "order_123",
 *     amount: 100,
 *     currency_code: "usd",
 *   }
 * })
 */
export const earnLoyaltyPointsWorkflow = createWorkflow(
  earnLoyaltyPointsWorkflowId,
  (
    input: WorkflowData<EarnLoyaltyPointsWorkflowInput>
  ): WorkflowResponse<LoyaltyTransactionDTO> => {
    return new WorkflowResponse(earnLoyaltyPointsStep(input))
  }
)
