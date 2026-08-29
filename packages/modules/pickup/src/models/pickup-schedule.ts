import { model } from "@medusajs/framework/utils"
import PickupSlot from "./pickup-slot"

const PickupSchedule = model
  .define("pickup_schedule", {
    id: model.id({ prefix: "pusch" }).primaryKey(),
    /**
     * The ID of the stock location the schedule belongs to.
     */
    location_id: model.text(),
    /**
     * The day of the week the schedule applies to, where 0 is Sunday and 6 is Saturday.
     */
    day_of_week: model.number(),
    /**
     * The local time of day the location opens for pickup, formatted as "HH:mm".
     */
    opens_at: model.text(),
    /**
     * The local time of day the location closes for pickup, formatted as "HH:mm".
     */
    closes_at: model.text(),
    /**
     * The duration of a single pickup slot in minutes.
     */
    slot_duration_minutes: model.number().default(30),
    /**
     * The number of reservations a single pickup slot accepts.
     */
    capacity_per_slot: model.number().default(1),
    /**
     * The minimum number of minutes between the moment of generation and the start of a slot.
     */
    lead_time_minutes: model.number().default(0),
    is_active: model.boolean().default(true),
    metadata: model.json().nullable(),
    slots: model.hasMany(() => PickupSlot, {
      mappedBy: "schedule",
    }),
  })
  .indexes([
    {
      name: "IDX_pickup_schedule_location_id",
      on: ["location_id"],
      where: "deleted_at IS NULL",
    },
    {
      name: "IDX_pickup_schedule_location_id_day_of_week",
      on: ["location_id", "day_of_week"],
      where: "deleted_at IS NULL",
    },
  ])

export default PickupSchedule
