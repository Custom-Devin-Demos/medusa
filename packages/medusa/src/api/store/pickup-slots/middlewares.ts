import {
  MiddlewareRoute,
  validateAndTransformQuery,
} from "@medusajs/framework/http"
import { StoreGetPickupSlotsParams } from "./validators"

export const storePickupSlotRoutesMiddlewares: MiddlewareRoute[] = [
  {
    method: ["GET"],
    matcher: "/store/pickup-slots",
    middlewares: [validateAndTransformQuery(StoreGetPickupSlotsParams, {})],
  },
]
