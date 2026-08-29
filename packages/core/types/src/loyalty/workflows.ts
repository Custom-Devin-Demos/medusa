import { CartCreditLineDTO } from "../cart"
import { LoyaltyTransactionDTO } from "./common"
import { LoyaltyRedemptionResultDTO } from "./mutations"

/**
 * The details of the loyalty points to earn on a placed order.
 */
export interface EarnLoyaltyPointsWorkflowInput {
  /**
   * The ID of the customer earning the points.
   */
  customer_id: string
  /**
   * The ID of the order the points are earned on. It's also used as the
   * default idempotency key, so retries never credit the points twice.
   */
  order_id: string
  /**
   * The currency amount the points are computed from. It should exclude
   * amounts paid with loyalty points.
   */
  amount: number
  currency_code: string
  /**
   * The key making the earning idempotent. Defaults to `order_id`.
   */
  idempotency_key?: string
  metadata?: Record<string, unknown> | null
}

/**
 * The details of the points to redeem on a cart.
 */
export interface RedeemLoyaltyPointsForCartWorkflowInput {
  customer_id: string
  cart_id: string
  /**
   * The amount of points to redeem.
   */
  points: number
  currency_code: string
  /**
   * The largest currency amount that can be credited to the cart, typically
   * the cart's total.
   */
  max_amount: number
  metadata?: Record<string, unknown> | null
}

/**
 * The result of redeeming points on a cart.
 */
export interface RedeemLoyaltyPointsForCartWorkflowOutput {
  /**
   * The created redemption.
   */
  redemption: LoyaltyRedemptionResultDTO
  /**
   * The credit line reducing the cart's amount due.
   */
  credit_line: CartCreditLineDTO
}

/**
 * The details of the redemption to revert.
 */
export interface RevertLoyaltyRedemptionWorkflowInput {
  /**
   * The ID of the `redeem` transaction to revert.
   */
  transaction_id: string
}

/**
 * The details of the cart whose redemptions are attached to an order.
 */
export interface BindLoyaltyRedemptionToOrderWorkflowInput {
  cart_id: string
  order_id: string
}

export type RevertLoyaltyRedemptionWorkflowOutput = LoyaltyTransactionDTO

/**
 * The details of the manual points adjustment to apply.
 */
export interface AdjustLoyaltyPointsWorkflowInput {
  customer_id: string
  /**
   * The points to add to the balance. Negative values remove points.
   */
  points: number
  metadata?: Record<string, unknown> | null
}

/**
 * The rules to update on the active loyalty policy.
 */
export interface UpdateLoyaltyPolicyWorkflowInput {
  points_per_currency_unit?: number
  currency_value_per_point?: number
  min_redemption_points?: number
  max_redemption_ratio?: number
  is_active?: boolean
}
