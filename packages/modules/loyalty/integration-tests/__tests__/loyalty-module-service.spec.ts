import { ILoyaltyModuleService } from "@medusajs/framework/types"
import { Module, Modules } from "@medusajs/framework/utils"
import { moduleIntegrationTestRunner } from "@medusajs/test-utils"
import LoyaltyModuleService from "@services/loyalty-module"

jest.setTimeout(100000)

moduleIntegrationTestRunner<ILoyaltyModuleService>({
  moduleName: Modules.LOYALTY,
  testSuite: ({ service }) => {
    describe("Loyalty Module Service", () => {
      beforeEach(async () => {
        const policies = await service.listLoyaltyPolicies({})

        if (!policies.length) {
          await service.createLoyaltyPolicies({
            points_per_currency_unit: 1,
            currency_value_per_point: 0.01,
            min_redemption_points: 100,
            max_redemption_ratio: 1,
            is_active: true,
          })
        }
      })

      it("should export the appropriate linkable configuration", () => {
        const linkable = Module(Modules.LOYALTY, {
          service: LoyaltyModuleService,
        }).linkable

        expect(Object.keys(linkable)).toEqual([
          "loyaltyAccount",
          "loyaltyTransaction",
          "loyaltyPolicy",
        ])
      })

      describe("getOrCreateAccount", () => {
        it("should create the account once per customer", async () => {
          const created = await service.getOrCreateAccount("cus_get_or_create")
          const resolved = await service.getOrCreateAccount("cus_get_or_create")

          expect(resolved.id).toEqual(created.id)
          expect(resolved.balance).toEqual(0)
        })
      })

      describe("earnPoints", () => {
        it("should credit points once per order even when retried", async () => {
          const input = {
            customer_id: "cus_earn_idempotent",
            order_id: "order_earn_idempotent",
            amount: 250,
            currency_code: "usd",
          }

          const first = await service.earnPoints(input)
          const second = await service.earnPoints(input)

          expect(second.id).toEqual(first.id)
          expect(first.points).toEqual(250)

          const account = await service.getOrCreateAccount(input.customer_id)

          expect(account.balance).toEqual(250)
          expect(account.lifetime_earned).toEqual(250)

          const transactions = await service.listLoyaltyTransactions({
            account_id: account.id,
          })

          expect(transactions).toHaveLength(1)
        })

        it("should throw when no idempotency key can be resolved", async () => {
          const error = await service
            .earnPoints({
              customer_id: "cus_earn_no_key",
              amount: 100,
              currency_code: "usd",
            } as any)
            .catch((e) => e)

          expect(error.message).toEqual(
            "An order ID or an idempotency key is required to earn loyalty points"
          )
        })
      })

      describe("redeemPoints", () => {
        it("should redeem points and return the currency amount to credit", async () => {
          await service.earnPoints({
            customer_id: "cus_redeem",
            order_id: "order_redeem",
            amount: 1000,
            currency_code: "usd",
          })

          const redemption = await service.redeemPoints({
            customer_id: "cus_redeem",
            cart_id: "cart_redeem",
            points: 500,
            currency_code: "usd",
            max_amount: 100,
          })

          expect(redemption.amount).toEqual(5)
          expect(redemption.points).toEqual(500)
          expect(redemption.balance).toEqual(500)

          const account = await service.getOrCreateAccount("cus_redeem")

          expect(account.balance).toEqual(500)
          expect(account.lifetime_earned).toEqual(1000)

          const [transaction] = await service.listLoyaltyTransactions({
            id: redemption.transaction_id,
          })

          expect(transaction.type).toEqual("redeem")
          expect(transaction.points).toEqual(-500)
          expect(transaction.cart_id).toEqual("cart_redeem")
        })

        it("should throw when the balance is insufficient", async () => {
          await service.earnPoints({
            customer_id: "cus_redeem_insufficient",
            order_id: "order_redeem_insufficient",
            amount: 200,
            currency_code: "usd",
          })

          const error = await service
            .redeemPoints({
              customer_id: "cus_redeem_insufficient",
              cart_id: "cart_redeem_insufficient",
              points: 500,
              currency_code: "usd",
              max_amount: 100,
            })
            .catch((e) => e)

          expect(error.message).toEqual(
            "Insufficient loyalty points balance. The account has 200 points, while 500 points were requested"
          )
        })

        it("should throw when redeeming below the policy minimum", async () => {
          await service.earnPoints({
            customer_id: "cus_redeem_minimum",
            order_id: "order_redeem_minimum",
            amount: 500,
            currency_code: "usd",
          })

          const error = await service
            .redeemPoints({
              customer_id: "cus_redeem_minimum",
              cart_id: "cart_redeem_minimum",
              points: 50,
              currency_code: "usd",
              max_amount: 100,
            })
            .catch((e) => e)

          expect(error.message).toEqual(
            "At least 100 points are required to redeem points"
          )
        })

        it("should throw when the redemption exceeds the policy cap", async () => {
          const [policy] = await service.listLoyaltyPolicies({
            is_active: true,
          })

          await service.updateLoyaltyPolicies({
            id: policy.id,
            max_redemption_ratio: 0.5,
          })

          await service.earnPoints({
            customer_id: "cus_redeem_cap",
            order_id: "order_redeem_cap",
            amount: 1000,
            currency_code: "usd",
          })

          const error = await service
            .redeemPoints({
              customer_id: "cus_redeem_cap",
              cart_id: "cart_redeem_cap",
              points: 1000,
              currency_code: "usd",
              max_amount: 10,
            })
            .catch((e) => e)

          await service.updateLoyaltyPolicies({
            id: policy.id,
            max_redemption_ratio: 1,
          })

          expect(error.message).toEqual(
            "Redeeming 1000 points is worth 10 usd, which exceeds the redeemable amount of 5 usd"
          )
        })
      })

      describe("revertRedemption", () => {
        it("should restore the exact balance", async () => {
          await service.earnPoints({
            customer_id: "cus_revert",
            order_id: "order_revert",
            amount: 1000,
            currency_code: "usd",
          })

          const redemption = await service.redeemPoints({
            customer_id: "cus_revert",
            cart_id: "cart_revert",
            points: 400,
            currency_code: "usd",
            max_amount: 100,
          })

          const revert = await service.revertRedemption({
            transaction_id: redemption.transaction_id,
          })

          expect(revert.type).toEqual("revert")
          expect(revert.points).toEqual(400)

          const account = await service.getOrCreateAccount("cus_revert")

          expect(account.balance).toEqual(1000)
        })

        it("should not restore the balance twice", async () => {
          await service.earnPoints({
            customer_id: "cus_revert_twice",
            order_id: "order_revert_twice",
            amount: 1000,
            currency_code: "usd",
          })

          const redemption = await service.redeemPoints({
            customer_id: "cus_revert_twice",
            cart_id: "cart_revert_twice",
            points: 400,
            currency_code: "usd",
            max_amount: 100,
          })

          const first = await service.revertRedemption({
            transaction_id: redemption.transaction_id,
          })
          const second = await service.revertRedemption({
            transaction_id: redemption.transaction_id,
          })

          expect(second.id).toEqual(first.id)

          const account = await service.getOrCreateAccount("cus_revert_twice")

          expect(account.balance).toEqual(1000)
        })

        it("should throw when the transaction is not a redemption", async () => {
          const earning = await service.earnPoints({
            customer_id: "cus_revert_earning",
            order_id: "order_revert_earning",
            amount: 1000,
            currency_code: "usd",
          })

          const error = await service
            .revertRedemption({ transaction_id: earning.id })
            .catch((e) => e)

          expect(error.message).toEqual(
            `Loyalty transaction ${earning.id} is not a redemption and cannot be reverted`
          )
        })
      })

      describe("bindRedemptionToOrder", () => {
        it("should attach the cart's redemptions to the order", async () => {
          await service.earnPoints({
            customer_id: "cus_bind",
            order_id: "order_bind_earn",
            amount: 1000,
            currency_code: "usd",
          })

          const redemption = await service.redeemPoints({
            customer_id: "cus_bind",
            cart_id: "cart_bind",
            points: 300,
            currency_code: "usd",
            max_amount: 100,
          })

          const [bound] = await service.bindRedemptionToOrder({
            cart_id: "cart_bind",
            order_id: "order_bind",
          })

          expect(bound.id).toEqual(redemption.transaction_id)
          expect(bound.order_id).toEqual("order_bind")
        })
      })

      describe("adjustPoints", () => {
        it("should credit and debit the balance manually", async () => {
          const credit = await service.adjustPoints({
            customer_id: "cus_adjust",
            points: 500,
          })

          expect(credit.type).toEqual("adjust")

          await service.adjustPoints({
            customer_id: "cus_adjust",
            points: -200,
          })

          const account = await service.getOrCreateAccount("cus_adjust")

          expect(account.balance).toEqual(300)
          expect(account.lifetime_earned).toEqual(500)
        })

        it("should throw when the adjustment results in a negative balance", async () => {
          const error = await service
            .adjustPoints({
              customer_id: "cus_adjust_negative",
              points: -10,
            })
            .catch((e) => e)

          expect(error.message).toEqual(
            "Adjusting the account by -10 points would result in a negative balance"
          )
        })
      })

      describe("revertAdjustment", () => {
        it("should restore the balance and drop the adjustment", async () => {
          const adjustment = await service.adjustPoints({
            customer_id: "cus_revert_adjust",
            points: 500,
          })

          await service.revertAdjustment({ transaction_id: adjustment.id })

          const [account] = await service.listLoyaltyAccounts({
            customer_id: "cus_revert_adjust",
          })

          expect(account.balance).toEqual(0)
          expect(account.lifetime_earned).toEqual(0)

          const transactions = await service.listLoyaltyTransactions({
            account_id: account.id,
          })

          expect(transactions).toHaveLength(0)
        })
      })
    })
  },
})
