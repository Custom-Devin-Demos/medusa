import {
  AdjustLoyaltyPointsDTO,
  BindLoyaltyRedemptionToOrderDTO,
  Context,
  DAL,
  EarnLoyaltyPointsDTO,
  ILoyaltyModuleService,
  LoyaltyRedemptionResultDTO,
  LoyaltyTypes,
  ModulesSdkTypes,
  RedeemLoyaltyPointsDTO,
  RevertLoyaltyAdjustmentDTO,
  RevertLoyaltyEarningDTO,
  RevertLoyaltyRedemptionDTO,
} from "@medusajs/framework/types"
import {
  EmitEvents,
  InjectManager,
  InjectTransactionManager,
  MathBN,
  MedusaContext,
  MedusaError,
  MedusaService,
} from "@medusajs/framework/utils"
import LoyaltyAccount from "@models/loyalty-account"
import LoyaltyPolicy from "@models/loyalty-policy"
import LoyaltyTransaction from "@models/loyalty-transaction"

type InjectedDependencies = {
  baseRepository: DAL.RepositoryService
  loyaltyAccountService: ModulesSdkTypes.IMedusaInternalService<
    typeof LoyaltyAccount
  >
  loyaltyTransactionService: ModulesSdkTypes.IMedusaInternalService<
    typeof LoyaltyTransaction
  >
  loyaltyPolicyService: ModulesSdkTypes.IMedusaInternalService<
    typeof LoyaltyPolicy
  >
}

export default class LoyaltyModuleService
  extends MedusaService<{
    LoyaltyAccount: {
      dto: LoyaltyTypes.LoyaltyAccountDTO
    }
    LoyaltyTransaction: {
      dto: LoyaltyTypes.LoyaltyTransactionDTO
    }
    LoyaltyPolicy: {
      dto: LoyaltyTypes.LoyaltyPolicyDTO
    }
  }>({
    LoyaltyAccount,
    LoyaltyTransaction,
    LoyaltyPolicy,
  })
  implements ILoyaltyModuleService
{
  protected baseRepository_: DAL.RepositoryService
  protected accountService_: ModulesSdkTypes.IMedusaInternalService<
    typeof LoyaltyAccount
  >
  protected transactionService_: ModulesSdkTypes.IMedusaInternalService<
    typeof LoyaltyTransaction
  >
  protected policyService_: ModulesSdkTypes.IMedusaInternalService<
    typeof LoyaltyPolicy
  >

  constructor({
    baseRepository,
    loyaltyAccountService,
    loyaltyTransactionService,
    loyaltyPolicyService,
  }: InjectedDependencies) {
    super(...arguments)
    this.baseRepository_ = baseRepository
    this.accountService_ = loyaltyAccountService
    this.transactionService_ = loyaltyTransactionService
    this.policyService_ = loyaltyPolicyService
  }

  @InjectManager()
  async retrieveActivePolicy(
    @MedusaContext() sharedContext: Context = {}
  ): Promise<LoyaltyTypes.LoyaltyPolicyDTO> {
    return await this.retrieveActivePolicy_(sharedContext)
  }

  protected async retrieveActivePolicy_(
    sharedContext: Context = {}
  ): Promise<LoyaltyTypes.LoyaltyPolicyDTO> {
    const [policy] = await this.policyService_.list(
      { is_active: true },
      { take: 1, order: { created_at: "ASC" } },
      sharedContext
    )

    if (!policy) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        "No active loyalty policy was found"
      )
    }

    return await this.baseRepository_.serialize<LoyaltyTypes.LoyaltyPolicyDTO>(
      policy
    )
  }

  @InjectManager()
  @EmitEvents()
  async getOrCreateAccount(
    customerId: string,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<LoyaltyTypes.LoyaltyAccountDTO> {
    const account = await this.getOrCreateAccount_(customerId, sharedContext)

    return await this.baseRepository_.serialize<LoyaltyTypes.LoyaltyAccountDTO>(
      account
    )
  }

  @InjectTransactionManager()
  protected async getOrCreateAccount_(
    customerId: string,
    @MedusaContext() sharedContext: Context = {}
  ) {
    if (!customerId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "A customer ID is required to resolve a loyalty account"
      )
    }

    const [existing] = await this.accountService_.list(
      { customer_id: customerId },
      { take: 1 },
      sharedContext
    )

    if (existing) {
      return existing
    }

    return await this.accountService_.create(
      { customer_id: customerId },
      sharedContext
    )
  }

  @InjectManager()
  @EmitEvents()
  async earnPoints(
    data: EarnLoyaltyPointsDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<LoyaltyTypes.LoyaltyTransactionDTO> {
    const transaction = await this.earnPoints_(data, sharedContext)

    return await this.baseRepository_.serialize<LoyaltyTypes.LoyaltyTransactionDTO>(
      transaction
    )
  }

  @InjectTransactionManager()
  protected async earnPoints_(
    data: EarnLoyaltyPointsDTO,
    @MedusaContext() sharedContext: Context = {}
  ) {
    const idempotencyKey = data.idempotency_key ?? data.order_id

    if (!idempotencyKey) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "An order ID or an idempotency key is required to earn loyalty points"
      )
    }

    const [existing] = await this.transactionService_.list(
      { idempotency_key: idempotencyKey },
      { take: 1 },
      sharedContext
    )

    if (existing) {
      return existing
    }

    if (MathBN.lt(data.amount, 0)) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Cannot earn loyalty points on a negative amount"
      )
    }

    const policy = await this.retrieveActivePolicy_(sharedContext)
    const account = await this.getOrCreateAccount_(
      data.customer_id,
      sharedContext
    )

    const points = Math.floor(
      MathBN.convert(
        MathBN.mult(data.amount, policy.points_per_currency_unit)
      ).toNumber()
    )

    const transaction = await this.transactionService_.create(
      {
        account_id: account.id,
        type: "earn",
        points,
        currency_code: data.currency_code,
        order_id: data.order_id,
        idempotency_key: idempotencyKey,
        metadata: data.metadata,
      },
      sharedContext
    )

    await this.accountService_.update(
      {
        id: account.id,
        balance: MathBN.add(account.balance, points),
        lifetime_earned: MathBN.add(account.lifetime_earned, points),
      },
      sharedContext
    )

    return transaction
  }

  @InjectManager()
  @EmitEvents()
  async revertEarning(
    data: RevertLoyaltyEarningDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<void> {
    await this.revertEarning_(data, sharedContext)
  }

  @InjectTransactionManager()
  protected async revertEarning_(
    data: RevertLoyaltyEarningDTO,
    @MedusaContext() sharedContext: Context = {}
  ) {
    const [earning] = await this.transactionService_.list(
      { id: data.transaction_id, type: "earn" },
      { take: 1 },
      sharedContext
    )

    if (!earning) {
      return
    }

    const account = await this.accountService_.retrieve(
      earning.account_id,
      {},
      sharedContext
    )

    await this.accountService_.update(
      {
        id: account.id,
        balance: MathBN.sub(account.balance, earning.points),
        lifetime_earned: MathBN.sub(account.lifetime_earned, earning.points),
      },
      sharedContext
    )

    await this.transactionService_.delete([earning.id], sharedContext)
  }

  @InjectManager()
  @EmitEvents()
  async redeemPoints(
    data: RedeemLoyaltyPointsDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<LoyaltyRedemptionResultDTO> {
    return await this.redeemPoints_(data, sharedContext)
  }

  @InjectTransactionManager()
  protected async redeemPoints_(
    data: RedeemLoyaltyPointsDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<LoyaltyRedemptionResultDTO> {
    const policy = await this.retrieveActivePolicy_(sharedContext)
    const account = await this.getOrCreateAccount_(
      data.customer_id,
      sharedContext
    )

    if (MathBN.lte(data.points, 0)) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "The amount of points to redeem must be greater than zero"
      )
    }

    if (MathBN.lt(data.points, policy.min_redemption_points)) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `At least ${policy.min_redemption_points} points are required to redeem points`
      )
    }

    if (MathBN.gt(data.points, account.balance)) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Insufficient loyalty points balance. The account has ${account.balance} points, while ${data.points} points were requested`
      )
    }

    const maxAmount = MathBN.mult(data.max_amount, policy.max_redemption_ratio)
    const amount = MathBN.mult(data.points, policy.currency_value_per_point)

    if (MathBN.gt(amount, maxAmount)) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Redeeming ${data.points} points is worth ${amount} ${data.currency_code}, which exceeds the redeemable amount of ${maxAmount} ${data.currency_code}`
      )
    }

    const transaction = await this.transactionService_.create(
      {
        account_id: account.id,
        type: "redeem",
        points: MathBN.mult(data.points, -1),
        amount,
        currency_code: data.currency_code,
        cart_id: data.cart_id,
        metadata: data.metadata,
      },
      sharedContext
    )

    const balance = MathBN.sub(account.balance, data.points)

    await this.accountService_.update(
      {
        id: account.id,
        balance,
      },
      sharedContext
    )

    return {
      transaction_id: transaction.id,
      account_id: account.id,
      points: MathBN.convert(data.points).toNumber(),
      amount: MathBN.convert(amount).toNumber(),
      currency_code: data.currency_code,
      balance: MathBN.convert(balance).toNumber(),
    }
  }

  @InjectManager()
  @EmitEvents()
  async bindRedemptionToOrder(
    data: BindLoyaltyRedemptionToOrderDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<LoyaltyTypes.LoyaltyTransactionDTO[]> {
    const transactions = await this.bindRedemptionToOrder_(data, sharedContext)

    return await this.baseRepository_.serialize<
      LoyaltyTypes.LoyaltyTransactionDTO[]
    >(transactions)
  }

  @InjectTransactionManager()
  protected async bindRedemptionToOrder_(
    data: BindLoyaltyRedemptionToOrderDTO,
    @MedusaContext() sharedContext: Context = {}
  ) {
    const redemptions = await this.transactionService_.list(
      { cart_id: data.cart_id, type: "redeem" },
      {},
      sharedContext
    )

    if (!redemptions.length) {
      return []
    }

    return await this.transactionService_.update(
      redemptions.map((redemption) => ({
        id: redemption.id,
        order_id: data.order_id,
      })),
      sharedContext
    )
  }

  @InjectManager()
  @EmitEvents()
  async revertRedemption(
    data: RevertLoyaltyRedemptionDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<LoyaltyTypes.LoyaltyTransactionDTO> {
    const transaction = await this.revertRedemption_(data, sharedContext)

    return await this.baseRepository_.serialize<LoyaltyTypes.LoyaltyTransactionDTO>(
      transaction
    )
  }

  @InjectTransactionManager()
  protected async revertRedemption_(
    data: RevertLoyaltyRedemptionDTO,
    @MedusaContext() sharedContext: Context = {}
  ) {
    const redemption = await this.transactionService_.retrieve(
      data.transaction_id,
      {},
      sharedContext
    )

    if (redemption.type !== "redeem") {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `Loyalty transaction ${redemption.id} is not a redemption and cannot be reverted`
      )
    }

    const [alreadyReverted] = await this.transactionService_.list(
      { type: "revert", idempotency_key: `revert_${redemption.id}` },
      { take: 1 },
      sharedContext
    )

    if (alreadyReverted) {
      return alreadyReverted
    }

    const points = MathBN.abs(redemption.points)
    const account = await this.accountService_.retrieve(
      redemption.account_id,
      {},
      sharedContext
    )

    const transaction = await this.transactionService_.create(
      {
        account_id: account.id,
        type: "revert",
        points,
        amount: redemption.amount,
        currency_code: redemption.currency_code,
        cart_id: redemption.cart_id,
        order_id: redemption.order_id,
        idempotency_key: `revert_${redemption.id}`,
        metadata: { reverted_transaction_id: redemption.id },
      },
      sharedContext
    )

    await this.accountService_.update(
      {
        id: account.id,
        balance: MathBN.add(account.balance, points),
      },
      sharedContext
    )

    return transaction
  }

  @InjectManager()
  @EmitEvents()
  async adjustPoints(
    data: AdjustLoyaltyPointsDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<LoyaltyTypes.LoyaltyTransactionDTO> {
    const transaction = await this.adjustPoints_(data, sharedContext)

    return await this.baseRepository_.serialize<LoyaltyTypes.LoyaltyTransactionDTO>(
      transaction
    )
  }

  @InjectTransactionManager()
  protected async adjustPoints_(
    data: AdjustLoyaltyPointsDTO,
    @MedusaContext() sharedContext: Context = {}
  ) {
    const account = await this.getOrCreateAccount_(
      data.customer_id,
      sharedContext
    )

    const balance = MathBN.add(account.balance, data.points)

    if (MathBN.lt(balance, 0)) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Adjusting the account by ${data.points} points would result in a negative balance`
      )
    }

    const transaction = await this.transactionService_.create(
      {
        account_id: account.id,
        type: "adjust",
        points: data.points,
        metadata: data.metadata,
      },
      sharedContext
    )

    const lifetimeEarned = MathBN.gt(data.points, 0)
      ? MathBN.add(account.lifetime_earned, data.points)
      : account.lifetime_earned

    await this.accountService_.update(
      {
        id: account.id,
        balance,
        lifetime_earned: lifetimeEarned,
      },
      sharedContext
    )

    return transaction
  }

  @InjectManager()
  @EmitEvents()
  async revertAdjustment(
    data: RevertLoyaltyAdjustmentDTO,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<void> {
    await this.revertAdjustment_(data, sharedContext)
  }

  @InjectTransactionManager()
  protected async revertAdjustment_(
    data: RevertLoyaltyAdjustmentDTO,
    @MedusaContext() sharedContext: Context = {}
  ) {
    const [adjustment] = await this.transactionService_.list(
      { id: data.transaction_id, type: "adjust" },
      { take: 1 },
      sharedContext
    )

    if (!adjustment) {
      return
    }

    const account = await this.accountService_.retrieve(
      adjustment.account_id,
      {},
      sharedContext
    )

    const lifetimeEarned = MathBN.gt(adjustment.points, 0)
      ? MathBN.sub(account.lifetime_earned, adjustment.points)
      : account.lifetime_earned

    await this.accountService_.update(
      {
        id: account.id,
        balance: MathBN.sub(account.balance, adjustment.points),
        lifetime_earned: lifetimeEarned,
      },
      sharedContext
    )

    await this.transactionService_.delete([adjustment.id], sharedContext)
  }
}
