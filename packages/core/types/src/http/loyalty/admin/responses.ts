import { PaginatedResponse } from "../../common"
import {
  AdminLoyaltyAccount,
  AdminLoyaltyPolicy,
  AdminLoyaltyTransaction,
} from "./entities"

export interface AdminLoyaltyAccountResponse {
  /**
   * The loyalty account's details.
   */
  loyalty_account: AdminLoyaltyAccount
}

export type AdminLoyaltyAccountListResponse = PaginatedResponse<{
  /**
   * The list of loyalty accounts.
   */
  loyalty_accounts: AdminLoyaltyAccount[]
}>

export interface AdminLoyaltyTransactionResponse {
  /**
   * The loyalty transaction's details.
   */
  loyalty_transaction: AdminLoyaltyTransaction
}

export type AdminLoyaltyTransactionListResponse = PaginatedResponse<{
  /**
   * The list of loyalty transactions.
   */
  loyalty_transactions: AdminLoyaltyTransaction[]
}>

export interface AdminLoyaltyPolicyResponse {
  /**
   * The loyalty policy's details.
   */
  loyalty_policy: AdminLoyaltyPolicy
}
