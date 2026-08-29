import {
  MiddlewareRoute,
  validateAndTransformQuery,
} from "@medusajs/framework/http"
import {
  StoreGetPickupLocationAvailabilityParams,
  StoreGetPickupLocationsParams,
} from "./validators"

export const storePickupLocationRoutesMiddlewares: MiddlewareRoute[] = [
  {
    method: ["GET"],
    matcher: "/store/pickup-locations",
    middlewares: [
      validateAndTransformQuery(StoreGetPickupLocationsParams, {
        isList: true,
      }),
    ],
  },
  {
    method: ["GET"],
    matcher: "/store/pickup-locations/:id/availability",
    middlewares: [
      validateAndTransformQuery(StoreGetPickupLocationAvailabilityParams, {
        isList: false,
      }),
    ],
  },
]
