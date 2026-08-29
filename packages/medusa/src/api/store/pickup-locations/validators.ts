import { z } from "@medusajs/framework/zod"

export type StoreGetPickupLocationsParamsType = z.infer<
  typeof StoreGetPickupLocationsParams
>
export const StoreGetPickupLocationsParams = z.object({
  limit: z.coerce.number().min(1).max(100).optional().default(20),
  offset: z.coerce.number().min(0).optional().default(0),
})

export type StoreGetPickupLocationAvailabilityParamsType = z.infer<
  typeof StoreGetPickupLocationAvailabilityParams
>
export const StoreGetPickupLocationAvailabilityParams = z.object({
  variant_ids: z.union([z.string(), z.array(z.string())]).transform((value) => {
    return Array.isArray(value) ? value : value.split(",")
  }),
})
