import {
  pgTable, text, timestamp, boolean, uuid, integer, numeric, jsonb, pgEnum, index, uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const userRoleEnum = pgEnum("user_role", ["customer", "admin"]);
export const orderStatusEnum = pgEnum("order_status", [
  "draft", "pending_payment", "paid", "processing", "provisioning", "active", "completed", "fulfilled", "failed", "cancelled", "expired", "refunded", "partially_refunded",
]);
export const paymentStatusEnum = pgEnum("payment_status", [
  "pending", "authorized", "paid", "failed", "refunded", "partially_refunded", "cancelled",
]);
export const fulfilmentStatusEnum = pgEnum("fulfilment_status", [
  "not_started", "queued", "provisioning", "delivered", "failed", "cancelled",
]);
export const providerKindEnum = pgEnum("provider_kind", ["esim", "numbers", "gift_cards", "multi"]);
export const productKindEnum = pgEnum("product_kind", ["esim_data", "esim_voice_sms_data", "virtual_number"]);
export const numberTypeEnum = pgEnum("number_type", ["sms", "voice_sms", "voice", "otp_temp"]);
export const rentalModeEnum = pgEnum("rental_mode", ["temporary", "dedicated", "subscription"]);
export const webhookStatusEnum = pgEnum("webhook_status", ["received", "processing", "processed", "failed", "ignored"]);
export const jobStatusEnum = pgEnum("job_status", ["pending", "running", "completed", "failed", "cancelled"]);
export const ledgerEntryTypeEnum = pgEnum("ledger_entry_type", [
  "sale", "provider_cost", "fee", "refund", "adjustment", "chargeback",
]);

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: userRoleEnum("role").notNull().default("customer"),
  phone: text("phone"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [index("users_role_idx").on(t.role)]);

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
}, (t) => [index("sessions_user_id_idx").on(t.userId), index("sessions_expires_at_idx").on(t.expiresAt)]);

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [index("accounts_user_id_idx").on(t.userId), index("accounts_provider_account_idx").on(t.providerId, t.accountId)]);

export const verifications = pgTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [index("verifications_identifier_idx").on(t.identifier)]);

export const providerAccounts = pgTable("provider_accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  kind: providerKindEnum("kind").notNull(),
  status: text("status").notNull().default("inactive"),
  baseUrl: text("base_url"),
  credentialsEncrypted: text("credentials_encrypted"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const providerProducts = pgTable("provider_products", {
  id: uuid("id").primaryKey().defaultRandom(),
  providerId: uuid("provider_id").notNull().references(() => providerAccounts.id, { onDelete: "restrict" }),
  externalProductId: text("external_product_id").notNull(),
  kind: productKindEnum("kind").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  countryCode: text("country_code"),
  region: text("region"),
  isActive: boolean("is_active").notNull().default(false),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  uniqueIndex("provider_products_provider_external_idx").on(t.providerId, t.externalProductId),
  index("provider_products_kind_country_idx").on(t.kind, t.countryCode),
]);

export const numberServices = pgTable("number_services", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  icon: text("icon"),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [index("number_services_active_idx").on(t.isActive, t.sortOrder)]);

export const providerServiceMappings = pgTable("provider_service_mappings", {
  id: uuid("id").primaryKey().defaultRandom(),
  providerId: uuid("provider_id").notNull().references(() => providerAccounts.id, { onDelete: "cascade" }),
  serviceId: uuid("service_id").notNull().references(() => numberServices.id, { onDelete: "cascade" }),
  externalServiceId: text("external_service_id").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  uniqueIndex("provider_service_mappings_provider_service_idx").on(t.providerId, t.serviceId),
  uniqueIndex("provider_service_mappings_provider_external_idx").on(t.providerId, t.externalServiceId),
]);

export const providerCountryAvailability = pgTable("provider_country_availability", {
  id: uuid("id").primaryKey().defaultRandom(),
  providerId: uuid("provider_id").notNull().references(() => providerAccounts.id, { onDelete: "cascade" }),
  countryCode: text("country_code").notNull(),
  countryName: text("country_name").notNull(),
  dialCode: text("dial_code"),
  capabilities: jsonb("capabilities").$type<string[]>().notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  uniqueIndex("provider_country_availability_provider_country_idx").on(t.providerId, t.countryCode),
  index("provider_country_availability_country_idx").on(t.countryCode, t.isActive),
]);

export const productOffers = pgTable("product_offers", {
  id: uuid("id").primaryKey().defaultRandom(),
  providerProductId: uuid("provider_product_id").notNull().references(() => providerProducts.id, { onDelete: "cascade" }),
  serviceId: uuid("service_id").references(() => numberServices.id, { onDelete: "set null" }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  kind: productKindEnum("kind").notNull(),
  countryCode: text("country_code"),
  region: text("region"),
  dataAmountMb: integer("data_amount_mb"),
  validityDays: integer("validity_days"),
  voiceMinutes: integer("voice_minutes"),
  smsCount: integer("sms_count"),
  numberType: numberTypeEnum("number_type"),
  rentalMode: rentalModeEnum("rental_mode"),
  rentalDays: integer("rental_days"),
  activationTtlMinutes: integer("activation_ttl_minutes"),
  capabilities: jsonb("capabilities").$type<string[]>().notNull().default([]),
  isActive: boolean("is_active").notNull().default(false),
  displayOrder: integer("display_order").notNull().default(0),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  index("product_offers_kind_active_idx").on(t.kind, t.isActive),
  index("product_offers_service_idx").on(t.serviceId),
]);

export const priceQuotes = pgTable("price_quotes", {
  id: uuid("id").primaryKey().defaultRandom(),
  offerId: uuid("offer_id").notNull().references(() => productOffers.id, { onDelete: "cascade" }),
  currency: text("currency").notNull().default("USD"),
  providerCostMinor: integer("provider_cost_minor").notNull(),
  sellPriceMinor: integer("sell_price_minor").notNull(),
  feeMinor: integer("fee_minor").notNull().default(0),
  marginMinor: integer("margin_minor").notNull().default(0),
  fxRate: numeric("fx_rate", { precision: 12, scale: 6 }),
  source: text("source").notNull().default("manual"),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("price_quotes_offer_idx").on(t.offerId), index("price_quotes_expires_idx").on(t.expiresAt)]);

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderNumber: text("order_number").notNull().unique(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  customerEmail: text("customer_email").notNull(),
  customerName: text("customer_name"),
  status: orderStatusEnum("status").notNull().default("draft"),
  currency: text("currency").notNull().default("USD"),
  subtotalMinor: integer("subtotal_minor").notNull().default(0),
  feesMinor: integer("fees_minor").notNull().default(0),
  discountMinor: integer("discount_minor").notNull().default(0),
  totalMinor: integer("total_minor").notNull().default(0),
  paymentStatus: paymentStatusEnum("payment_status").notNull().default("pending"),
  fulfilmentStatus: fulfilmentStatusEnum("fulfilment_status").notNull().default("not_started"),
  idempotencyKey: text("idempotency_key").unique(),
  notes: text("notes"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  index("orders_user_idx").on(t.userId),
  index("orders_status_idx").on(t.status),
  index("orders_created_idx").on(t.createdAt),
]);

export const orderItems = pgTable("order_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  offerId: uuid("offer_id").references(() => productOffers.id, { onDelete: "set null" }),
  providerProductId: uuid("provider_product_id").references(() => providerProducts.id, { onDelete: "set null" }),
  kind: productKindEnum("kind").notNull(),
  name: text("name").notNull(),
  quantity: integer("quantity").notNull().default(1),
  unitPriceMinor: integer("unit_price_minor").notNull(),
  totalMinor: integer("total_minor").notNull(),
  currency: text("currency").notNull().default("USD"),
  fulfilmentStatus: fulfilmentStatusEnum("fulfilment_status").notNull().default("not_started"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("order_items_order_idx").on(t.orderId)]);

export const orderFulfilmentEvents = pgTable("order_fulfilment_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  orderItemId: uuid("order_item_id").references(() => orderItems.id, { onDelete: "set null" }),
  type: text("type").notNull(),
  status: text("status"),
  message: text("message"),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("order_fulfilment_events_order_idx").on(t.orderId),
  index("order_fulfilment_events_item_idx").on(t.orderItemId),
]);

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  provider: text("provider").notNull().default("bachs"),
  providerReference: text("provider_reference"),
  status: paymentStatusEnum("status").notNull().default("pending"),
  amountMinor: integer("amount_minor").notNull(),
  currency: text("currency").notNull().default("USD"),
  method: text("method"),
  idempotencyKey: text("idempotency_key").unique(),
  rawPayload: jsonb("raw_payload").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [index("payments_order_idx").on(t.orderId), index("payments_provider_ref_idx").on(t.providerReference)]);

export const providerTransactions = pgTable("provider_transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderItemId: uuid("order_item_id").references(() => orderItems.id, { onDelete: "set null" }),
  providerId: uuid("provider_id").references(() => providerAccounts.id, { onDelete: "set null" }),
  providerReference: text("provider_reference"),
  action: text("action").notNull(),
  status: text("status").notNull().default("pending"),
  requestPayload: jsonb("request_payload").$type<Record<string, unknown>>(),
  responsePayload: jsonb("response_payload").$type<Record<string, unknown>>(),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("provider_tx_order_item_idx").on(t.orderItemId), index("provider_tx_provider_ref_idx").on(t.providerReference)]);

export const esimProfiles = pgTable("esim_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderItemId: uuid("order_item_id").references(() => orderItems.id, { onDelete: "set null" }),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  providerId: uuid("provider_id").references(() => providerAccounts.id, { onDelete: "set null" }),
  iccid: text("iccid"),
  smdpAddress: text("smdp_address"),
  activationCode: text("activation_code"),
  qrCodeUrl: text("qr_code_url"),
  status: text("status").notNull().default("pending"),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [index("esim_profiles_user_idx").on(t.userId), index("esim_profiles_iccid_idx").on(t.iccid)]);

export const numberRentals = pgTable("number_rentals", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderItemId: uuid("order_item_id").references(() => orderItems.id, { onDelete: "set null" }),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  providerId: uuid("provider_id").references(() => providerAccounts.id, { onDelete: "set null" }),
  providerRentalId: text("provider_rental_id"),
  idempotencyKey: text("idempotency_key").unique(),
  phoneNumber: text("phone_number"),
  countryCode: text("country_code"),
  numberType: numberTypeEnum("number_type").notNull(),
  rentalMode: rentalModeEnum("rental_mode").notNull(),
  capabilities: jsonb("capabilities").$type<string[]>().notNull().default([]),
  status: text("status").notNull().default("pending"),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  renewalCount: integer("renewal_count").notNull().default(0),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  index("number_rentals_user_idx").on(t.userId),
  index("number_rentals_phone_idx").on(t.phoneNumber),
  index("number_rentals_status_ends_idx").on(t.status, t.endsAt),
]);

export const numberSubscriptions = pgTable("number_subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  rentalId: uuid("rental_id").notNull().references(() => numberRentals.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  status: text("status").notNull().default("inactive"),
  renewIntervalDays: integer("renew_interval_days"),
  nextRenewalAt: timestamp("next_renewal_at", { withTimezone: true }),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [index("number_subscriptions_user_idx").on(t.userId), index("number_subscriptions_renewal_idx").on(t.nextRenewalAt)]);

export const numberActivations = pgTable("number_activations", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderItemId: uuid("order_item_id").references(() => orderItems.id, { onDelete: "set null" }),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  providerId: uuid("provider_id").references(() => providerAccounts.id, { onDelete: "set null" }),
  serviceId: uuid("service_id").references(() => numberServices.id, { onDelete: "set null" }),
  offerId: uuid("offer_id").references(() => productOffers.id, { onDelete: "set null" }),
  serviceKey: text("service_key").notNull(),
  serviceName: text("service_name"),
  countryCode: text("country_code").notNull(),
  phoneNumber: text("phone_number"),
  providerActivationId: text("provider_activation_id"),
  status: text("status").notNull().default("pending"),
  idempotencyKey: text("idempotency_key").unique(),
  otpCode: text("otp_code"),
  requestedAt: timestamp("requested_at", { withTimezone: true }).notNull().defaultNow(),
  activatedAt: timestamp("activated_at", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  index("number_activations_user_idx").on(t.userId),
  index("number_activations_status_expires_idx").on(t.status, t.expiresAt),
  uniqueIndex("number_activations_provider_ref_idx").on(t.providerId, t.providerActivationId),
]);

export const inboundMessages = pgTable("inbound_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  numberRentalId: uuid("number_rental_id").references(() => numberRentals.id, { onDelete: "set null" }),
  numberActivationId: uuid("number_activation_id").references(() => numberActivations.id, { onDelete: "set null" }),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  providerId: uuid("provider_id").references(() => providerAccounts.id, { onDelete: "set null" }),
  providerMessageId: text("provider_message_id"),
  channel: text("channel").notNull().default("sms"),
  sender: text("sender").notNull(),
  recipient: text("recipient").notNull(),
  body: text("body").notNull(),
  otpCode: text("otp_code"),
  status: text("status").notNull().default("received"),
  receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("inbound_messages_user_idx").on(t.userId),
  index("inbound_messages_rental_idx").on(t.numberRentalId),
  index("inbound_messages_activation_idx").on(t.numberActivationId),
  index("inbound_messages_received_idx").on(t.receivedAt),
  uniqueIndex("inbound_messages_provider_msg_idx").on(t.providerId, t.providerMessageId),
]);

export const callEvents = pgTable("call_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  numberRentalId: uuid("number_rental_id").references(() => numberRentals.id, { onDelete: "set null" }),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  providerId: uuid("provider_id").references(() => providerAccounts.id, { onDelete: "set null" }),
  providerCallId: text("provider_call_id"),
  direction: text("direction").notNull().default("inbound"),
  caller: text("caller"),
  callee: text("callee"),
  status: text("status").notNull().default("received"),
  durationSeconds: integer("duration_seconds").notNull().default(0),
  recordingUrl: text("recording_url"),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("call_events_user_idx").on(t.userId),
  index("call_events_rental_idx").on(t.numberRentalId),
  index("call_events_occurred_idx").on(t.occurredAt),
]);

export const webhookEvents = pgTable("webhook_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  provider: text("provider").notNull(),
  eventType: text("event_type").notNull(),
  externalId: text("external_id"),
  signatureValid: boolean("signature_valid").notNull().default(false),
  status: webhookStatusEnum("status").notNull().default("received"),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
  processedAt: timestamp("processed_at", { withTimezone: true }),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("webhook_events_provider_type_idx").on(t.provider, t.eventType),
  uniqueIndex("webhook_events_provider_external_idx").on(t.provider, t.externalId),
]);

export const ledgerEntries = pgTable("ledger_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "set null" }),
  paymentId: uuid("payment_id").references(() => payments.id, { onDelete: "set null" }),
  type: ledgerEntryTypeEnum("type").notNull(),
  direction: text("direction").notNull(), // credit | debit
  amountMinor: integer("amount_minor").notNull(),
  currency: text("currency").notNull().default("USD"),
  description: text("description"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("ledger_entries_order_idx").on(t.orderId), index("ledger_entries_type_idx").on(t.type)]);

export const refunds = pgTable("refunds", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  paymentId: uuid("payment_id").references(() => payments.id, { onDelete: "set null" }),
  amountMinor: integer("amount_minor").notNull(),
  currency: text("currency").notNull().default("USD"),
  reason: text("reason"),
  status: text("status").notNull().default("pending"),
  providerReference: text("provider_reference"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("refunds_order_idx").on(t.orderId)]);

export const jobs = pgTable("jobs", {
  id: uuid("id").primaryKey().defaultRandom(),
  type: text("type").notNull(),
  status: jobStatusEnum("status").notNull().default("pending"),
  dedupeKey: text("dedupe_key").unique(),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull().default({}),
  attempts: integer("attempts").notNull().default(0),
  maxAttempts: integer("max_attempts").notNull().default(5),
  lastError: text("last_error"),
  runAt: timestamp("run_at", { withTimezone: true }).notNull().defaultNow(),
  startedAt: timestamp("started_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("jobs_status_run_at_idx").on(t.status, t.runAt)]);

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorUserId: text("actor_user_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  before: jsonb("before").$type<Record<string, unknown>>(),
  after: jsonb("after").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("audit_logs_actor_idx").on(t.actorUserId), index("audit_logs_entity_idx").on(t.entityType, t.entityId)]);

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  items: many(orderItems),
  payments: many(payments),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  offer: one(productOffers, { fields: [orderItems.offerId], references: [productOffers.id] }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  orders: many(orders),
}));

export const numberActivationsRelations = relations(numberActivations, ({ one, many }) => ({
  user: one(users, { fields: [numberActivations.userId], references: [users.id] }),
  orderItem: one(orderItems, { fields: [numberActivations.orderItemId], references: [orderItems.id] }),
  messages: many(inboundMessages),
}));

export const inboundMessagesRelations = relations(inboundMessages, ({ one }) => ({
  activation: one(numberActivations, { fields: [inboundMessages.numberActivationId], references: [numberActivations.id] }),
  rental: one(numberRentals, { fields: [inboundMessages.numberRentalId], references: [numberRentals.id] }),
}));
