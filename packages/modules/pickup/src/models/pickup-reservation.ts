import { model } from "@medusajs/framework/utils"
import { PickupReservationStatus } from "../utils/constants"
import PickupSlot from "./pickup-slot"

const PickupReservation = model
  .define("pickup_reservation", {
    id: model.id({ prefix: "pures" }).primaryKey(),
    cart_id: model.text().nullable(),
    order_id: model.text().nullable(),
    customer_id: model.text().nullable(),
    status: model
      .enum(PickupReservationStatus)
      .default(PickupReservationStatus.HELD),
    /**
     * The date and time a held reservation expires at, after which it can be released.
     */
    expires_at: model.dateTime().nullable(),
    metadata: model.json().nullable(),
    slot: model.belongsTo(() => PickupSlot, {
      mappedBy: "reservations",
    }),
  })
  .indexes([
    {
      name: "IDX_pickup_reservation_slot_id",
      on: ["slot_id"],
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_pickup_reservation_cart_id",
      on: ["cart_id"],
      where: "cart_id IS NOT NULL AND deleted_at IS NULL",
    },
    {
      name: "IDX_pickup_reservation_order_id",
      on: ["order_id"],
      where: "order_id IS NOT NULL AND deleted_at IS NULL",
    },
  ])

export default PickupReservation
