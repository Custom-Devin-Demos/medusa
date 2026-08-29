import { model } from "@medusajs/framework/utils"
import LoyaltyTransaction from "./loyalty-transaction"

const LoyaltyAccount = model
  .define("LoyaltyAccount", {
    id: model.id({ prefix: "loyacc" }).primaryKey(),
    /**
     * The ID of the customer that owns the loyalty account.
     */
    customer_id: model.text().searchable(),
    /**
     * The amount of points currently available for redemption.
     */
    balance: model.bigNumber().default(0),
    /**
     * The total amount of points ever earned on the account.
     */
    lifetime_earned: model.bigNumber().default(0),
    metadata: model.json().nullable(),
    transactions: model.hasMany(() => LoyaltyTransaction, {
      mappedBy: "account",
    }),
  })
  .cascades({
    delete: ["transactions"],
  })
  .indexes([
    {
      on: ["customer_id"],
      unique: true,
    },
  ])

export default LoyaltyAccount
