import {
  PickupScheduleDTO,
  UpdatePickupScheduleDTO,
} from "@medusajs/framework/types"
import {
  WorkflowData,
  WorkflowResponse,
  createWorkflow,
} from "@medusajs/framework/workflows-sdk"
import { updatePickupSchedulesStep } from "../steps"

/**
 * The pickup schedules to update.
 */
export type UpdatePickupSchedulesWorkflowInput = UpdatePickupScheduleDTO[]

/**
 * The updated pickup schedules.
 */
export type UpdatePickupSchedulesWorkflowOutput = PickupScheduleDTO[]

export const updatePickupSchedulesWorkflowId = "update-pickup-schedules"
/**
 * This workflow updates pickup schedules. Slots that were already generated from
 * them are left untouched.
 *
 * @example
 * const { result } = await updatePickupSchedulesWorkflow(container)
 * .run({
 *   input: [{ id: "pusch_123", capacity_per_slot: 4 }]
 * })
 *
 * @summary
 *
 * Update pickup schedules.
 */
export const updatePickupSchedulesWorkflow = createWorkflow(
  updatePickupSchedulesWorkflowId,
  (
    input: WorkflowData<UpdatePickupSchedulesWorkflowInput>
  ): WorkflowResponse<UpdatePickupSchedulesWorkflowOutput> => {
    return new WorkflowResponse(updatePickupSchedulesStep(input))
  }
)
