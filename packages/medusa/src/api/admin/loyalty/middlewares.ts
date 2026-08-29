import {
  MiddlewareRoute,
  validateAndTransformBody,
  validateAndTransformQuery,
} from "@medusajs/framework/http"
import { PolicyOperation } from "@medusajs/framework/utils"
import * as QueryConfig from "./query-config"
import { Entities } from "./query-config"
import {
  AdminCreateLoyaltyAdjustment,
  AdminGetLoyaltyAccountParams,
  AdminGetLoyaltyAccountsParams,
  AdminGetLoyaltyPolicyParams,
  AdminGetLoyaltyTransactionParams,
  AdminGetLoyaltyTransactionsParams,
  AdminUpdateLoyaltyPolicy,
} from "./validators"

export const adminLoyaltyRoutesMiddlewares: MiddlewareRoute[] = [
  {
    method: ["GET"],
    matcher: "/admin/loyalty/accounts",
    middlewares: [
      validateAndTransformQuery(
        AdminGetLoyaltyAccountsParams,
        QueryConfig.listAccountsTransformQueryConfig
      ),
    ],
    policies: [
      {
        resource: Entities.loyalty_account,
        operation: PolicyOperation.read,
      },
    ],
  },
  {
    method: ["GET"],
    matcher: "/admin/loyalty/accounts/:id",
    middlewares: [
      validateAndTransformQuery(
        AdminGetLoyaltyAccountParams,
        QueryConfig.retrieveAccountTransformQueryConfig
      ),
    ],
    policies: [
      {
        resource: Entities.loyalty_account,
        operation: PolicyOperation.read,
      },
    ],
  },
  {
    method: ["GET"],
    matcher: "/admin/loyalty/transactions",
    middlewares: [
      validateAndTransformQuery(
        AdminGetLoyaltyTransactionsParams,
        QueryConfig.listTransactionsTransformQueryConfig
      ),
    ],
    policies: [
      {
        resource: Entities.loyalty_transaction,
        operation: PolicyOperation.read,
      },
    ],
  },
  {
    method: ["POST"],
    matcher: "/admin/loyalty/transactions",
    middlewares: [
      validateAndTransformBody(AdminCreateLoyaltyAdjustment),
      validateAndTransformQuery(
        AdminGetLoyaltyTransactionParams,
        QueryConfig.retrieveTransactionTransformQueryConfig
      ),
    ],
    policies: [
      {
        resource: Entities.loyalty_transaction,
        operation: PolicyOperation.create,
      },
    ],
  },
  {
    method: ["GET"],
    matcher: "/admin/loyalty/transactions/:id",
    middlewares: [
      validateAndTransformQuery(
        AdminGetLoyaltyTransactionParams,
        QueryConfig.retrieveTransactionTransformQueryConfig
      ),
    ],
    policies: [
      {
        resource: Entities.loyalty_transaction,
        operation: PolicyOperation.read,
      },
    ],
  },
  {
    method: ["GET"],
    matcher: "/admin/loyalty/policy",
    middlewares: [
      validateAndTransformQuery(
        AdminGetLoyaltyPolicyParams,
        QueryConfig.retrievePolicyTransformQueryConfig
      ),
    ],
    policies: [
      {
        resource: Entities.loyalty_policy,
        operation: PolicyOperation.read,
      },
    ],
  },
  {
    method: ["POST"],
    matcher: "/admin/loyalty/policy",
    middlewares: [
      validateAndTransformBody(AdminUpdateLoyaltyPolicy),
      validateAndTransformQuery(
        AdminGetLoyaltyPolicyParams,
        QueryConfig.retrievePolicyTransformQueryConfig
      ),
    ],
    policies: [
      {
        resource: Entities.loyalty_policy,
        operation: PolicyOperation.update,
      },
    ],
  },
]
