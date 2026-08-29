import {
  RevertLoyaltyRedemptionWorkflowInput,
  RevertLoyaltyRedemptionWorkflowOutput,
} from "@medusajs/framework/types"
import {
  WorkflowData,
  WorkflowResponse,
  createWorkflow,
  transform,
} from "@medusajs/framework/workflows-sdk"
import { deleteLoyaltyCartCreditLinesStep } from "../steps/delete-loyalty-cart-credit-lines"
import { revertLoyaltyRedemptionStep } from "../steps/revert-loyalty-redemption"

export const revertLoyaltyRedemptionWorkflowId = "revert-loyalty-redemption"
/**
 * This workflow undoes a loyalty redemption: it removes the cart credit line
 * created for the redemption and restores the exact points to the customer's
 * account through a `revert` transaction.
 *
 * @example
 * const { result } = await revertLoyaltyRedemptionWorkflow(container)
 * .run({
 *   input: {
 *     transaction_id: "loytrx_123",
 *   }
 * })
 */
export const revertLoyaltyRedemptionWorkflow = createWorkflow(
  revertLoyaltyRedemptionWorkflowId,
  (
    input: WorkflowData<RevertLoyaltyRedemptionWorkflowInput>
  ): WorkflowResponse<RevertLoyaltyRedemptionWorkflowOutput> => {
    const deletedCreditLineIds = deleteLoyaltyCartCreditLinesStep(input)

    const revertInput = transform(
      { input, deletedCreditLineIds },
      ({ input }) => ({
        transaction_id: input.transaction_id,
      })
    )

    return new WorkflowResponse(revertLoyaltyRedemptionStep(revertInput))
  }
)
