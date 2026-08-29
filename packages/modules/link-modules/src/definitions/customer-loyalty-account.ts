import { ModuleJoinerConfig } from "@medusajs/framework/types"
import { LINKS, Modules } from "@medusajs/framework/utils"

export const CustomerLoyaltyAccount: ModuleJoinerConfig = {
  serviceName: LINKS.CustomerLoyaltyAccount,
  isLink: true,
  databaseConfig: {
    tableName: "customer_loyalty_account",
    idPrefix: "cusloyacc",
  },
  alias: [
    {
      name: ["customer_loyalty_account", "customer_loyalty_accounts"],
      entity: "LinkCustomerLoyaltyAccount",
    },
  ],
  primaryKeys: ["id", "customer_id", "loyalty_account_id"],
  relationships: [
    {
      serviceName: Modules.CUSTOMER,
      entity: "Customer",
      primaryKey: "id",
      foreignKey: "customer_id",
      alias: "customer",
      args: {
        methodSuffix: "Customers",
      },
    },
    {
      serviceName: Modules.LOYALTY,
      entity: "LoyaltyAccount",
      primaryKey: "id",
      foreignKey: "loyalty_account_id",
      alias: "loyalty_account",
      args: {
        methodSuffix: "LoyaltyAccounts",
      },
    },
  ],
  extends: [
    {
      serviceName: Modules.CUSTOMER,
      entity: "Customer",
      fieldAlias: {
        loyalty_account: "loyalty_account_link.loyalty_account",
      },
      relationship: {
        serviceName: LINKS.CustomerLoyaltyAccount,
        primaryKey: "customer_id",
        foreignKey: "id",
        alias: "loyalty_account_link",
      },
    },
    {
      serviceName: Modules.LOYALTY,
      entity: "LoyaltyAccount",
      fieldAlias: {
        customer: "customer_link.customer",
      },
      relationship: {
        serviceName: LINKS.CustomerLoyaltyAccount,
        primaryKey: "loyalty_account_id",
        foreignKey: "id",
        alias: "customer_link",
      },
    },
  ],
}
