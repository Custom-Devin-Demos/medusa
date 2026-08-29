/**
 * The type of a loyalty ledger entry.
 */
export type BaseLoyaltyTransactionType = "earn" | "redeem" | "revert" | "adjust"

export interface BaseLoyaltyAccount {
  /**
   * The ID of the loyalty account.
   */
  id: string
  /**
   * The ID of the customer that owns the account.
   */
  customer_id: string
  /**
   * The points currently available for redemption.
   */
  balance: number
  /**
   * The points ever earned on the account.
   */
  lifetime_earned: number
  metadata?: Record<string, unknown> | null
  created_at: string
  updated_at: string
}

export interface BaseLoyaltyTransaction {
  /**
   * The ID of the loyalty transaction.
   */
  id: string
  /**
   * The ID of the loyalty account the transaction belongs to.
   */
  account_id: string
  /**
   * The type of the transaction.
   */
  type: BaseLoyaltyTransactionType
  /**
   * The points moved by the transaction, signed by its type.
   */
  points: number
  /**
   * The currency value the redeemed points were worth.
   */
  amount?: number | null
  currency_code?: string | null
  /**
   * The ID of the order the transaction belongs to.
   */
  order_id?: string | null
  /**
   * The ID of the cart the redemption was applied to.
   */
  cart_id?: string | null
  metadata?: Record<string, unknown> | null
  created_at: string
  updated_at: string
}

export interface BaseLoyaltyPolicy {
  id: string
  /**
   * The points earned per unit of currency spent.
   */
  points_per_currency_unit: number
  /**
   * The currency value of a single point when redeemed.
   */
  currency_value_per_point: number
  /**
   * The smallest amount of points that can be redeemed at once.
   */
  min_redemption_points: number
  /**
   * The fraction of a cart's total that can be paid with points.
   */
  max_redemption_ratio: number
  is_active: boolean
  created_at: string
  updated_at: string
}
