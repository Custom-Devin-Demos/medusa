import {
  GeneratePickupSlotsDTO,
  PickupSlotDTO,
} from "@medusajs/framework/types"
import {
  WorkflowData,
  WorkflowResponse,
  createWorkflow,
} from "@medusajs/framework/workflows-sdk"
import { generatePickupSlotsStep } from "../steps"

/**
 * The location and date range to generate pickup slots for.
 */
export type GeneratePickupSlotsWorkflowInput = GeneratePickupSlotsDTO

/**
 * The slots that were created by the workflow. Slots that already existed for the
 * location and date range are not returned.
 */
export type GeneratePickupSlotsWorkflowOutput = PickupSlotDTO[]

export const generatePickupSlotsWorkflowId = "generate-pickup-slots"
/**
 * This workflow materializes the pickup slots of a location for a date range from
 * its active pickup schedules. Running it repeatedly for the same range does not
 * create duplicate slots.
 *
 * @example
 * const { result } = await generatePickupSlotsWorkflow(container)
 * .run({
 *   input: {
 *     location_id: "sloc_123",
 *     from: "2026-01-01T00:00:00.000Z",
 *     to: "2026-01-07T00:00:00.000Z"
 *   }
 * })
 *
 * @summary
 *
 * Generate the pickup slots of a location for a date range.
 */
export const generatePickupSlotsWorkflow = createWorkflow(
  generatePickupSlotsWorkflowId,
  (
    input: WorkflowData<GeneratePickupSlotsWorkflowInput>
  ): WorkflowResponse<GeneratePickupSlotsWorkflowOutput> => {
    const slots = generatePickupSlotsStep(input)

    return new WorkflowResponse(slots)
  }
)
