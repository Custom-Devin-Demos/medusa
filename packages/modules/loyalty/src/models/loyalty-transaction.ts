import { model } from "@medusajs/framework/utils"
import LoyaltyAccount from "./loyalty-account"

const LoyaltyTransaction = model
  .define("LoyaltyTransaction", {
    id: model.id({ prefix: "loytrx" }).primaryKey(),
    account: model.belongsTo(() => LoyaltyAccount, {
      mappedBy: "transactions",
    }),
    /**
     * The kind of ledger entry. Points are positive for `earn` and `revert`,
     * negative for `redeem`, and signed by intent for `adjust`.
     */
    type: model.enum(["earn", "redeem", "revert", "adjust"]),
    /**
     * The amount of points moved by the transaction, signed by its type.
     */
    points: model.bigNumber(),
    /**
     * The currency value the redeemed points were worth.
     */
    amount: model.bigNumber().nullable(),
    currency_code: model.text().nullable(),
    /**
     * The ID of the order the transaction was created for.
     */
    order_id: model.text().nullable(),
    /**
     * The ID of the cart a redemption was applied to.
     */
    cart_id: model.text().nullable(),
    /**
     * A caller-provided key making the transaction's creation idempotent.
     */
    idempotency_key: model.text().nullable(),
    metadata: model.json().nullable(),
  })
  .indexes([
    {
      on: ["idempotency_key"],
      unique: true,
      where: "idempotency_key IS NOT NULL AND deleted_at IS NULL",
    },
    {
      on: ["order_id"],
      where: "deleted_at IS NULL",
    },
    {
      on: ["cart_id"],
      where: "deleted_at IS NULL",
    },
  ])

export default LoyaltyTransaction
