import {
  LoyaltyPolicyDTO,
  UpdateLoyaltyPolicyWorkflowInput,
} from "@medusajs/framework/types"
import {
  WorkflowData,
  WorkflowResponse,
  createWorkflow,
} from "@medusajs/framework/workflows-sdk"
import { updateLoyaltyPolicyStep } from "../steps/update-loyalty-policy"

export const updateLoyaltyPolicyWorkflowId = "update-loyalty-policy"
/**
 * This workflow updates the earning and redemption rules of the active loyalty
 * policy.
 *
 * @example
 * const { result } = await updateLoyaltyPolicyWorkflow(container)
 * .run({
 *   input: {
 *     min_redemption_points: 200,
 *   }
 * })
 */
export const updateLoyaltyPolicyWorkflow = createWorkflow(
  updateLoyaltyPolicyWorkflowId,
  (
    input: WorkflowData<UpdateLoyaltyPolicyWorkflowInput>
  ): WorkflowResponse<LoyaltyPolicyDTO> => {
    return new WorkflowResponse(updateLoyaltyPolicyStep(input))
  }
)
