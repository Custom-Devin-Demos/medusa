import { ModuleJoinerConfig } from "@medusajs/framework/types"
import { LINKS, Modules } from "@medusajs/framework/utils"

export const OrderPickupReservation: ModuleJoinerConfig = {
  serviceName: LINKS.OrderPickupReservation,
  isLink: true,
  databaseConfig: {
    tableName: "order_pickup_reservation",
    idPrefix: "ordpures",
  },
  alias: [
    {
      name: ["order_pickup_reservation", "order_pickup_reservations"],
      entity: "LinkOrderPickupReservation",
    },
  ],
  primaryKeys: ["id", "order_id", "pickup_reservation_id"],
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
      serviceName: Modules.ORDER,
      entity: "Order",
      fieldAlias: {
        pickup_reservations: {
          path: "pickup_reservation_link.pickup_reservations",
          isList: true,
        },
      },
      relationship: {
        serviceName: LINKS.OrderPickupReservation,
        primaryKey: "order_id",
        foreignKey: "id",
        alias: "pickup_reservation_link",
        isList: true,
      },
    },
    {
      serviceName: Modules.PICKUP,
      entity: "PickupReservation",
      relationship: {
        serviceName: LINKS.OrderPickupReservation,
        primaryKey: "pickup_reservation_id",
        foreignKey: "id",
        alias: "order_link",
      },
    },
  ],
}
