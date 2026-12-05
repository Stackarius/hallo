ALTER TYPE "public"."order_status" ADD VALUE 'provisioning' BEFORE 'fulfilled';--> statement-breakpoint
ALTER TYPE "public"."order_status" ADD VALUE 'active' BEFORE 'fulfilled';--> statement-breakpoint
ALTER TYPE "public"."order_status" ADD VALUE 'completed' BEFORE 'fulfilled';--> statement-breakpoint
ALTER TYPE "public"."order_status" ADD VALUE 'expired' BEFORE 'refunded';--> statement-breakpoint
CREATE TABLE "number_activations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_item_id" uuid,
	"user_id" text,
	"provider_id" uuid,
	"service_id" uuid,
	"offer_id" uuid,
	"service_key" text NOT NULL,
	"service_name" text,
	"country_code" text NOT NULL,
	"phone_number" text,
	"provider_activation_id" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"idempotency_key" text,
	"otp_code" text,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"activated_at" timestamp with time zone,
	"expires_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"last_checked_at" timestamp with time zone,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "number_activations_idempotency_key_unique" UNIQUE("idempotency_key")
);
--> statement-breakpoint
CREATE TABLE "number_services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"icon" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "number_services_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "order_fulfilment_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"order_item_id" uuid,
	"type" text NOT NULL,
	"status" text,
	"message" text,
	"payload" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "provider_country_availability" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provider_id" uuid NOT NULL,
	"country_code" text NOT NULL,
	"country_name" text NOT NULL,
	"dial_code" text,
	"capabilities" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "provider_service_mappings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provider_id" uuid NOT NULL,
	"service_id" uuid NOT NULL,
	"external_service_id" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "inbound_messages" ADD COLUMN "number_activation_id" uuid;--> statement-breakpoint
ALTER TABLE "number_rentals" ADD COLUMN "provider_rental_id" text;--> statement-breakpoint
ALTER TABLE "number_rentals" ADD COLUMN "idempotency_key" text;--> statement-breakpoint
ALTER TABLE "number_rentals" ADD COLUMN "capabilities" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "number_rentals" ADD COLUMN "renewal_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "idempotency_key" text;--> statement-breakpoint
ALTER TABLE "product_offers" ADD COLUMN "service_id" uuid;--> statement-breakpoint
ALTER TABLE "product_offers" ADD COLUMN "rental_days" integer;--> statement-breakpoint
ALTER TABLE "product_offers" ADD COLUMN "activation_ttl_minutes" integer;--> statement-breakpoint
ALTER TABLE "product_offers" ADD COLUMN "capabilities" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "number_activations" ADD CONSTRAINT "number_activations_order_item_id_order_items_id_fk" FOREIGN KEY ("order_item_id") REFERENCES "public"."order_items"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "number_activations" ADD CONSTRAINT "number_activations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "number_activations" ADD CONSTRAINT "number_activations_provider_id_provider_accounts_id_fk" FOREIGN KEY ("provider_id") REFERENCES "public"."provider_accounts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "number_activations" ADD CONSTRAINT "number_activations_service_id_number_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."number_services"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "number_activations" ADD CONSTRAINT "number_activations_offer_id_product_offers_id_fk" FOREIGN KEY ("offer_id") REFERENCES "public"."product_offers"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_fulfilment_events" ADD CONSTRAINT "order_fulfilment_events_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_fulfilment_events" ADD CONSTRAINT "order_fulfilment_events_order_item_id_order_items_id_fk" FOREIGN KEY ("order_item_id") REFERENCES "public"."order_items"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "provider_country_availability" ADD CONSTRAINT "provider_country_availability_provider_id_provider_accounts_id_fk" FOREIGN KEY ("provider_id") REFERENCES "public"."provider_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "provider_service_mappings" ADD CONSTRAINT "provider_service_mappings_provider_id_provider_accounts_id_fk" FOREIGN KEY ("provider_id") REFERENCES "public"."provider_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "provider_service_mappings" ADD CONSTRAINT "provider_service_mappings_service_id_number_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."number_services"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "number_activations_user_idx" ON "number_activations" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "number_activations_status_expires_idx" ON "number_activations" USING btree ("status","expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "number_activations_provider_ref_idx" ON "number_activations" USING btree ("provider_id","provider_activation_id");--> statement-breakpoint
CREATE INDEX "number_services_active_idx" ON "number_services" USING btree ("is_active","sort_order");--> statement-breakpoint
CREATE INDEX "order_fulfilment_events_order_idx" ON "order_fulfilment_events" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "order_fulfilment_events_item_idx" ON "order_fulfilment_events" USING btree ("order_item_id");--> statement-breakpoint
CREATE UNIQUE INDEX "provider_country_availability_provider_country_idx" ON "provider_country_availability" USING btree ("provider_id","country_code");--> statement-breakpoint
CREATE INDEX "provider_country_availability_country_idx" ON "provider_country_availability" USING btree ("country_code","is_active");--> statement-breakpoint
CREATE UNIQUE INDEX "provider_service_mappings_provider_service_idx" ON "provider_service_mappings" USING btree ("provider_id","service_id");--> statement-breakpoint
CREATE UNIQUE INDEX "provider_service_mappings_provider_external_idx" ON "provider_service_mappings" USING btree ("provider_id","external_service_id");--> statement-breakpoint
ALTER TABLE "inbound_messages" ADD CONSTRAINT "inbound_messages_number_activation_id_number_activations_id_fk" FOREIGN KEY ("number_activation_id") REFERENCES "public"."number_activations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_offers" ADD CONSTRAINT "product_offers_service_id_number_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."number_services"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "inbound_messages_activation_idx" ON "inbound_messages" USING btree ("number_activation_id");--> statement-breakpoint
CREATE UNIQUE INDEX "inbound_messages_provider_msg_idx" ON "inbound_messages" USING btree ("provider_id","provider_message_id");--> statement-breakpoint
CREATE INDEX "number_rentals_status_ends_idx" ON "number_rentals" USING btree ("status","ends_at");--> statement-breakpoint
CREATE INDEX "product_offers_service_idx" ON "product_offers" USING btree ("service_id");--> statement-breakpoint
ALTER TABLE "number_rentals" ADD CONSTRAINT "number_rentals_idempotency_key_unique" UNIQUE("idempotency_key");--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_idempotency_key_unique" UNIQUE("idempotency_key");