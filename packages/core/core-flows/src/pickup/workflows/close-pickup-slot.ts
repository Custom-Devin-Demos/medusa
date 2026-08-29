import { PickupSlotDTO } from "@medusajs/framework/types"
import {
  WorkflowData,
  WorkflowResponse,
  createWorkflow,
} from "@medusajs/framework/workflows-sdk"
import { ClosePickupSlotStepInput, closePickupSlotStep } from "../steps"

/**
 * The pickup slot to close.
 */
export type ClosePickupSlotWorkflowInput = ClosePickupSlotStepInput

/**
 * The closed pickup slot.
 */
export type ClosePickupSlotWorkflowOutput = PickupSlotDTO

export const closePickupSlotWorkflowId = "close-pickup-slot"
/**
 * This workflow closes a pickup slot so that no new reservation can be held on it.
 *
 * @example
 * const { result } = await closePickupSlotWorkflow(container)
 * .run({
 *   input: { slot_id: "puslot_123" }
 * })
 *
 * @summary
 *
 * Close a pickup slot.
 */
export const closePickupSlotWorkflow = createWorkflow(
  closePickupSlotWorkflowId,
  (
    input: WorkflowData<ClosePickupSlotWorkflowInput>
  ): WorkflowResponse<ClosePickupSlotWorkflowOutput> => {
    return new WorkflowResponse(closePickupSlotStep(input))
  }
)
