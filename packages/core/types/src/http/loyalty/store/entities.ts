import {
  BaseLoyaltyAccount,
  BaseLoyaltyPolicy,
  BaseLoyaltyTransaction,
} from "../common"

export interface StoreLoyaltyAccount extends BaseLoyaltyAccount {}

export interface StoreLoyaltyTransaction extends BaseLoyaltyTransaction {}

export interface StoreLoyaltyPolicy extends BaseLoyaltyPolicy {}
