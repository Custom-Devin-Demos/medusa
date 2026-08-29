import { MedusaContainer } from "@medusajs/framework"
import { createContainer } from "@medusajs/framework/awilix"
import { createWorkflow, WorkflowResponse } from "@medusajs/workflows-sdk"
import { validateCartPickupLocationStep } from "../validate-cart-pickup-location"

const cart = { id: "cart_1", sales_channel_id: "sc_1" }
const location = {
  id: "sloc_1",
  metadata: { pickup_enabled: true },
  sales_channels: [{ id: "sc_1" }],
}

const runStep = async (input: any) => {
  const workflow = createWorkflow(
    `validate-cart-pickup-location-test-${Math.random().toString(36).slice(2)}`,
    () => {
      return new WorkflowResponse(validateCartPickupLocationStep(input))
    }
  )

  const { errors } = await workflow(
    createContainer() as unknown as MedusaContainer
  ).run({ input: {}, throwOnError: false })

  return errors.map((error) => error.error?.message)
}

describe("validateCartPickupLocationStep", () => {
  it("should pass for a pickup location of the cart's sales channel", async () => {
    await expect(runStep({ cart, location })).resolves.toEqual([])
  })

  it("should throw when the location isn't enabled for pickup", async () => {
    await expect(
      runStep({ cart, location: { ...location, metadata: {} } })
    ).resolves.toEqual(["Stock location sloc_1 is not enabled for pickup."])
  })

  it("should throw when the cart has no sales channel", async () => {
    await expect(
      runStep({ cart: { id: "cart_1" }, location })
    ).resolves.toEqual([
      "Cart cart_1 does not have a sales channel, so its pickup location cannot be set.",
    ])
  })

  it("should throw when the location isn't in the cart's sales channel", async () => {
    await expect(
      runStep({
        cart,
        location: { ...location, sales_channels: [{ id: "sc_2" }] },
      })
    ).resolves.toEqual([
      "Stock location sloc_1 is not associated with sales channel sc_1.",
    ])
  })
})
