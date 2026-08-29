import { Migration } from "@medusajs/framework/mikro-orm/migrations"

export class Migration20260829224756 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table if exists "loyalty_transaction" drop constraint if exists "loyalty_transaction_idempotency_key_unique";`
    )
    this.addSql(
      `alter table if exists "loyalty_account" drop constraint if exists "loyalty_account_customer_id_unique";`
    )
    this.addSql(
      `create table if not exists "loyalty_account" ("id" text not null, "customer_id" text not null, "balance" numeric not null default 0, "lifetime_earned" numeric not null default 0, "metadata" jsonb null, "raw_balance" jsonb not null default '{"value":"0","precision":20}', "raw_lifetime_earned" jsonb not null default '{"value":"0","precision":20}', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "loyalty_account_pkey" primary key ("id"));`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_loyalty_account_deleted_at" ON "loyalty_account" ("deleted_at") WHERE deleted_at IS NULL;`
    )
    this.addSql(
      `CREATE UNIQUE INDEX IF NOT EXISTS "IDX_loyalty_account_customer_id_unique" ON "loyalty_account" ("customer_id") WHERE deleted_at IS NULL;`
    )

    this.addSql(
      `create table if not exists "loyalty_policy" ("id" text not null, "points_per_currency_unit" numeric not null default 1, "currency_value_per_point" numeric not null default 0.01, "min_redemption_points" numeric not null default 100, "max_redemption_ratio" numeric not null default 1, "is_active" boolean not null default true, "raw_points_per_currency_unit" jsonb not null default '{"value":"1","precision":20}', "raw_currency_value_per_point" jsonb not null default '{"value":"0.01","precision":20}', "raw_min_redemption_points" jsonb not null default '{"value":"100","precision":20}', "raw_max_redemption_ratio" jsonb not null default '{"value":"1","precision":20}', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "loyalty_policy_pkey" primary key ("id"));`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_loyalty_policy_deleted_at" ON "loyalty_policy" ("deleted_at") WHERE deleted_at IS NULL;`
    )

    this.addSql(
      `create table if not exists "loyalty_transaction" ("id" text not null, "account_id" text not null, "type" text check ("type" in ('earn', 'redeem', 'revert', 'adjust')) not null, "points" numeric not null, "amount" numeric null, "currency_code" text null, "order_id" text null, "cart_id" text null, "idempotency_key" text null, "metadata" jsonb null, "raw_points" jsonb not null, "raw_amount" jsonb null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "loyalty_transaction_pkey" primary key ("id"));`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_loyalty_transaction_account_id" ON "loyalty_transaction" ("account_id") WHERE deleted_at IS NULL;`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_loyalty_transaction_deleted_at" ON "loyalty_transaction" ("deleted_at") WHERE deleted_at IS NULL;`
    )
    this.addSql(
      `CREATE UNIQUE INDEX IF NOT EXISTS "IDX_loyalty_transaction_idempotency_key_unique" ON "loyalty_transaction" ("idempotency_key") WHERE idempotency_key IS NOT NULL AND deleted_at IS NULL;`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_loyalty_transaction_order_id" ON "loyalty_transaction" ("order_id") WHERE deleted_at IS NULL;`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_loyalty_transaction_cart_id" ON "loyalty_transaction" ("cart_id") WHERE deleted_at IS NULL;`
    )

    this.addSql(
      `alter table if exists "loyalty_transaction" add constraint "loyalty_transaction_account_id_foreign" foreign key ("account_id") references "loyalty_account" ("id") on update cascade on delete cascade;`
    )
  }
}
