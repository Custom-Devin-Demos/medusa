import { z } from "@medusajs/framework/zod"

export type StoreGetPickupSlotsParamsType = z.infer<
  typeof StoreGetPickupSlotsParams
>
export const StoreGetPickupSlotsParams = z.object({
  location_id: z.string(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, {
      message: "Expected a date formatted as YYYY-MM-DD",
    })
    .optional(),
})
