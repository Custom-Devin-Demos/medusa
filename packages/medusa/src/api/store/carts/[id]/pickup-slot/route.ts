import { holdPickupSlotForCartWorkflow } from "@medusajs/core-flows"
import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { HttpTypes } from "@medusajs/framework/types"

export const POST = async (
  req: AuthenticatedMedusaRequest<HttpTypes.StoreHoldCartPickupSlot>,
  res: MedusaResponse<HttpTypes.StorePickupReservationResponse>
) => {
  const { result } = await holdPickupSlotForCartWorkflow(req.scope).run({
    input: {
      slot_id: req.validatedBody.slot_id,
      cart_id: req.params.id,
      customer_id: req.auth_context?.actor_id,
      hold_ttl_seconds: req.validatedBody.hold_ttl_seconds,
    },
  })

  res.status(200).json({
    pickup_reservation: {
      id: result.id,
      slot_id: result.slot_id,
      cart_id: result.cart_id,
      order_id: result.order_id,
      customer_id: result.customer_id,
      status: result.status,
      expires_at: result.expires_at
        ? new Date(result.expires_at).toISOString()
        : null,
      created_at: new Date(result.created_at).toISOString(),
      updated_at: new Date(result.updated_at).toISOString(),
    },
  })
}
