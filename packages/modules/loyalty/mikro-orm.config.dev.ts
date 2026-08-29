import { defineMikroOrmCliConfig } from "@medusajs/framework/utils"
import LoyaltyAccount from "./src/models/loyalty-account"
import LoyaltyPolicy from "./src/models/loyalty-policy"
import LoyaltyTransaction from "./src/models/loyalty-transaction"

export default defineMikroOrmCliConfig("loyalty", {
  entities: [LoyaltyAccount, LoyaltyTransaction, LoyaltyPolicy],
})
