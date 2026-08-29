import { z } from "@medusajs/framework/zod"
import { createFindParams } from "../../utils/validators"

export type AdminGetPickupSlotsParamsType = z.infer<
  typeof AdminGetPickupSlotsParams
>
export const AdminGetPickupSlotsParams = createFindParams({
  limit: 50,
  offset: 0,
}).merge(
  z.object({
    id: z.union([z.string(), z.array(z.string())]).optional(),
    location_id: z.union([z.string(), z.array(z.string())]).optional(),
    schedule_id: z.union([z.string(), z.array(z.string())]).optional(),
    status: z
      .union([
        z.enum(["open", "full", "closed"]),
        z.array(z.enum(["open", "full", "closed"])),
      ])
      .optional(),
    from: z.string().optional(),
    to: z.string().optional(),
  })
)

export type AdminGeneratePickupSlotsType = z.infer<
  typeof AdminGeneratePickupSlots
>
export const AdminGeneratePickupSlots = z.object({
  location_id: z.string(),
  from: z.string(),
  to: z.string(),
})
