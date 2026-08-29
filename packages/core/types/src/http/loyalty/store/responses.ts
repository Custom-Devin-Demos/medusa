import { StoreCart } from "../../cart"
import {
  StoreLoyaltyAccount,
  StoreLoyaltyPolicy,
  StoreLoyaltyTransaction,
} from "./entities"

export interface StoreLoyaltyAccountResponse {
  /**
   * The customer's loyalty account.
   */
  loyalty_account: StoreLoyaltyAccount
  /**
   * The most recent entries of the account's ledger.
   */
  transactions: StoreLoyaltyTransaction[]
  /**
   * The policy the points are earned and redeemed with.
   */
  policy: StoreLoyaltyPolicy
}

export interface StoreCartLoyaltyRedemptionResponse {
  /**
   * The cart the points were redeemed on, with the credit line applied.
   */
  cart: StoreCart
  /**
   * The created redemption.
   */
  redemption: StoreLoyaltyTransaction
}

export interface StoreCartLoyaltyRedemptionDeleteResponse {
  /**
   * The cart the redemption was removed from.
   */
  cart: StoreCart
}
