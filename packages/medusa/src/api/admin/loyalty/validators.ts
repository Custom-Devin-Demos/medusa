import { z } from "@medusajs/framework/zod"
import {
  applyAndAndOrOperators,
  booleanString,
} from "../../utils/common-validators"
import { createFindParams, createSelectParams } from "../../utils/validators"

export const AdminGetLoyaltyAccountParams = createSelectParams()

export const AdminGetLoyaltyAccountsParamsFields = z.object({
  id: z.union([z.string(), z.array(z.string())]).optional(),
  customer_id: z.union([z.string(), z.array(z.string())]).optional(),
})

export type AdminGetLoyaltyAccountsParamsType = z.infer<
  typeof AdminGetLoyaltyAccountsParams
>
export const AdminGetLoyaltyAccountsParams = createFindParams({
  limit: 20,
  offset: 0,
})
  .merge(AdminGetLoyaltyAccountsParamsFields)
  .merge(applyAndAndOrOperators(AdminGetLoyaltyAccountsParamsFields))

export const AdminGetLoyaltyTransactionParams = createSelectParams()

export const AdminGetLoyaltyTransactionsParamsFields = z.object({
  id: z.union([z.string(), z.array(z.string())]).optional(),
  account_id: z.union([z.string(), z.array(z.string())]).optional(),
  type: z
    .union([
      z.enum(["earn", "redeem", "revert", "adjust"]),
      z.array(z.enum(["earn", "redeem", "revert", "adjust"])),
    ])
    .optional(),
  order_id: z.union([z.string(), z.array(z.string())]).optional(),
  cart_id: z.union([z.string(), z.array(z.string())]).optional(),
})

export type AdminGetLoyaltyTransactionsParamsType = z.infer<
  typeof AdminGetLoyaltyTransactionsParams
>
export const AdminGetLoyaltyTransactionsParams = createFindParams({
  limit: 20,
  offset: 0,
})
  .merge(AdminGetLoyaltyTransactionsParamsFields)
  .merge(applyAndAndOrOperators(AdminGetLoyaltyTransactionsParamsFields))

export type AdminCreateLoyaltyAdjustmentType = z.infer<
  typeof AdminCreateLoyaltyAdjustment
>
export const AdminCreateLoyaltyAdjustment = z.object({
  customer_id: z.string(),
  points: z.number().int(),
  metadata: z.record(z.string(), z.unknown()).nullish(),
})

export const AdminGetLoyaltyPolicyParams = createSelectParams()

export type AdminUpdateLoyaltyPolicyType = z.infer<
  typeof AdminUpdateLoyaltyPolicy
>
export const AdminUpdateLoyaltyPolicy = z.object({
  points_per_currency_unit: z.number().positive().optional(),
  currency_value_per_point: z.number().positive().optional(),
  min_redemption_points: z.number().int().nonnegative().optional(),
  max_redemption_ratio: z.number().min(0).max(1).optional(),
  is_active: booleanString().optional(),
})
