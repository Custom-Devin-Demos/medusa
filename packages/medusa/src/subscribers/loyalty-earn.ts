import { earnLoyaltyPointsWorkflow } from "@medusajs/core-flows"
import {
  ContainerRegistrationKeys,
  MathBN,
  Modules,
  OrderWorkflowEvents,
} from "@medusajs/framework/utils"
import { SubscriberArgs, SubscriberConfig } from "../types/subscribers"

export default async function loyaltyEarnHandler({
  event,
  container,
}: SubscriberArgs<{ id: string }>) {
  const loyaltyModule = container.resolve(Modules.LOYALTY, {
    allowUnregistered: true,
  })

  if (!loyaltyModule) {
    return
  }

  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const {
    data: [order],
  } = await query.graph({
    entity: "order",
    fields: [
      "id",
      "customer_id",
      "currency_code",
      "total",
      "credit_lines.amount",
      "credit_lines.reference",
    ],
    filters: {
      id: event.data.id,
    },
  })

  if (!order?.customer_id) {
    return
  }

  /**
   * The order's total already excludes every credit line, so the credit lines
   * that aren't paid with points are added back to the earning base.
   */
  const earningBase = (order.credit_lines ?? [])
    .filter((creditLine) => creditLine.reference !== "loyalty")
    .reduce(
      (total, creditLine) => MathBN.add(total, creditLine.amount),
      MathBN.convert(order.total)
    )

  if (MathBN.lte(earningBase, 0)) {
    return
  }

  await earnLoyaltyPointsWorkflow(container).run({
    input: {
      customer_id: order.customer_id,
      order_id: order.id,
      amount: MathBN.convert(earningBase).toNumber(),
      currency_code: order.currency_code,
      idempotency_key: order.id,
    },
  })
}

export const config: SubscriberConfig = {
  event: OrderWorkflowEvents.PLACED,
  context: {
    subscriberId: "loyalty-earn",
  },
}
