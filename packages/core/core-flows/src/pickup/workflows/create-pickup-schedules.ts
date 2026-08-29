import {
  CreatePickupScheduleDTO,
  PickupScheduleDTO,
} from "@medusajs/framework/types"
import {
  WorkflowData,
  WorkflowResponse,
  createWorkflow,
} from "@medusajs/framework/workflows-sdk"
import { createPickupSchedulesStep } from "../steps"

/**
 * The pickup schedules to create.
 */
export type CreatePickupSchedulesWorkflowInput = CreatePickupScheduleDTO[]

/**
 * The created pickup schedules.
 */
export type CreatePickupSchedulesWorkflowOutput = PickupScheduleDTO[]

export const createPickupSchedulesWorkflowId = "create-pickup-schedules"
/**
 * This workflow creates the recurring pickup schedules of a location.
 *
 * @example
 * const { result } = await createPickupSchedulesWorkflow(container)
 * .run({
 *   input: [{
 *     location_id: "sloc_123",
 *     day_of_week: 1,
 *     opens_at: "10:00",
 *     closes_at: "20:00"
 *   }]
 * })
 *
 * @summary
 *
 * Create pickup schedules.
 */
export const createPickupSchedulesWorkflow = createWorkflow(
  createPickupSchedulesWorkflowId,
  (
    input: WorkflowData<CreatePickupSchedulesWorkflowInput>
  ): WorkflowResponse<CreatePickupSchedulesWorkflowOutput> => {
    return new WorkflowResponse(createPickupSchedulesStep(input))
  }
)
