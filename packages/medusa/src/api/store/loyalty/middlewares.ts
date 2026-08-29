import {
  authenticate,
  MiddlewareRoute,
  validateAndTransformBody,
  validateAndTransformQuery,
} from "@medusajs/framework/http"
import * as CartQueryConfig from "../carts/query-config"
import { StoreGetCartsCart } from "../carts/validators"
import { StoreCreateCartLoyaltyRedemption } from "./validators"

export const storeLoyaltyRoutesMiddlewares: MiddlewareRoute[] = [
  {
    method: "ALL",
    matcher: "/store/carts/:id/loyalty-redemptions*",
    middlewares: [authenticate("customer", ["session", "bearer"])],
  },
  {
    method: ["POST"],
    matcher: "/store/carts/:id/loyalty-redemptions",
    middlewares: [
      validateAndTransformBody(StoreCreateCartLoyaltyRedemption),
      validateAndTransformQuery(
        StoreGetCartsCart,
        CartQueryConfig.retrieveTransformQueryConfig
      ),
    ],
  },
  {
    method: ["DELETE"],
    matcher: "/store/carts/:id/loyalty-redemptions/:redemption_id",
    middlewares: [
      validateAndTransformQuery(
        StoreGetCartsCart,
        CartQueryConfig.retrieveTransformQueryConfig
      ),
    ],
  },
]
