import {
  MiddlewareRoute,
  validateAndTransformBody,
  validateAndTransformQuery,
} from "@medusajs/framework/http"
import * as QueryConfig from "./query-config"
import {
  AdminGeneratePickupSlots,
  AdminGetPickupSlotsParams,
} from "./validators"

export const adminPickupSlotRoutesMiddlewares: MiddlewareRoute[] = [
  {
    method: ["GET"],
    matcher: "/admin/pickup-slots",
    middlewares: [
      validateAndTransformQuery(
        AdminGetPickupSlotsParams,
        QueryConfig.listTransformQueryConfig
      ),
    ],
  },
  {
    method: ["POST"],
    matcher: "/admin/pickup-slots/generate",
    middlewares: [validateAndTransformBody(AdminGeneratePickupSlots)],
  },
]
