import { model } from "@medusajs/framework/utils"

const LoyaltyPolicy = model.define("LoyaltyPolicy", {
  id: model.id({ prefix: "loypol" }).primaryKey(),
  /**
   * The amount of points earned per unit of currency spent.
   */
  points_per_currency_unit: model.bigNumber().default(1),
  /**
   * The currency value of a single point when redeemed.
   */
  currency_value_per_point: model.bigNumber().default(0.01),
  /**
   * The smallest amount of points that can be redeemed at once.
   */
  min_redemption_points: model.bigNumber().default(100),
  /**
   * The fraction of a cart's total that can be paid with points.
   *
   * @example
   * 0.5
   */
  max_redemption_ratio: model.bigNumber().default(1),
  is_active: model.boolean().default(true),
})

export default LoyaltyPolicy
