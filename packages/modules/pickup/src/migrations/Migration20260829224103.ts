import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20260829224103 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "pickup_slot" drop constraint if exists "pickup_slot_location_id_starts_at_unique";`);
    this.addSql(`create table if not exists "pickup_schedule" ("id" text not null, "location_id" text not null, "day_of_week" integer not null, "opens_at" text not null, "closes_at" text not null, "slot_duration_minutes" integer not null default 30, "capacity_per_slot" integer not null default 1, "lead_time_minutes" integer not null default 0, "is_active" boolean not null default true, "metadata" jsonb null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "pickup_schedule_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pickup_schedule_deleted_at" ON "pickup_schedule" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pickup_schedule_location_id" ON "pickup_schedule" ("location_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pickup_schedule_location_id_day_of_week" ON "pickup_schedule" ("location_id", "day_of_week") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "pickup_slot" ("id" text not null, "location_id" text not null, "starts_at" timestamptz not null, "ends_at" timestamptz not null, "capacity" integer not null default 1, "reserved_count" integer not null default 0, "status" text check ("status" in ('open', 'full', 'closed')) not null default 'open', "metadata" jsonb null, "schedule_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "pickup_slot_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pickup_slot_schedule_id" ON "pickup_slot" ("schedule_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pickup_slot_deleted_at" ON "pickup_slot" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_pickup_slot_location_id_starts_at_unique" ON "pickup_slot" ("location_id", "starts_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pickup_slot_location_id_status" ON "pickup_slot" ("location_id", "status") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "pickup_reservation" ("id" text not null, "cart_id" text null, "order_id" text null, "customer_id" text null, "status" text check ("status" in ('held', 'confirmed', 'released')) not null default 'held', "expires_at" timestamptz null, "metadata" jsonb null, "slot_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "pickup_reservation_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pickup_reservation_slot_id" ON "pickup_reservation" ("slot_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pickup_reservation_deleted_at" ON "pickup_reservation" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pickup_reservation_cart_id" ON "pickup_reservation" ("cart_id") WHERE cart_id IS NOT NULL AND deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_pickup_reservation_order_id" ON "pickup_reservation" ("order_id") WHERE order_id IS NOT NULL AND deleted_at IS NULL;`);

    this.addSql(`alter table if exists "pickup_slot" add constraint "pickup_slot_schedule_id_foreign" foreign key ("schedule_id") references "pickup_schedule" ("id") on update cascade;`);

    this.addSql(`alter table if exists "pickup_reservation" add constraint "pickup_reservation_slot_id_foreign" foreign key ("slot_id") references "pickup_slot" ("id") on update cascade;`);
  }

}
