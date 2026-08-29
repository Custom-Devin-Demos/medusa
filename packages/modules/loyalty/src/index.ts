import { Module } from "@medusajs/framework/utils"
import LoyaltyModuleService from "@services/loyalty-module"
import loadDefaults from "./loaders/defaults"

export const LOYALTY_MODULE = "loyalty"

export default Module(LOYALTY_MODULE, {
  service: LoyaltyModuleService,
  loaders: [loadDefaults],
})
