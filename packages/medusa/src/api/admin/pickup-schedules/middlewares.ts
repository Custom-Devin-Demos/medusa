import {
  MiddlewareRoute,
  validateAndTransformBody,
  validateAndTransformQuery,
} from "@medusajs/framework/http"
import * as QueryConfig from "./query-config"
import {
  AdminCreatePickupSchedule,
  AdminGetPickupScheduleParams,
  AdminGetPickupSchedulesParams,
  AdminUpdatePickupSchedule,
} from "./validators"

export const adminPickupScheduleRoutesMiddlewares: MiddlewareRoute[] = [
  {
    method: ["GET"],
    matcher: "/admin/pickup-schedules",
    middlewares: [
      validateAndTransformQuery(
        AdminGetPickupSchedulesParams,
        QueryConfig.listTransformQueryConfig
      ),
    ],
  },
  {
    method: ["POST"],
    matcher: "/admin/pickup-schedules",
    middlewares: [validateAndTransformBody(AdminCreatePickupSchedule)],
  },
  {
    method: ["GET"],
    matcher: "/admin/pickup-schedules/:id",
    middlewares: [
      validateAndTransformQuery(
        AdminGetPickupScheduleParams,
        QueryConfig.retrieveTransformQueryConfig
      ),
    ],
  },
  {
    method: ["POST"],
    matcher: "/admin/pickup-schedules/:id",
    middlewares: [validateAndTransformBody(AdminUpdatePickupSchedule)],
  },
]
