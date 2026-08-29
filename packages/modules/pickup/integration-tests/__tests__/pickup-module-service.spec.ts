import { IPickupModuleService } from "@medusajs/framework/types"
import { MedusaError, Modules } from "@medusajs/framework/utils"
import { moduleIntegrationTestRunner } from "@medusajs/test-utils"
import {
  LOCATION_ID,
  MONDAY,
  TUESDAY,
  createScheduleFixture,
} from "../__fixtures__"

jest.setTimeout(100000)

moduleIntegrationTestRunner<IPickupModuleService>({
  moduleName: Modules.PICKUP,
  testSuite: ({ service }) => {
    describe("Pickup Module Service", () => {
      describe("generateSlots", () => {
        it("should materialize the slots of the active schedules of a location", async () => {
          await createScheduleFixture(service)

          const slots = await service.generateSlots({
            location_id: LOCATION_ID,
            from: MONDAY,
            to: TUESDAY,
          })

          expect(slots).toHaveLength(4)
          expect(
            slots.map((slot) => new Date(slot.starts_at).toISOString())
          ).toEqual([
            "2030-01-07T10:00:00.000Z",
            "2030-01-07T10:30:00.000Z",
            "2030-01-07T11:00:00.000Z",
            "2030-01-07T11:30:00.000Z",
          ])
          expect(await service.retrievePickupSlot(slots[0].id)).toEqual(
            expect.objectContaining({
              location_id: LOCATION_ID,
              capacity: 2,
              reserved_count: 0,
              status: "open",
              ends_at: new Date("2030-01-07T10:30:00.000Z"),
            })
          )
        })

        it("should not duplicate slots when generating the same range twice", async () => {
          await createScheduleFixture(service)

          await service.generateSlots({
            location_id: LOCATION_ID,
            from: MONDAY,
            to: TUESDAY,
          })

          const secondRun = await service.generateSlots({
            location_id: LOCATION_ID,
            from: MONDAY,
            to: TUESDAY,
          })

          expect(secondRun).toHaveLength(0)
          expect(
            await service.listPickupSlots({ location_id: LOCATION_ID })
          ).toHaveLength(4)
        })

        it("should skip slots that start within the lead time", async () => {
          const inAnHour = new Date(Date.now() + 60 * 60 * 1000)
          const dayAfter = new Date(inAnHour.getTime() + 24 * 60 * 60 * 1000)

          await createScheduleFixture(service, {
            day_of_week: inAnHour.getUTCDay(),
            opens_at: "00:00",
            closes_at: "23:30",
            slot_duration_minutes: 30,
            lead_time_minutes: 60 * 24 * 30,
          })

          const slots = await service.generateSlots({
            location_id: LOCATION_ID,
            from: inAnHour,
            to: dayAfter,
          })

          expect(slots).toHaveLength(0)
        })

        it("should not generate slots for inactive schedules", async () => {
          await createScheduleFixture(service, { is_active: false })

          const slots = await service.generateSlots({
            location_id: LOCATION_ID,
            from: MONDAY,
            to: TUESDAY,
          })

          expect(slots).toHaveLength(0)
        })
      })

      describe("listAvailableSlots", () => {
        it("should only return open slots that have remaining capacity", async () => {
          await createScheduleFixture(service, { capacity_per_slot: 1 })

          const [first, second] = await service.generateSlots({
            location_id: LOCATION_ID,
            from: MONDAY,
            to: TUESDAY,
          })

          await service.holdSlot({ slot_id: first.id, cart_id: "cart_1" })
          await service.updatePickupSlots([{ id: second.id, status: "closed" }])

          const available = await service.listAvailableSlots({
            location_id: LOCATION_ID,
            from: MONDAY,
            to: TUESDAY,
          })

          const availableIds = available.map((slot) => slot.id)
          expect(availableIds).not.toContain(first.id)
          expect(availableIds).not.toContain(second.id)
          expect(available).toHaveLength(2)
        })
      })

      describe("holdSlot", () => {
        it("should hold a spot and mark the slot full once its capacity is taken", async () => {
          await createScheduleFixture(service, { capacity_per_slot: 2 })
          const [slot] = await service.generateSlots({
            location_id: LOCATION_ID,
            from: MONDAY,
            to: TUESDAY,
          })

          const reservation = await service.holdSlot({
            slot_id: slot.id,
            cart_id: "cart_1",
            customer_id: "cus_1",
            hold_ttl_seconds: 900,
          })

          expect(reservation).toEqual(
            expect.objectContaining({
              slot_id: slot.id,
              cart_id: "cart_1",
              customer_id: "cus_1",
              status: "held",
            })
          )
          expect(reservation.expires_at).toBeInstanceOf(Date)
          expect(
            await service.retrievePickupReservation(reservation.id)
          ).toEqual(expect.objectContaining({ order_id: null, status: "held" }))

          expect(await service.retrievePickupSlot(slot.id)).toEqual(
            expect.objectContaining({ reserved_count: 1, status: "open" })
          )

          await service.holdSlot({ slot_id: slot.id, cart_id: "cart_2" })

          expect(await service.retrievePickupSlot(slot.id)).toEqual(
            expect.objectContaining({ reserved_count: 2, status: "full" })
          )
        })

        it("should refuse to oversell a slot", async () => {
          await createScheduleFixture(service, { capacity_per_slot: 1 })
          const [slot] = await service.generateSlots({
            location_id: LOCATION_ID,
            from: MONDAY,
            to: TUESDAY,
          })

          await service.holdSlot({ slot_id: slot.id, cart_id: "cart_1" })

          const error = await service
            .holdSlot({ slot_id: slot.id, cart_id: "cart_2" })
            .catch((e) => e)

          expect(error).toBeInstanceOf(MedusaError)
          expect(error.type).toEqual(MedusaError.Types.NOT_ALLOWED)
          expect(await service.retrievePickupSlot(slot.id)).toEqual(
            expect.objectContaining({ reserved_count: 1, status: "full" })
          )
        })

        it("should let exactly one of two concurrent holds take a capacity-1 slot", async () => {
          await createScheduleFixture(service, { capacity_per_slot: 1 })
          const [slot] = await service.generateSlots({
            location_id: LOCATION_ID,
            from: MONDAY,
            to: TUESDAY,
          })

          const results = await Promise.allSettled([
            service.holdSlot({ slot_id: slot.id, cart_id: "cart_1" }),
            service.holdSlot({ slot_id: slot.id, cart_id: "cart_2" }),
          ])

          const fulfilled = results.filter((r) => r.status === "fulfilled")
          const rejected = results.filter((r) => r.status === "rejected")

          expect(fulfilled).toHaveLength(1)
          expect(rejected).toHaveLength(1)
          expect((rejected[0] as PromiseRejectedResult).reason.type).toEqual(
            MedusaError.Types.NOT_ALLOWED
          )

          expect(await service.retrievePickupSlot(slot.id)).toEqual(
            expect.objectContaining({ reserved_count: 1, status: "full" })
          )
          expect(
            await service.listPickupReservations({ slot_id: slot.id })
          ).toHaveLength(1)
        })
      })

      describe("confirmReservation", () => {
        it("should attach the order to the reservation and keep the capacity taken", async () => {
          await createScheduleFixture(service, { capacity_per_slot: 1 })
          const [slot] = await service.generateSlots({
            location_id: LOCATION_ID,
            from: MONDAY,
            to: TUESDAY,
          })

          const held = await service.holdSlot({
            slot_id: slot.id,
            cart_id: "cart_1",
            hold_ttl_seconds: 900,
          })

          const confirmed = await service.confirmReservation({
            reservation_id: held.id,
            order_id: "order_1",
          })

          expect(confirmed).toEqual(
            expect.objectContaining({
              id: held.id,
              status: "confirmed",
              order_id: "order_1",
              expires_at: null,
            })
          )
          expect(await service.retrievePickupSlot(slot.id)).toEqual(
            expect.objectContaining({ reserved_count: 1, status: "full" })
          )
        })
      })

      describe("releaseReservation", () => {
        it("should free the capacity and reopen a full slot", async () => {
          await createScheduleFixture(service, { capacity_per_slot: 1 })
          const [slot] = await service.generateSlots({
            location_id: LOCATION_ID,
            from: MONDAY,
            to: TUESDAY,
          })

          const held = await service.holdSlot({
            slot_id: slot.id,
            cart_id: "cart_1",
          })

          const released = await service.releaseReservation({
            reservation_id: held.id,
          })

          expect(released.status).toEqual("released")
          expect(await service.retrievePickupSlot(slot.id)).toEqual(
            expect.objectContaining({ reserved_count: 0, status: "open" })
          )
        })

        it("should be idempotent", async () => {
          await createScheduleFixture(service, { capacity_per_slot: 2 })
          const [slot] = await service.generateSlots({
            location_id: LOCATION_ID,
            from: MONDAY,
            to: TUESDAY,
          })

          const held = await service.holdSlot({
            slot_id: slot.id,
            cart_id: "cart_1",
          })

          await service.releaseReservation({ reservation_id: held.id })
          await service.releaseReservation({ reservation_id: held.id })

          expect(await service.retrievePickupSlot(slot.id)).toEqual(
            expect.objectContaining({ reserved_count: 0, status: "open" })
          )
        })
      })

      describe("expireHolds", () => {
        it("should release the holds that are past their expiration", async () => {
          await createScheduleFixture(service, { capacity_per_slot: 1 })
          const [slot, otherSlot] = await service.generateSlots({
            location_id: LOCATION_ID,
            from: MONDAY,
            to: TUESDAY,
          })

          const expiring = await service.holdSlot({
            slot_id: slot.id,
            cart_id: "cart_1",
            hold_ttl_seconds: 900,
          })
          const kept = await service.holdSlot({
            slot_id: otherSlot.id,
            cart_id: "cart_2",
          })

          await service.updatePickupReservations([
            { id: expiring.id, expires_at: new Date(Date.now() - 1000) },
          ])

          const released = await service.expireHolds()

          expect(released.map((reservation) => reservation.id)).toEqual([
            expiring.id,
          ])
          expect(await service.retrievePickupSlot(slot.id)).toEqual(
            expect.objectContaining({ reserved_count: 0, status: "open" })
          )
          expect(await service.retrievePickupReservation(kept.id)).toEqual(
            expect.objectContaining({ status: "held" })
          )
        })
      })
    })
  },
})
