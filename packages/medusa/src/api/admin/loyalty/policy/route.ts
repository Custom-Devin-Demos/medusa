import { updateLoyaltyPolicyWorkflow } from "@medusajs/core-flows"
import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { HttpTypes, ILoyaltyModuleService } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

export const GET = async (
  req: MedusaRequest<HttpTypes.SelectParams>,
  res: MedusaResponse<HttpTypes.AdminLoyaltyPolicyResponse>
) => {
  const loyaltyModuleService = req.scope.resolve<ILoyaltyModuleService>(
    Modules.LOYALTY
  )
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { id } = await loyaltyModuleService.retrieveActivePolicy()

  const {
    data: [loyaltyPolicy],
  } = await query.graph({
    entity: "loyalty_policy",
    fields: req.queryConfig.fields,
    filters: { id },
  })

  res.json({ loyalty_policy: loyaltyPolicy })
}

export const POST = async (
  req: MedusaRequest<HttpTypes.AdminUpdateLoyaltyPolicy>,
  res: MedusaResponse<HttpTypes.AdminLoyaltyPolicyResponse>
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { result } = await updateLoyaltyPolicyWorkflow(req.scope).run({
    input: req.validatedBody,
  })

  const {
    data: [loyaltyPolicy],
  } = await query.graph({
    entity: "loyalty_policy",
    fields: req.queryConfig.fields,
    filters: { id: result.id },
  })

  res.status(200).json({ loyalty_policy: loyaltyPolicy })
}
