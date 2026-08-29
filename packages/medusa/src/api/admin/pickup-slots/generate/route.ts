import { generatePickupSlotsWorkflow } from "@medusajs/core-flows"
import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { HttpTypes } from "@medusajs/framework/types"
import { toAdminPickupSlot } from "../helpers"

export const POST = async (
  req: AuthenticatedMedusaRequest<HttpTypes.AdminGeneratePickupSlots>,
  res: MedusaResponse<HttpTypes.AdminGeneratePickupSlotsResponse>
) => {
  const { result } = await generatePickupSlotsWorkflow(req.scope).run({
    input: req.validatedBody,
  })

  res.status(200).json({
    pickup_slots: result.map(toAdminPickupSlot),
  })
}
