import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import {
  FilterablePickupSlotProps,
  HttpTypes,
  IPickupModuleService,
} from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { toAdminPickupSlot } from "./helpers"

export const GET = async (
  req: AuthenticatedMedusaRequest<HttpTypes.AdminPickupSlotListParams>,
  res: MedusaResponse<HttpTypes.AdminPickupSlotListResponse>
) => {
  const service = req.scope.resolve<IPickupModuleService>(Modules.PICKUP)

  const { from, to, ...rest } = req.filterableFields as Record<string, unknown>
  const filters = rest as FilterablePickupSlotProps

  if (from || to) {
    filters.starts_at = {
      ...(from ? { $gte: from as string } : {}),
      ...(to ? { $lte: to as string } : {}),
    }
  }

  const [slots, count] = await service.listAndCountPickupSlots(filters, {
    skip: req.queryConfig.pagination.skip,
    take: req.queryConfig.pagination.take,
    order: req.queryConfig.pagination.order ?? { starts_at: "ASC" },
  })

  res.status(200).json({
    pickup_slots: slots.map(toAdminPickupSlot),
    count,
    offset: req.queryConfig.pagination.skip,
    limit: req.queryConfig.pagination.take ?? count,
  })
}
