import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { HttpTypes, IPickupModuleService } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"

const A_DAY = 24 * 60 * 60 * 1000

export const GET = async (
  req: MedusaRequest<HttpTypes.StorePickupSlotListParams>,
  res: MedusaResponse<HttpTypes.StorePickupSlotListResponse>
) => {
  const service = req.scope.resolve<IPickupModuleService>(Modules.PICKUP)

  const { location_id, date } = req.validatedQuery as {
    location_id: string
    date?: string
  }

  const from = date ? new Date(`${date}T00:00:00.000Z`) : new Date()
  const to = new Date(
    date ? from.getTime() + A_DAY : new Date().setUTCHours(24, 0, 0, 0)
  )

  const slots = await service.listAvailableSlots({
    location_id,
    from,
    to,
  })

  res.status(200).json({
    pickup_slots: slots.map((slot) => ({
      id: slot.id,
      schedule_id: slot.schedule_id,
      location_id: slot.location_id,
      starts_at: new Date(slot.starts_at).toISOString(),
      ends_at: new Date(slot.ends_at).toISOString(),
      capacity: slot.capacity,
      available_capacity: Math.max(slot.capacity - slot.reserved_count, 0),
      status: slot.status,
    })),
  })
}
