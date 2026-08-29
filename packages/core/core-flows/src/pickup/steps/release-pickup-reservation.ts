import {
  IPickupModuleService,
  ReleasePickupReservationDTO,
} from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

/**
 * The reservation to release.
 */
export type ReleasePickupReservationStepInput = ReleasePickupReservationDTO

export const releasePickupReservationStepId = "release-pickup-reservation"
/**
 * This step releases a pickup reservation, freeing up the capacity it took in its
 * slot.
 *
 * A released reservation is terminal: the capacity it freed can be taken by
 * another checkout right away, so releasing it is not compensated. Hold a new
 * reservation instead of relying on a rollback.
 *
 * @example
 * const data = releasePickupReservationStep({
 *   reservation_id: "pures_123"
 * })
 */
export const releasePickupReservationStep = createStep(
  releasePickupReservationStepId,
  async (data: ReleasePickupReservationStepInput, { container }) => {
    const service = container.resolve<IPickupModuleService>(Modules.PICKUP)

    const released = await service.releaseReservation(data)

    return new StepResponse(released)
  }
)
