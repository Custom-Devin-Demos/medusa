import {
  BaseLoyaltyAccount,
  BaseLoyaltyPolicy,
  BaseLoyaltyTransaction,
} from "../common"

export interface AdminLoyaltyAccount extends BaseLoyaltyAccount {}

export interface AdminLoyaltyTransaction extends BaseLoyaltyTransaction {
  /**
   * The key making the transaction's creation idempotent.
   */
  idempotency_key?: string | null
}

export interface AdminLoyaltyPolicy extends BaseLoyaltyPolicy {}
