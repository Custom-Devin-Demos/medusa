import {
  LoaderOptions,
  Logger,
  ModulesSdkTypes,
} from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import LoyaltyPolicy from "@models/loyalty-policy"

const defaultPolicy = {
  points_per_currency_unit: 1,
  currency_value_per_point: 0.01,
  min_redemption_points: 100,
  max_redemption_ratio: 1,
  is_active: true,
}

export default async ({ container }: LoaderOptions): Promise<void> => {
  const logger =
    container.resolve<Logger>(ContainerRegistrationKeys.LOGGER) ?? console
  const policyService_: ModulesSdkTypes.IMedusaInternalService<
    typeof LoyaltyPolicy
  > = container.resolve("loyaltyPolicyService")

  try {
    const [, count] = await policyService_.listAndCount(
      {},
      { select: ["id"], take: 1 }
    )

    if (count > 0) {
      return
    }

    await policyService_.create(defaultPolicy)
    logger.debug("Loaded the default loyalty policy")
  } catch (error) {
    logger.warn(
      `Failed to load the default loyalty policy, skipping loader. Original error: ${error.message}`
    )
  }
}
