import { defineMikroOrmCliConfig } from "@medusajs/framework/utils"
import PickupReservation from "./src/models/pickup-reservation"
import PickupSchedule from "./src/models/pickup-schedule"
import PickupSlot from "./src/models/pickup-slot"

export default defineMikroOrmCliConfig("pickup", {
  entities: [PickupSchedule, PickupSlot, PickupReservation],
})
