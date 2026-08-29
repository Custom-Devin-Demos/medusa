import { createPickupSchedulesWorkflow } from "@medusajs/core-flows"
import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { HttpTypes, IPickupModuleService } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"

export const GET = async (
  req: AuthenticatedMedusaRequest<HttpTypes.AdminPickupScheduleListParams>,
  res: MedusaResponse<HttpTypes.AdminPickupScheduleListResponse>
) => {
  const service = req.scope.resolve<IPickupModuleService>(Modules.PICKUP)

  const [pickup_schedules, count] = await service.listAndCountPickupSchedules(
    req.filterableFields,
    {
      skip: req.queryConfig.pagination.skip,
      take: req.queryConfig.pagination.take,
      order: req.queryConfig.pagination.order,
    }
  )

  res.status(200).json({
    pickup_schedules: pickup_schedules as HttpTypes.AdminPickupSchedule[],
    count,
    offset: req.queryConfig.pagination.skip,
    limit: req.queryConfig.pagination.take ?? count,
  })
}

export const POST = async (
  req: AuthenticatedMedusaRequest<HttpTypes.AdminCreatePickupSchedule>,
  res: MedusaResponse<HttpTypes.AdminPickupScheduleResponse>
) => {
  const { result } = await createPickupSchedulesWorkflow(req.scope).run({
    input: [req.validatedBody],
  })

  res.status(200).json({
    pickup_schedule: result[0] as HttpTypes.AdminPickupSchedule,
  })
}
