import {
  deletePickupSchedulesWorkflow,
  updatePickupSchedulesWorkflow,
} from "@medusajs/core-flows"
import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { HttpTypes, IPickupModuleService } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"

export const GET = async (
  req: AuthenticatedMedusaRequest<HttpTypes.AdminPickupScheduleParams>,
  res: MedusaResponse<HttpTypes.AdminPickupScheduleResponse>
) => {
  const service = req.scope.resolve<IPickupModuleService>(Modules.PICKUP)

  const pickup_schedule = await service.retrievePickupSchedule(req.params.id)

  res.status(200).json({
    pickup_schedule: pickup_schedule as HttpTypes.AdminPickupSchedule,
  })
}

export const POST = async (
  req: AuthenticatedMedusaRequest<HttpTypes.AdminUpdatePickupSchedule>,
  res: MedusaResponse<HttpTypes.AdminPickupScheduleResponse>
) => {
  const { result } = await updatePickupSchedulesWorkflow(req.scope).run({
    input: [{ id: req.params.id, ...req.validatedBody }],
  })

  res.status(200).json({
    pickup_schedule: result[0] as HttpTypes.AdminPickupSchedule,
  })
}

export const DELETE = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<HttpTypes.AdminPickupScheduleDeleteResponse>
) => {
  await deletePickupSchedulesWorkflow(req.scope).run({
    input: [req.params.id],
  })

  res.status(200).json({
    id: req.params.id,
    object: "pickup_schedule",
    deleted: true,
  })
}
