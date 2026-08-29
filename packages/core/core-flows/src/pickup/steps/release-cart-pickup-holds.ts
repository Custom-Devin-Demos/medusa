import { IPickupModuleService } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

export interface ReleaseCartPickupHoldsStepInput {
  /**
   * The ID of the cart whose held reservations are released.
   */
  cart_id: string

  /**
   * The IDs of the reservations to keep, such as a hold that was just placed.
   */
  keep_reservation_ids?: string[]
}

export const releaseCartPickupHoldsStepId = "release-cart-pickup-holds"
/**
 * This step releases the held pickup reservations of a cart. It is used to make a
 * cart hold at most one pickup slot at a time.
 *
 * A released reservation is terminal, so releasing it is not compensated.
 *
 * @example
 * const data = releaseCartPickupHoldsStep({
 *   cart_id: "cart_123",
 *   keep_reservation_ids: ["pures_123"]
 * })
 */
export const releaseCartPickupHoldsStep = createStep(
  releaseCartPickupHoldsStepId,
  async (data: ReleaseCartPickupHoldsStepInput, { container }) => {
    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    const keep = new Set(data.keep_reservation_ids ?? [])
    const reservations = await service.listPickupReservations(
      { cart_id: data.cart_id, status: "held" },
      { select: ["id"] }
    )

    const released: string[] = []

    for (const reservation of reservations) {
      if (keep.has(reservation.id)) {
        continue
      }

      await service.releaseReservation({ reservation_id: reservation.id })
      released.push(reservation.id)
    }

    return new StepResponse(released)
  }
)
