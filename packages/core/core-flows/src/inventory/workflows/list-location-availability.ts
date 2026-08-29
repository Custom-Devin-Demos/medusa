import {
  WorkflowData,
  WorkflowResponse,
  createWorkflow,
} from "@medusajs/framework/workflows-sdk"
import {
  GetLocationAvailabilityStepInput,
  GetLocationAvailabilityStepOutput,
  getLocationAvailabilityStep,
} from "../steps"

/**
 * The details of the variants and locations to compute the availability for.
 */
export type ListLocationAvailabilityWorkflowInput =
  GetLocationAvailabilityStepInput

/**
 * The computed availability of the variants, per stock location.
 */
export type ListLocationAvailabilityWorkflowOutput =
  GetLocationAvailabilityStepOutput

export const listLocationAvailabilityWorkflowId = "list-location-availability"
/**
 * This workflow retrieves the inventory availability of variants in one or more
 * stock locations. The availability of a variant in a location is derived from
 * the location's inventory levels only, which makes it suitable for pickup
 * locations, where a cart can only be fulfilled from a single location.
 *
 * @example
 * const { result } = await listLocationAvailabilityWorkflow(container)
 *   .run({
 *     input: {
 *       variant_ids: ["variant_123"],
 *       location_ids: ["sloc_123"],
 *     }
 *   })
 *
 * @summary
 *
 * Retrieve the availability of variants per stock location.
 */
export const listLocationAvailabilityWorkflow = createWorkflow(
  listLocationAvailabilityWorkflowId,
  (
    input: WorkflowData<ListLocationAvailabilityWorkflowInput>
  ): WorkflowResponse<ListLocationAvailabilityWorkflowOutput> => {
    return new WorkflowResponse(getLocationAvailabilityStep(input))
  }
)
