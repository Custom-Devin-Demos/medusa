import { BaseFilterable } from "../dal"

/**
 * The type of a loyalty ledger entry.
 */
export type LoyaltyTransactionType = "earn" | "redeem" | "revert" | "adjust"

/**
 * The loyalty account of a customer.
 */
export interface LoyaltyAccountDTO {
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
  /**
   * Key-value pairs of custom data.
   */
  metadata?: Record<string, unknown> | null
  /**
   * The transactions of the account.
   */
  transactions?: LoyaltyTransactionDTO[]
  created_at: Date
  updated_at: Date
  deleted_at?: Date | null
}

/**
 * A single entry of a loyalty account's ledger.
 */
export interface LoyaltyTransactionDTO {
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
  type: LoyaltyTransactionType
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
   * The ID of the order the transaction was created for.
   */
  order_id?: string | null
  /**
   * The ID of the cart the redemption was applied to.
   */
  cart_id?: string | null
  /**
   * The key making the transaction's creation idempotent.
   */
  idempotency_key?: string | null
  metadata?: Record<string, unknown> | null
  created_at: Date
  updated_at: Date
  deleted_at?: Date | null
  account?: LoyaltyAccountDTO
}

/**
 * The rules used to convert between currency amounts and points.
 */
export interface LoyaltyPolicyDTO {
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
  created_at: Date
  updated_at: Date
  deleted_at?: Date | null
}

export interface FilterableLoyaltyAccountProps
  extends BaseFilterable<FilterableLoyaltyAccountProps> {
  id?: string | string[]
  customer_id?: string | string[]
}

export interface FilterableLoyaltyTransactionProps
  extends BaseFilterable<FilterableLoyaltyTransactionProps> {
  id?: string | string[]
  account_id?: string | string[]
  type?: LoyaltyTransactionType | LoyaltyTransactionType[]
  order_id?: string | string[]
  cart_id?: string | string[]
  idempotency_key?: string | string[]
}

export interface FilterableLoyaltyPolicyProps
  extends BaseFilterable<FilterableLoyaltyPolicyProps> {
  id?: string | string[]
  is_active?: boolean
}
