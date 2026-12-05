export type NumberCapabilityKey =
  | "sms_activation"
  | "number_rental"
  | "incoming_sms"
  | "incoming_voice"
  | "outgoing_voice"
  | "two_way_sms";

export const NUMBER_CAPABILITY_LABELS: Record<NumberCapabilityKey, string> = {
  sms_activation: "SMS activation",
  number_rental: "Number rental",
  incoming_sms: "Incoming SMS",
  incoming_voice: "Incoming calls",
  outgoing_voice: "Outgoing calls",
  two_way_sms: "Two-way SMS",
};

export type NumberMode = "activation" | "rental";

export type ProviderService = {
  key: string;
  name: string;
  icon?: string;
  description?: string;
};

export type ProviderCountry = {
  code: string;
  name: string;
  flag?: string;
  dialCode?: string;
  capabilities: NumberCapabilityKey[];
};

export type ProviderOffer = {
  externalId: string;
  slug: string;
  mode: NumberMode;
  serviceKey?: string;
  serviceName?: string;
  countryCode: string;
  countryName: string;
  flag?: string;
  rentalDays?: number;
  activationTtlMinutes?: number;
  capabilities: NumberCapabilityKey[];
  priceUsdMinor: number;
  providerCostUsdMinor: number;
  currency: "USD";
};

export type ProviderCapabilities = {
  modes: { activation: boolean; rental: boolean };
  capabilities: NumberCapabilityKey[];
  services: ProviderService[];
  countries: ProviderCountry[];
};

export type ProviderActivationStatus =
  "pending" | "provisioning" | "active" | "completed" | "expired" | "cancelled" | "failed";

export type ProviderActivation = {
  id: string;
  phoneNumber?: string;
  status: ProviderActivationStatus;
  otpCode?: string | null;
  expiresAt?: string | null;
  createdAt?: string;
  metadata?: Record<string, unknown>;
};

export type ProviderMessage = {
  id: string;
  sender: string;
  body: string;
  receivedAt: string;
  otpCode?: string | null;
};

export type ProviderRental = {
  id: string;
  phoneNumber: string;
  status: "pending" | "active" | "expired" | "cancelled" | "failed";
  startsAt: string;
  endsAt: string;
  capabilities: NumberCapabilityKey[];
  metadata?: Record<string, unknown>;
};

export type CreateActivationInput = {
  serviceKey: string;
  countryCode: string;
  externalOfferId: string;
  idempotencyKey: string;
};

export type RentNumberInput = {
  countryCode: string;
  externalOfferId: string;
  durationDays: number;
  idempotencyKey: string;
};

export type AvailableProductsInput = {
  mode?: NumberMode;
  serviceKey?: string;
  countryCode?: string;
};

export interface NumberProvider {
  readonly id: string;
  readonly name: string;
  readonly mode: "sandbox" | "live" | "unconfigured";
  getCapabilities(): Promise<ProviderCapabilities>;
  getServices(): Promise<ProviderService[]>;
  getCountries(): Promise<ProviderCountry[]>;
  getAvailableProducts(input?: AvailableProductsInput): Promise<ProviderOffer[]>;
  createActivation(input: CreateActivationInput): Promise<ProviderActivation>;
  getActivationStatus(providerActivationId: string): Promise<ProviderActivation>;
  getMessages(providerActivationId: string): Promise<ProviderMessage[]>;
  cancelActivation(providerActivationId: string): Promise<void>;
  rentNumber(input: RentNumberInput): Promise<ProviderRental>;
  getRentalStatus(providerRentalId: string): Promise<ProviderRental>;
  renewRental(providerRentalId: string, durationDays: number): Promise<ProviderRental>;
  releaseNumber(providerRentalId: string): Promise<void>;
}
