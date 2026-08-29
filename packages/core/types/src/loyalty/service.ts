import { FindConfig } from "../common"
import { IModuleService } from "../modules-sdk"
import { Context } from "../shared-context"
import {
  FilterableLoyaltyAccountProps,
  FilterableLoyaltyPolicyProps,
  FilterableLoyaltyTransactionProps,
  LoyaltyAccountDTO,
  LoyaltyPolicyDTO,
  LoyaltyTransactionDTO,
} from "./common"
import {
  AdjustLoyaltyPointsDTO,
  BindLoyaltyRedemptionToOrderDTO,
  CreateLoyaltyPolicyDTO,
  EarnLoyaltyPointsDTO,
  LoyaltyRedemptionResultDTO,
  RedeemLoyaltyPointsDTO,
  RevertLoyaltyAdjustmentDTO,
  RevertLoyaltyEarningDTO,
  RevertLoyaltyRedemptionDTO,
  UpdateLoyaltyPolicyDTO,
  UpdateLoyaltyTransactionDTO,
} from "./mutations"

/**
 * The main service interface for the Loyalty Module.
 *
 * @privateRemarks
 * Method signatures match what MedusaService generates.
 */
export interface ILoyaltyModuleService extends IModuleService {
  /**
   * This method retrieves a loyalty account by its ID.
   */
  retrieveLoyaltyAccount(
    id: string,
    config?: FindConfig<LoyaltyAccountDTO>,
    sharedContext?: Context
  ): Promise<LoyaltyAccountDTO>

  /**
   * This method retrieves a list of loyalty accounts based on optional filters.
   */
  listLoyaltyAccounts(
    filters?: FilterableLoyaltyAccountProps,
    config?: FindConfig<LoyaltyAccountDTO>,
    sharedContext?: Context
  ): Promise<LoyaltyAccountDTO[]>

  /**
   * This method retrieves a paginated list of loyalty accounts along with their total count.
   */
  listAndCountLoyaltyAccounts(
    filters?: FilterableLoyaltyAccountProps,
    config?: FindConfig<LoyaltyAccountDTO>,
    sharedContext?: Context
  ): Promise<[LoyaltyAccountDTO[], number]>

  /**
   * This method retrieves a loyalty transaction by its ID.
   */
  retrieveLoyaltyTransaction(
    id: string,
    config?: FindConfig<LoyaltyTransactionDTO>,
    sharedContext?: Context
  ): Promise<LoyaltyTransactionDTO>

  /**
   * This method retrieves a list of loyalty transactions based on optional filters.
   */
  listLoyaltyTransactions(
    filters?: FilterableLoyaltyTransactionProps,
    config?: FindConfig<LoyaltyTransactionDTO>,
    sharedContext?: Context
  ): Promise<LoyaltyTransactionDTO[]>

  /**
   * This method retrieves a paginated list of loyalty transactions along with their total count.
   */
  listAndCountLoyaltyTransactions(
    filters?: FilterableLoyaltyTransactionProps,
    config?: FindConfig<LoyaltyTransactionDTO>,
    sharedContext?: Context
  ): Promise<[LoyaltyTransactionDTO[], number]>

  /**
   * This method updates existing loyalty transactions.
   */
  updateLoyaltyTransactions(
    data: UpdateLoyaltyTransactionDTO[],
    sharedContext?: Context
  ): Promise<LoyaltyTransactionDTO[]>

  /**
   * This method updates an existing loyalty transaction.
   */
  updateLoyaltyTransactions(
    data: UpdateLoyaltyTransactionDTO,
    sharedContext?: Context
  ): Promise<LoyaltyTransactionDTO>

  /**
   * This method retrieves a loyalty policy by its ID.
   */
  retrieveLoyaltyPolicy(
    id: string,
    config?: FindConfig<LoyaltyPolicyDTO>,
    sharedContext?: Context
  ): Promise<LoyaltyPolicyDTO>

  /**
   * This method retrieves a list of loyalty policies based on optional filters.
   */
  listLoyaltyPolicies(
    filters?: FilterableLoyaltyPolicyProps,
    config?: FindConfig<LoyaltyPolicyDTO>,
    sharedContext?: Context
  ): Promise<LoyaltyPolicyDTO[]>

  /**
   * This method creates loyalty policies.
   */
  createLoyaltyPolicies(
    data: CreateLoyaltyPolicyDTO[],
    sharedContext?: Context
  ): Promise<LoyaltyPolicyDTO[]>

  /**
   * This method creates a loyalty policy.
   */
  createLoyaltyPolicies(
    data: CreateLoyaltyPolicyDTO,
    sharedContext?: Context
  ): Promise<LoyaltyPolicyDTO>

  /**
   * This method updates existing loyalty policies.
   */
  updateLoyaltyPolicies(
    data: UpdateLoyaltyPolicyDTO[],
    sharedContext?: Context
  ): Promise<LoyaltyPolicyDTO[]>

  /**
   * This method updates an existing loyalty policy.
   */
  updateLoyaltyPolicies(
    data: UpdateLoyaltyPolicyDTO,
    sharedContext?: Context
  ): Promise<LoyaltyPolicyDTO>

  /**
   * This method retrieves the customer's loyalty account, creating it if it doesn't exist yet.
   *
   * @example
   * const account = await loyaltyModuleService.getOrCreateAccount("cus_123")
   */
  getOrCreateAccount(
    customerId: string,
    sharedContext?: Context
  ): Promise<LoyaltyAccountDTO>

  /**
   * This method retrieves the active loyalty policy.
   */
  retrieveActivePolicy(sharedContext?: Context): Promise<LoyaltyPolicyDTO>

  /**
   * This method credits the points earned on an order to the customer's account. The
   * operation is idempotent on the `idempotency_key`, which defaults to the order's ID,
   * so retries never credit the points twice.
   *
   * @example
   * const transaction = await loyaltyModuleService.earnPoints({
   *   customer_id: "cus_123",
   *   order_id: "order_123",
   *   amount: 100,
   *   currency_code: "usd",
   * })
   */
  earnPoints(
    data: EarnLoyaltyPointsDTO,
    sharedContext?: Context
  ): Promise<LoyaltyTransactionDTO>

  /**
   * This method redeems points from the customer's account for a cart and returns the
   * currency amount the cart should be credited with.
   *
   * @example
   * const redemption = await loyaltyModuleService.redeemPoints({
   *   customer_id: "cus_123",
   *   cart_id: "cart_123",
   *   points: 500,
   *   currency_code: "usd",
   *   max_amount: 50,
   * })
   */
  redeemPoints(
    data: RedeemLoyaltyPointsDTO,
    sharedContext?: Context
  ): Promise<LoyaltyRedemptionResultDTO>

  /**
   * This method attaches the cart's redemptions to the order created from that cart.
   */
  bindRedemptionToOrder(
    data: BindLoyaltyRedemptionToOrderDTO,
    sharedContext?: Context
  ): Promise<LoyaltyTransactionDTO[]>

  /**
   * This method reverts a redemption, restoring the redeemed points to the account.
   */
  revertRedemption(
    data: RevertLoyaltyRedemptionDTO,
    sharedContext?: Context
  ): Promise<LoyaltyTransactionDTO>

  /**
   * This method reverts an earning, removing the earned points from the account and
   * deleting the `earn` transaction so the same order can be earned on again.
   */
  revertEarning(
    data: RevertLoyaltyEarningDTO,
    sharedContext?: Context
  ): Promise<void>

  /**
   * This method manually adjusts the points of a customer's account.
   */
  adjustPoints(
    data: AdjustLoyaltyPointsDTO,
    sharedContext?: Context
  ): Promise<LoyaltyTransactionDTO>

  /**
   * This method reverts a manual adjustment, restoring the balance it changed and
   * deleting the `adjust` transaction.
   */
  revertAdjustment(
    data: RevertLoyaltyAdjustmentDTO,
    sharedContext?: Context
  ): Promise<void>
}
