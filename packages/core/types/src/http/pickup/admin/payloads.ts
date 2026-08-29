export interface AdminCreatePickupSchedule {
  location_id: string
  day_of_week: number
  opens_at: string
  closes_at: string
  slot_duration_minutes?: number
  capacity_per_slot?: number
  lead_time_minutes?: number
  is_active?: boolean
  metadata?: Record<string, unknown> | null
}

export interface AdminUpdatePickupSchedule {
  day_of_week?: number
  opens_at?: string
  closes_at?: string
  slot_duration_minutes?: number
  capacity_per_slot?: number
  lead_time_minutes?: number
  is_active?: boolean
  metadata?: Record<string, unknown> | null
}

export interface AdminGeneratePickupSlots {
  /**
   * The ID of the stock location to generate slots for.
   */
  location_id: string

  /**
   * The start of the date range to generate slots for.
   */
  from: string

  /**
   * The end of the date range to generate slots for.
   */
  to: string
}
