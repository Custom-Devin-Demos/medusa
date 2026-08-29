import { z } from "@medusajs/framework/zod"

export type StoreCreateCartLoyaltyRedemptionType = z.infer<
  typeof StoreCreateCartLoyaltyRedemption
>
export const StoreCreateCartLoyaltyRedemption = z.object({
  points: z.number().int().positive(),
})
