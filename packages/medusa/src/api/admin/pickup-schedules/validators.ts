import { z } from "@medusajs/framework/zod"
import { booleanString } from "../../utils/common-validators"
import { createFindParams, createSelectParams } from "../../utils/validators"

const timeOfDay = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, {
  message: "Expected a time of day formatted as HH:mm",
})

export type AdminGetPickupScheduleParamsType = z.infer<
  typeof AdminGetPickupScheduleParams
>
export const AdminGetPickupScheduleParams = createSelectParams()

export type AdminGetPickupSchedulesParamsType = z.infer<
  typeof AdminGetPickupSchedulesParams
>
export const AdminGetPickupSchedulesParams = createFindParams({
  limit: 20,
  offset: 0,
}).merge(
  z.object({
    id: z.union([z.string(), z.array(z.string())]).optional(),
    location_id: z.union([z.string(), z.array(z.string())]).optional(),
    day_of_week: z.union([z.number(), z.array(z.number())]).optional(),
    is_active: booleanString().optional(),
  })
)

export type AdminCreatePickupScheduleType = z.infer<
  typeof AdminCreatePickupSchedule
>
export const AdminCreatePickupSchedule = z.object({
  location_id: z.string(),
  day_of_week: z.number().int().min(0).max(6),
  opens_at: timeOfDay,
  closes_at: timeOfDay,
  slot_duration_minutes: z.number().int().positive().optional(),
  capacity_per_slot: z.number().int().positive().optional(),
  lead_time_minutes: z.number().int().min(0).optional(),
  is_active: z.boolean().optional(),
  metadata: z.record(z.string(), z.unknown()).nullish(),
})

export type AdminUpdatePickupScheduleType = z.infer<
  typeof AdminUpdatePickupSchedule
>
export const AdminUpdatePickupSchedule = z.object({
  day_of_week: z.number().int().min(0).max(6).optional(),
  opens_at: timeOfDay.optional(),
  closes_at: timeOfDay.optional(),
  slot_duration_minutes: z.number().int().positive().optional(),
  capacity_per_slot: z.number().int().positive().optional(),
  lead_time_minutes: z.number().int().min(0).optional(),
  is_active: z.boolean().optional(),
  metadata: z.record(z.string(), z.unknown()).nullish(),
})
