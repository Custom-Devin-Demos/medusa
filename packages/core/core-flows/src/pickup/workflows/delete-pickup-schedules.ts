import {
  WorkflowData,
  WorkflowResponse,
  createWorkflow,
} from "@medusajs/framework/workflows-sdk"
import { deletePickupSchedulesStep } from "../steps"

/**
 * The IDs of the pickup schedules to delete.
 */
export type DeletePickupSchedulesWorkflowInput = string[]

export const deletePickupSchedulesWorkflowId = "delete-pickup-schedules"
/**
 * This workflow soft deletes pickup schedules, stopping the generation of new
 * slots from them.
 *
 * @example
 * await deletePickupSchedulesWorkflow(container)
 * .run({
 *   input: ["pusch_123"]
 * })
 *
 * @summary
 *
 * Delete pickup schedules.
 */
export const deletePickupSchedulesWorkflow = createWorkflow(
  deletePickupSchedulesWorkflowId,
  (input: WorkflowData<DeletePickupSchedulesWorkflowInput>) => {
    deletePickupSchedulesStep(input)

    return new WorkflowResponse(void 0)
  }
)
