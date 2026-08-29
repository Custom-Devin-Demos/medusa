import { Module } from "@medusajs/framework/utils"
import PickupModuleService from "@services/pickup-module"

export const PICKUP_MODULE = "pickup"

export default Module(PICKUP_MODULE, {
  service: PickupModuleService,
})
