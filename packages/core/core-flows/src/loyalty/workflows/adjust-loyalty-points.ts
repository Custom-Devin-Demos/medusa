import {
  AdjustLoyaltyPointsWorkflowInput,
  LoyaltyTransactionDTO,
} from "@medusajs/framework/types"
import {
  WorkflowData,
  WorkflowResponse,
  createWorkflow,
} from "@medusajs/framework/workflows-sdk"
import { adjustLoyaltyPointsStep } from "../steps/adjust-loyalty-points"

export const adjustLoyaltyPointsWorkflowId = "adjust-loyalty-points"
/**
 * This workflow manually credits or debits a customer's loyalty points, for
 * example to compensate a customer for a support issue.
 *
 * @example
 * const { result } = await adjustLoyaltyPointsWorkflow(container)
 * .run({
 *   input: {
 *     customer_id: "cus_123",
 *     points: 500,
 *   }
 * })
 */
export const adjustLoyaltyPointsWorkflow = createWorkflow(
  adjustLoyaltyPointsWorkflowId,
  (
    input: WorkflowData<AdjustLoyaltyPointsWorkflowInput>
  ): WorkflowResponse<LoyaltyTransactionDTO> => {
    return new WorkflowResponse(adjustLoyaltyPointsStep(input))
  }
)
