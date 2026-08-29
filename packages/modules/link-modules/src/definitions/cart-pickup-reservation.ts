import { ModuleJoinerConfig } from "@medusajs/framework/types"
import { LINKS, Modules } from "@medusajs/framework/utils"

export const CartPickupReservation: ModuleJoinerConfig = {
  serviceName: LINKS.CartPickupReservation,
  isLink: true,
  databaseConfig: {
    tableName: "cart_pickup_reservation",
    idPrefix: "cartpures",
  },
  alias: [
    {
      name: ["cart_pickup_reservation", "cart_pickup_reservations"],
      entity: "LinkCartPickupReservation",
    },
  ],
  primaryKeys: ["id", "cart_id", "pickup_reservation_id"],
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
      hasMany: true,
    },
    {
      serviceName: Modules.PICKUP,
      entity: "PickupReservation",
      primaryKey: "id",
      foreignKey: "pickup_reservation_id",
      alias: "pickup_reservations",
      args: {
        methodSuffix: "PickupReservations",
      },
      hasMany: true,
    },
  ],
  extends: [
    {
      serviceName: Modules.CART,
      entity: "Cart",
      fieldAlias: {
        pickup_reservations: {
          path: "pickup_reservation_link.pickup_reservations",
          isList: true,
        },
      },
      relationship: {
        serviceName: LINKS.CartPickupReservation,
        primaryKey: "cart_id",
        foreignKey: "id",
        alias: "pickup_reservation_link",
        isList: true,
      },
    },
    {
      serviceName: Modules.PICKUP,
      entity: "PickupReservation",
      relationship: {
        serviceName: LINKS.CartPickupReservation,
        primaryKey: "pickup_reservation_id",
        foreignKey: "id",
        alias: "cart_link",
      },
    },
  ],
}
