import { ModuleJoinerConfig } from "@medusajs/framework/types"
import { LINKS, Modules } from "@medusajs/framework/utils"

export const CartPickupLocation: ModuleJoinerConfig = {
  serviceName: LINKS.CartPickupLocation,
  isLink: true,
  databaseConfig: {
    tableName: "cart_pickup_stock_location",
    idPrefix: "cartploc",
  },
  alias: [
    {
      name: ["cart_pickup_location", "cart_pickup_locations"],
      entity: "LinkCartPickupLocation",
    },
  ],
  primaryKeys: ["id", "cart_id", "stock_location_id"],
  relationships: [
    {
      serviceName: Modules.CART,
      entity: "Cart",
      primaryKey: "id",
      foreignKey: "cart_id",
      alias: "cart",
      args: {
        methodSuffix: "Carts",
      },
    },
    {
      serviceName: Modules.STOCK_LOCATION,
      entity: "StockLocation",
      primaryKey: "id",
      foreignKey: "stock_location_id",
      alias: "pickup_location",
      args: {
        methodSuffix: "StockLocations",
      },
      hasMany: true,
    },
  ],
  extends: [
    {
      serviceName: Modules.CART,
      entity: "Cart",
      fieldAlias: {
        pickup_location: "pickup_location_link.pickup_location",
      },
      relationship: {
        serviceName: LINKS.CartPickupLocation,
        primaryKey: "cart_id",
        foreignKey: "id",
        alias: "pickup_location_link",
      },
    },
  ],
}
