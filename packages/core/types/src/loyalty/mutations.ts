import { LoyaltyTransactionType } from "./common"

export interface CreateLoyaltyAccountDTO {
  customer_id: string
  balance?: number
  lifetime_earned?: number
  metadata?: Record<string, unknown> | null
}

export interface UpdateLoyaltyAccountDTO {
  id: string
  balance?: number
  lifetime_earned?: number
  metadata?: Record<string, unknown> | null
}

export interface CreateLoyaltyTransactionDTO {
  account_id: string
  type: LoyaltyTransactionType
  points: number
  amount?: number | null
  currency_code?: string | null
  order_id?: string | null
  cart_id?: string | null
  idempotency_key?: string | null
  metadata?: Record<string, unknown> | null
}

export interface CreateLoyaltyPolicyDTO {
  points_per_currency_unit?: number
  currency_value_per_point?: number
  min_redemption_points?: number
  max_redemption_ratio?: number
  is_active?: boolean
}

export interface UpdateLoyaltyPolicyDTO {
  id: string
  points_per_currency_unit?: number
  currency_value_per_point?: number
  min_redemption_points?: number
  max_redemption_ratio?: number
  is_active?: boolean
}

/**
 * The details of the points to earn for a placed order.
 */
export interface EarnLoyaltyPointsDTO {
  customer_id: string
  /**
   * The ID of the order the points are earned on.
   */
  order_id: string
  /**
   * The currency amount the points are computed from.
   */
  amount: number
  currency_code: string
  /**
   * The key making the earning idempotent. Defaults to the order's ID.
   */
  idempotency_key?: string
  metadata?: Record<string, unknown> | null
}

/**
 * The details of the points to redeem on a cart.
 */
export interface RedeemLoyaltyPointsDTO {
  customer_id: string
  /**
   * The ID of the cart the redemption is applied to.
   */
  cart_id: string
  /**
   * The amount of points to redeem.
   */
  points: number
  currency_code: string
  /**
   * The largest currency amount that can be credited, typically the cart's total.
   */
  max_amount: number
  metadata?: Record<string, unknown> | null
}

/**
 * The result of redeeming points on a cart.
 */
export interface LoyaltyRedemptionResultDTO {
  /**
   * The ID of the created `redeem` transaction.
   */
  transaction_id: string
  /**
   * The ID of the loyalty account the points were redeemed from.
   */
  account_id: string
  /**
   * The points redeemed.
   */
  points: number
  /**
   * The currency amount to credit the cart with.
   */
  amount: number
  currency_code: string
  /**
   * The account's balance after the redemption.
   */
  balance: number
}

export interface BindLoyaltyRedemptionToOrderDTO {
  cart_id: string
  order_id: string
}

export interface RevertLoyaltyRedemptionDTO {
  transaction_id: string
}

export interface UpdateLoyaltyTransactionDTO {
  id: string
  order_id?: string | null
  metadata?: Record<string, unknown> | null
}

export interface RevertLoyaltyEarningDTO {
  transaction_id: string
}

export interface RevertLoyaltyAdjustmentDTO {
  transaction_id: string
}

export interface AdjustLoyaltyPointsDTO {
  customer_id: string
  /**
   * The points to add to the balance. Negative values remove points.
   */
  points: number
  metadata?: Record<string, unknown> | null
}
