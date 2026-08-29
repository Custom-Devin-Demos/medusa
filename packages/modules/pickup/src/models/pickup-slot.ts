import { model } from "@medusajs/framework/utils"
import { PickupSlotStatus } from "../utils/constants"
import PickupReservation from "./pickup-reservation"
import PickupSchedule from "./pickup-schedule"

const PickupSlot = model
  .define("pickup_slot", {
    id: model.id({ prefix: "puslot" }).primaryKey(),
    /**
     * The ID of the stock location the slot belongs to.
     */
    location_id: model.text(),
    /**
     * The date and time the pickup window starts at.
     */
    starts_at: model.dateTime(),
    /**
     * The date and time the pickup window ends at.
     */
    ends_at: model.dateTime(),
    /**
     * The number of reservations the slot accepts.
     */
    capacity: model.number().default(1),
    /**
     * The number of reservations currently held or confirmed on the slot.
     */
    reserved_count: model.number().default(0),
    status: model.enum(PickupSlotStatus).default(PickupSlotStatus.OPEN),
    metadata: model.json().nullable(),
    schedule: model.belongsTo(() => PickupSchedule, {
      mappedBy: "slots",
    }),
    reservations: model.hasMany(() => PickupReservation, {
      mappedBy: "slot",
    }),
  })
  .indexes([
    {
      name: "IDX_pickup_slot_location_id_starts_at_unique",
      on: ["location_id", "starts_at"],
      unique: true,
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_pickup_slot_location_id_status",
      on: ["location_id", "status"],
      where: "deleted_at IS NULL",
    },
  ])

export default PickupSlot
