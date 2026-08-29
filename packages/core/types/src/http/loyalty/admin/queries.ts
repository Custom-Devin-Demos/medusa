import { BaseFilterable } from "../../../dal"
import { FindParams } from "../../common/request"
import { BaseLoyaltyTransactionType } from "../common"

export interface AdminLoyaltyAccountListParams
  extends FindParams,
    BaseFilterable<AdminLoyaltyAccountListParams> {
  id?: string | string[]
  /**
   * Filter by the ID of the customer that owns the account.
   */
  customer_id?: string | string[]
}

export interface AdminLoyaltyTransactionListParams
  extends FindParams,
    BaseFilterable<AdminLoyaltyTransactionListParams> {
  id?: string | string[]
  account_id?: string | string[]
  /**
   * Filter by the type of the transaction.
   */
  type?: BaseLoyaltyTransactionType | BaseLoyaltyTransactionType[]
  order_id?: string | string[]
  cart_id?: string | string[]
}
