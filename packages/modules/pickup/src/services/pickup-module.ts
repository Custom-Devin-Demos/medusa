import {
  Context,
  DAL,
  IPickupModuleService,
  ModulesSdkTypes,
  PickupTypes,
} from "@medusajs/framework/types"
import { SqlEntityManager } from "@medusajs/framework/mikro-orm/postgresql"
import {
  EmitEvents,
  InjectManager,
  InjectTransactionManager,
  MedusaContext,
  MedusaError,
  MedusaService,
} from "@medusajs/framework/utils"
import PickupReservation from "@models/pickup-reservation"
import PickupSchedule from "@models/pickup-schedule"
import PickupSlot from "@models/pickup-slot"
import { PickupReservationStatus, PickupSlotStatus } from "@utils/constants"
import { buildSlotStartTimes } from "@utils/build-slot-start-times"

type InjectedDependencies = {
  baseRepository: DAL.RepositoryService
  pickupScheduleService: ModulesSdkTypes.IMedusaInternalService<
    typeof PickupSchedule
  >
  pickupSlotService: ModulesSdkTypes.IMedusaInternalService<typeof PickupSlot>
  pickupReservationService: ModulesSdkTypes.IMedusaInternalService<
    typeof PickupReservation
  >
}

export default class PickupModuleService
  extends MedusaService<{
    PickupSchedule: {
      dto: PickupTypes.PickupScheduleDTO
    }
    PickupSlot: {
      dto: PickupTypes.PickupSlotDTO
    }
    PickupReservation: {
      dto: PickupTypes.PickupReservationDTO
    }
  }>({
    PickupSchedule,
    PickupSlot,
    PickupReservation,
  })
  implements IPickupModuleService
{
  protected baseRepository_: DAL.RepositoryService
  protected pickupScheduleService_: ModulesSdkTypes.IMedusaInternalService<
    typeof PickupSchedule
  >
  protected pickupSlotService_: ModulesSdkTypes.IMedusaInternalService<
    typeof PickupSlot
  >
  protected pickupReservationService_: ModulesSdkTypes.IMedusaInternalService<
    typeof PickupReservation
  >

  constructor({
    baseRepository,
    pickupScheduleService,
    pickupSlotService,
    pickupReservationService,
  }: InjectedDependencies) {
    super(...arguments)
    this.baseRepository_ = baseRepository
    this.pickupScheduleService_ = pickupScheduleService
    this.pickupSlotService_ = pickupSlotService
    this.pickupReservationService_ = pickupReservationService
  }

  @InjectManager()
  @EmitEvents()
  async generateSlots(
    input: PickupTypes.GeneratePickupSlotsDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<PickupTypes.PickupSlotDTO[]> {
    return await this.generateSlots_(input, sharedContext)
  }

  @InjectTransactionManager()
  protected async generateSlots_(
    input: PickupTypes.GeneratePickupSlotsDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<PickupTypes.PickupSlotDTO[]> {
    const from = new Date(input.from)
    const to = new Date(input.to)

    if (!(from.getTime() <= to.getTime())) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "The 'from' date must be before the 'to' date when generating pickup slots."
      )
    }

    const schedules = await this.pickupScheduleService_.list(
      { location_id: input.location_id, is_active: true },
      {},
      sharedContext
    )

    if (!schedules.length) {
      return []
    }

    const now = new Date()
    const candidates: PickupTypes.CreatePickupSlotDTO[] = []

    for (const schedule of schedules) {
      const startTimes = buildSlotStartTimes({
        from,
        to,
        day_of_week: schedule.day_of_week,
        opens_at: schedule.opens_at,
        closes_at: schedule.closes_at,
        slot_duration_minutes: schedule.slot_duration_minutes,
      })

      const earliestStart = new Date(
        now.getTime() + schedule.lead_time_minutes * 60 * 1000
      )

      for (const startsAt of startTimes) {
        if (startsAt.getTime() < earliestStart.getTime()) {
          continue
        }

        candidates.push({
          schedule_id: schedule.id,
          location_id: schedule.location_id,
          starts_at: startsAt,
          ends_at: new Date(
            startsAt.getTime() + schedule.slot_duration_minutes * 60 * 1000
          ),
          capacity: schedule.capacity_per_slot,
          reserved_count: 0,
          status: PickupSlotStatus.OPEN,
        })
      }
    }

    if (!candidates.length) {
      return []
    }

    const existingSlots = await this.pickupSlotService_.list(
      {
        location_id: input.location_id,
        starts_at: { $gte: from, $lte: to },
      },
      { select: ["starts_at"] },
      sharedContext
    )

    const takenStarts = new Set(
      existingSlots.map((slot) => new Date(slot.starts_at).getTime())
    )

    const toCreate: PickupTypes.CreatePickupSlotDTO[] = []
    for (const candidate of candidates) {
      const time = new Date(candidate.starts_at).getTime()
      if (takenStarts.has(time)) {
        continue
      }

      takenStarts.add(time)
      toCreate.push(candidate)
    }

    if (!toCreate.length) {
      return []
    }

    const created = await this.pickupSlotService_.create(
      toCreate,
      sharedContext
    )

    return await this.baseRepository_.serialize<PickupTypes.PickupSlotDTO[]>(
      created
    )
  }

  @InjectManager()
  async listAvailableSlots(
    input: PickupTypes.ListAvailablePickupSlotsDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<PickupTypes.PickupSlotDTO[]> {
    const slots = await this.pickupSlotService_.list(
      {
        location_id: input.location_id,
        status: PickupSlotStatus.OPEN,
        starts_at: { $gte: new Date(input.from), $lte: new Date(input.to) },
      },
      { order: { starts_at: "ASC" } },
      sharedContext
    )

    const availableSlots = slots.filter(
      (slot) => slot.reserved_count < slot.capacity
    )

    return await this.baseRepository_.serialize<PickupTypes.PickupSlotDTO[]>(
      availableSlots
    )
  }

  @InjectManager()
  @EmitEvents()
  async holdSlot(
    input: PickupTypes.HoldPickupSlotDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<PickupTypes.PickupReservationDTO> {
    return await this.holdSlot_(input, sharedContext)
  }

  @InjectTransactionManager()
  protected async holdSlot_(
    input: PickupTypes.HoldPickupSlotDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<PickupTypes.PickupReservationDTO> {
    const slot = await this.lockSlot_(input.slot_id, sharedContext)

    if (slot.status !== PickupSlotStatus.OPEN) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `The pickup slot ${slot.id} is not open for reservations.`
      )
    }

    if (slot.reserved_count >= slot.capacity) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `The pickup slot ${slot.id} has no remaining capacity.`
      )
    }

    const reservedCount = slot.reserved_count + 1

    await this.pickupSlotService_.update(
      {
        id: slot.id,
        reserved_count: reservedCount,
        status:
          reservedCount >= slot.capacity
            ? PickupSlotStatus.FULL
            : PickupSlotStatus.OPEN,
      },
      sharedContext
    )

    const expiresAt = input.hold_ttl_seconds
      ? new Date(Date.now() + input.hold_ttl_seconds * 1000)
      : null

    const [reservation] = await this.pickupReservationService_.create(
      [
        {
          slot_id: slot.id,
          cart_id: input.cart_id ?? null,
          order_id: null,
          customer_id: input.customer_id ?? null,
          status: PickupReservationStatus.HELD,
          expires_at: expiresAt,
          metadata: input.metadata ?? null,
        },
      ],
      sharedContext
    )

    return await this.baseRepository_.serialize<PickupTypes.PickupReservationDTO>(
      reservation
    )
  }

  @InjectManager()
  @EmitEvents()
  async confirmReservation(
    input: PickupTypes.ConfirmPickupReservationDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<PickupTypes.PickupReservationDTO> {
    return await this.confirmReservation_(input, sharedContext)
  }

  @InjectTransactionManager()
  protected async confirmReservation_(
    input: PickupTypes.ConfirmPickupReservationDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<PickupTypes.PickupReservationDTO> {
    const reservation = await this.pickupReservationService_.retrieve(
      input.reservation_id,
      {},
      sharedContext
    )

    if (reservation.status === PickupReservationStatus.RELEASED) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `The pickup reservation ${reservation.id} is released and cannot be confirmed.`
      )
    }

    const updated = await this.pickupReservationService_.update(
      {
        id: reservation.id,
        order_id: input.order_id,
        status: PickupReservationStatus.CONFIRMED,
        expires_at: null,
      },
      sharedContext
    )

    return await this.baseRepository_.serialize<PickupTypes.PickupReservationDTO>(
      updated
    )
  }

  @InjectManager()
  @EmitEvents()
  async releaseReservation(
    input: PickupTypes.ReleasePickupReservationDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<PickupTypes.PickupReservationDTO> {
    return await this.releaseReservation_(input, sharedContext)
  }

  @InjectTransactionManager()
  protected async releaseReservation_(
    input: PickupTypes.ReleasePickupReservationDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<PickupTypes.PickupReservationDTO> {
    const reservation = await this.pickupReservationService_.retrieve(
      input.reservation_id,
      {},
      sharedContext
    )

    if (reservation.status === PickupReservationStatus.RELEASED) {
      return await this.baseRepository_.serialize<PickupTypes.PickupReservationDTO>(
        reservation
      )
    }

    const slot = await this.lockSlot_(reservation.slot_id, sharedContext)
    const reservedCount = Math.max(slot.reserved_count - 1, 0)

    await this.pickupSlotService_.update(
      {
        id: slot.id,
        reserved_count: reservedCount,
        status:
          slot.status === PickupSlotStatus.FULL && reservedCount < slot.capacity
            ? PickupSlotStatus.OPEN
            : slot.status,
      },
      sharedContext
    )

    const updated = await this.pickupReservationService_.update(
      {
        id: reservation.id,
        status: PickupReservationStatus.RELEASED,
        expires_at: null,
      },
      sharedContext
    )

    return await this.baseRepository_.serialize<PickupTypes.PickupReservationDTO>(
      updated
    )
  }

  @InjectManager()
  async expireHolds(
    @MedusaContext() sharedContext: Context = {}
  ): Promise<PickupTypes.PickupReservationDTO[]> {
    const expired = await this.pickupReservationService_.list(
      {
        status: PickupReservationStatus.HELD,
        expires_at: { $ne: null, $lt: new Date() },
      },
      { select: ["id"] },
      sharedContext
    )

    const released: PickupTypes.PickupReservationDTO[] = []

    for (const reservation of expired) {
      released.push(
        await this.releaseReservation(
          { reservation_id: reservation.id },
          sharedContext
        )
      )
    }

    return released
  }

  /**
   * Locks the slot row for the remainder of the transaction so that the
   * read-check-write of its capacity runs as a critical section, and returns the
   * freshly read slot.
   */
  private async lockSlot_(slotId: string, sharedContext: Context) {
    const manager = sharedContext.transactionManager as SqlEntityManager
    const knex = manager?.getTransactionContext()

    if (!knex) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        "Pickup slot capacity can only be mutated inside a transaction."
      )
    }

    await knex.raw("SET LOCAL lock_timeout = '3s'")
    await knex("pickup_slot").where("id", slotId).forUpdate().select("id")

    return await this.pickupSlotService_.retrieve(slotId, {}, sharedContext)
  }
}
