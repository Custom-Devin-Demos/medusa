import {
  ILoyaltyModuleService,
  LoyaltyPolicyDTO,
  UpdateLoyaltyPolicyWorkflowInput,
} from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

export const updateLoyaltyPolicyStepId = "update-loyalty-policy"
/**
 * This step updates the earning and redemption rules of the active loyalty
 * policy.
 *
 * @example
 * const policy = updateLoyaltyPolicyStep({
 *   min_redemption_points: 200,
 * })
 */
export const updateLoyaltyPolicyStep = createStep(
  updateLoyaltyPolicyStepId,
  async (input: UpdateLoyaltyPolicyWorkflowInput, { container }) => {
    const service = container.resolve<ILoyaltyModuleService>(Modules.LOYALTY)

    const policy = await service.retrieveActivePolicy()
    const updated = await service.updateLoyaltyPolicies({
      ...input,
      id: policy.id,
    })

    return new StepResponse<LoyaltyPolicyDTO, LoyaltyPolicyDTO>(updated, policy)
  },
  async (previousPolicy, { container }) => {
    if (!previousPolicy) {
      return
    }

    const service = container.resolve<ILoyaltyModuleService>(Modules.LOYALTY)

    await service.updateLoyaltyPolicies({
      id: previousPolicy.id,
      points_per_currency_unit: previousPolicy.points_per_currency_unit,
      currency_value_per_point: previousPolicy.currency_value_per_point,
      min_redemption_points: previousPolicy.min_redemption_points,
      max_redemption_ratio: previousPolicy.max_redemption_ratio,
      is_active: previousPolicy.is_active,
    })
  }
)
