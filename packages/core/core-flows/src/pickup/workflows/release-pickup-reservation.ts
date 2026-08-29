import {
  PickupReservationDTO,
  ReleasePickupReservationDTO,
} from "@medusajs/framework/types"
import {
  WorkflowData,
  WorkflowResponse,
  createWorkflow,
} from "@medusajs/framework/workflows-sdk"
import { releasePickupReservationStep } from "../steps"

/**
 * The reservation to release.
 */
export type ReleasePickupReservationWorkflowInput = ReleasePickupReservationDTO

/**
 * The released reservation.
 */
export type ReleasePickupReservationWorkflowOutput = PickupReservationDTO

export const releasePickupReservationWorkflowId = "release-pickup-reservation"
/**
 * This workflow releases a pickup reservation, freeing the capacity it took in its
 * slot and reopening the slot if it was full.
 *
 * @example
 * const { result } = await releasePickupReservationWorkflow(container)
 * .run({
 *   input: {
 *     reservation_id: "pures_123"
 *   }
 * })
 *
 * @summary
 *
 * Release a pickup reservation.
 */
export const releasePickupReservationWorkflow = createWorkflow(
  releasePickupReservationWorkflowId,
  (
    input: WorkflowData<ReleasePickupReservationWorkflowInput>
  ): WorkflowResponse<ReleasePickupReservationWorkflowOutput> => {
    const reservation = releasePickupReservationStep(input)

    return new WorkflowResponse(reservation)
  }
)
