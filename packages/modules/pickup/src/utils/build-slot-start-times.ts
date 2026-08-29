import { MedusaError } from "@medusajs/framework/utils"

const MINUTES_IN_DAY = 24 * 60

export interface BuildSlotStartTimesInput {
  from: Date
  to: Date
  day_of_week: number
  opens_at: string
  closes_at: string
  slot_duration_minutes: number
}

const parseTimeOfDay = (value: string): number => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value)

  if (!match) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Invalid pickup schedule time of day: ${value}. Expected the "HH:mm" format.`
    )
  }

  const hours = Number(match[1])
  const minutes = Number(match[2])

  if (hours > 23 || minutes > 59) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Invalid pickup schedule time of day: ${value}.`
    )
  }

  return hours * 60 + minutes
}

/**
 * Expands a recurring weekly schedule into the slot start times that fall within
 * the given date range. Times of day are interpreted in UTC so that generation is
 * deterministic regardless of where it runs.
 */
export const buildSlotStartTimes = ({
  from,
  to,
  day_of_week,
  opens_at,
  closes_at,
  slot_duration_minutes,
}: BuildSlotStartTimesInput): Date[] => {
  if (slot_duration_minutes <= 0) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "A pickup schedule slot duration must be greater than 0 minutes."
    )
  }

  const opensAtMinutes = parseTimeOfDay(opens_at)
  const closesAtMinutes = parseTimeOfDay(closes_at)

  if (closesAtMinutes <= opensAtMinutes) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "A pickup schedule must close after it opens."
    )
  }

  const startTimes: Date[] = []
  const day = new Date(
    Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate())
  )

  while (day.getTime() <= to.getTime()) {
    if (day.getUTCDay() === day_of_week) {
      for (
        let minute = opensAtMinutes;
        minute + slot_duration_minutes <= closesAtMinutes;
        minute += slot_duration_minutes
      ) {
        const startsAt = new Date(day.getTime() + minute * 60 * 1000)

        if (
          startsAt.getTime() >= from.getTime() &&
          startsAt.getTime() <= to.getTime()
        ) {
          startTimes.push(startsAt)
        }
      }
    }

    day.setTime(day.getTime() + MINUTES_IN_DAY * 60 * 1000)
  }

  return startTimes
}
