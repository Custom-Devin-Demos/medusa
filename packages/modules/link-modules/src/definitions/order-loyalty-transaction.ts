import { ModuleJoinerConfig } from "@medusajs/framework/types"
import { LINKS, Modules } from "@medusajs/framework/utils"

export const OrderLoyaltyTransaction: ModuleJoinerConfig = {
  serviceName: LINKS.OrderLoyaltyTransaction,
  isLink: true,
  databaseConfig: {
    tableName: "order_loyalty_transaction",
    idPrefix: "ordloytrx",
  },
  alias: [
    {
      name: ["order_loyalty_transaction", "order_loyalty_transactions"],
      entity: "LinkOrderLoyaltyTransaction",
    },
  ],
  primaryKeys: ["id", "order_id", "loyalty_transaction_id"],
  relationships: [
    {
      serviceName: Modules.ORDER,
      entity: "Order",
      primaryKey: "id",
      foreignKey: "order_id",
      alias: "order",
      args: {
        methodSuffix: "Orders",
      },
    },
    {
      serviceName: Modules.LOYALTY,
      entity: "LoyaltyTransaction",
      primaryKey: "id",
      foreignKey: "loyalty_transaction_id",
      alias: "loyalty_transaction",
      args: {
        methodSuffix: "LoyaltyTransactions",
      },
      hasMany: true,
    },
  ],
  extends: [
    {
      serviceName: Modules.ORDER,
      entity: "Order",
      fieldAlias: {
        loyalty_transactions: {
          path: "loyalty_transaction_link.loyalty_transaction",
          isList: true,
        },
      },
      relationship: {
        serviceName: LINKS.OrderLoyaltyTransaction,
        primaryKey: "order_id",
        foreignKey: "id",
        alias: "loyalty_transaction_link",
        isList: true,
      },
    },
    {
      serviceName: Modules.LOYALTY,
      entity: "LoyaltyTransaction",
      fieldAlias: {
        order: "order_link.order",
      },
      relationship: {
        serviceName: LINKS.OrderLoyaltyTransaction,
        primaryKey: "loyalty_transaction_id",
        foreignKey: "id",
        alias: "order_link",
      },
    },
  ],
}
