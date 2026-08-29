export interface AdminCreateLoyaltyAdjustment {
  /**
   * The ID of the customer whose account is adjusted.
   */
  customer_id: string
  /**
   * The points to add to the balance. Negative values remove points.
   */
  points: number
  metadata?: Record<string, unknown> | null
}

export interface AdminUpdateLoyaltyPolicy {
  /**
   * The points earned per unit of currency spent.
   */
  points_per_currency_unit?: number
  /**
   * The currency value of a single point when redeemed.
   */
  currency_value_per_point?: number
  /**
   * The smallest amount of points that can be redeemed at once.
   */
  min_redemption_points?: number
  /**
   * The fraction of a cart's total that can be paid with points.
   */
  max_redemption_ratio?: number
  is_active?: boolean
}
