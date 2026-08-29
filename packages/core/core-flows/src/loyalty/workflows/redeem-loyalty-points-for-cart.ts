import {
  RedeemLoyaltyPointsForCartWorkflowInput,
  RedeemLoyaltyPointsForCartWorkflowOutput,
} from "@medusajs/framework/types"
import {
  WorkflowData,
  WorkflowResponse,
  createWorkflow,
  transform,
} from "@medusajs/framework/workflows-sdk"
import { createCartCreditLinesWorkflow } from "../../cart/workflows/create-cart-credit-lines"
import { redeemLoyaltyPointsStep } from "../steps/redeem-loyalty-points"

export const redeemLoyaltyPointsForCartWorkflowId =
  "redeem-loyalty-points-for-cart"
/**
 * This workflow redeems a customer's loyalty points onto a cart. The points are
 * deducted from the customer's account and the resulting currency amount is
 * credited to the cart through a credit line referencing the loyalty
 * transaction, which reduces the cart's amount due.
 *
 * If any step fails, the credit line is deleted and the points are restored.
 *
 * @example
 * const { result } = await redeemLoyaltyPointsForCartWorkflow(container)
 * .run({
 *   input: {
 *     customer_id: "cus_123",
 *     cart_id: "cart_123",
 *     points: 500,
 *     currency_code: "usd",
 *     max_amount: 100,
 *   }
 * })
 */
export const redeemLoyaltyPointsForCartWorkflow = createWorkflow(
  redeemLoyaltyPointsForCartWorkflowId,
  (
    input: WorkflowData<RedeemLoyaltyPointsForCartWorkflowInput>
  ): WorkflowResponse<RedeemLoyaltyPointsForCartWorkflowOutput> => {
    const redemption = redeemLoyaltyPointsStep(input)

    const creditLineInput = transform(
      { input, redemption },
      ({ input, redemption }) => [
        {
          cart_id: input.cart_id,
          amount: redemption.amount,
          reference: "loyalty",
          reference_id: redemption.transaction_id,
          metadata: {
            points: redemption.points,
          },
        },
      ]
    )

    const creditLines = createCartCreditLinesWorkflow.runAsStep({
      input: creditLineInput,
    })

    return new WorkflowResponse(
      transform({ redemption, creditLines }, ({ redemption, creditLines }) => ({
        redemption,
        credit_line: creditLines[0],
      }))
    )
  }
)
