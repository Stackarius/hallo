CREATE TABLE "call_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"number_rental_id" uuid,
	"user_id" text,
	"provider_id" uuid,
	"provider_call_id" text,
	"direction" text DEFAULT 'inbound' NOT NULL,
	"caller" text,
	"callee" text,
	"status" text DEFAULT 'received' NOT NULL,
	"duration_seconds" integer DEFAULT 0 NOT NULL,
	"recording_url" text,
	"occurred_at" timestamp with time zone DEFAULT now() NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inbound_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"number_rental_id" uuid,
	"user_id" text,
	"provider_id" uuid,
	"provider_message_id" text,
	"channel" text DEFAULT 'sms' NOT NULL,
	"sender" text NOT NULL,
	"recipient" text NOT NULL,
	"body" text NOT NULL,
	"otp_code" text,
	"status" text DEFAULT 'received' NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "call_events" ADD CONSTRAINT "call_events_number_rental_id_number_rentals_id_fk" FOREIGN KEY ("number_rental_id") REFERENCES "public"."number_rentals"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "call_events" ADD CONSTRAINT "call_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "call_events" ADD CONSTRAINT "call_events_provider_id_provider_accounts_id_fk" FOREIGN KEY ("provider_id") REFERENCES "public"."provider_accounts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inbound_messages" ADD CONSTRAINT "inbound_messages_number_rental_id_number_rentals_id_fk" FOREIGN KEY ("number_rental_id") REFERENCES "public"."number_rentals"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inbound_messages" ADD CONSTRAINT "inbound_messages_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inbound_messages" ADD CONSTRAINT "inbound_messages_provider_id_provider_accounts_id_fk" FOREIGN KEY ("provider_id") REFERENCES "public"."provider_accounts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "call_events_user_idx" ON "call_events" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "call_events_rental_idx" ON "call_events" USING btree ("number_rental_id");--> statement-breakpoint
CREATE INDEX "call_events_occurred_idx" ON "call_events" USING btree ("occurred_at");--> statement-breakpoint
CREATE INDEX "inbound_messages_user_idx" ON "inbound_messages" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "inbound_messages_rental_idx" ON "inbound_messages" USING btree ("number_rental_id");--> statement-breakpoint
CREATE INDEX "inbound_messages_received_idx" ON "inbound_messages" USING btree ("received_at");