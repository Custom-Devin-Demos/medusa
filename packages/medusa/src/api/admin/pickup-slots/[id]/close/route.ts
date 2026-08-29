import { closePickupSlotWorkflow } from "@medusajs/core-flows"
import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { HttpTypes } from "@medusajs/framework/types"
import { toAdminPickupSlot } from "../../helpers"

export const POST = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<HttpTypes.AdminPickupSlotResponse>
) => {
  const { result } = await closePickupSlotWorkflow(req.scope).run({
    input: { slot_id: req.params.id },
  })

  res.status(200).json({ pickup_slot: toAdminPickupSlot(result) })
}
