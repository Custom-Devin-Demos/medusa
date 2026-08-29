export enum Entities {
  loyalty_account = "loyalty_account",
  loyalty_transaction = "loyalty_transaction",
  loyalty_policy = "loyalty_policy",
}

export const defaultAdminLoyaltyAccountFields = [
  "id",
  "customer_id",
  "balance",
  "lifetime_earned",
  "metadata",
  "created_at",
  "updated_at",
]

export const retrieveAccountTransformQueryConfig = {
  defaults: defaultAdminLoyaltyAccountFields,
  entity: Entities.loyalty_account,
  isList: false,
}

export const listAccountsTransformQueryConfig = {
  ...retrieveAccountTransformQueryConfig,
  isList: true,
}

export const defaultAdminLoyaltyTransactionFields = [
  "id",
  "account_id",
  "type",
  "points",
  "amount",
  "currency_code",
  "order_id",
  "cart_id",
  "idempotency_key",
  "metadata",
  "created_at",
  "updated_at",
]

export const retrieveTransactionTransformQueryConfig = {
  defaults: defaultAdminLoyaltyTransactionFields,
  entity: Entities.loyalty_transaction,
  isList: false,
}

export const listTransactionsTransformQueryConfig = {
  ...retrieveTransactionTransformQueryConfig,
  isList: true,
}

export const defaultAdminLoyaltyPolicyFields = [
  "id",
  "points_per_currency_unit",
  "currency_value_per_point",
  "min_redemption_points",
  "max_redemption_ratio",
  "is_active",
  "created_at",
  "updated_at",
]

export const retrievePolicyTransformQueryConfig = {
  defaults: defaultAdminLoyaltyPolicyFields,
  entity: Entities.loyalty_policy,
  isList: false,
}
