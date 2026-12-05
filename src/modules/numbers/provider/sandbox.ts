import { ProviderError } from "./errors";
import type {
  AvailableProductsInput,
  CreateActivationInput,
  NumberCapabilityKey,
  NumberProvider,
  ProviderActivation,
  ProviderCapabilities,
  ProviderCountry,
  ProviderMessage,
  ProviderOffer,
  ProviderRental,
  ProviderService,
  RentNumberInput,
} from "./types";

const COUNTRIES: ProviderCountry[] = [
  {
    code: "US",
    name: "United States",
    flag: "🇺🇸",
    dialCode: "+1",
    capabilities: ["incoming_sms", "incoming_voice"],
  },
  {
    code: "GB",
    name: "United Kingdom",
    flag: "🇬🇧",
    dialCode: "+44",
    capabilities: ["incoming_sms", "incoming_voice"],
  },
  {
    code: "CA",
    name: "Canada",
    flag: "🇨🇦",
    dialCode: "+1",
    capabilities: ["incoming_sms", "incoming_voice"],
  },
  { code: "NG", name: "Nigeria", flag: "🇳🇬", dialCode: "+234", capabilities: ["incoming_sms"] },
  { code: "DE", name: "Germany", flag: "🇩🇪", dialCode: "+49", capabilities: ["incoming_sms"] },
  { code: "FR", name: "France", flag: "🇫🇷", dialCode: "+33", capabilities: ["incoming_sms"] },
];

const SERVICES: (ProviderService & { countries: string[]; basePriceMinor: number })[] = [
  {
    key: "whatsapp",
    name: "WhatsApp",
    icon: "message-circle",
    countries: ["US", "GB", "CA", "NG"],
    basePriceMinor: 520,
  },
  {
    key: "telegram",
    name: "Telegram",
    icon: "send",
    countries: ["US", "GB", "CA", "NG", "DE"],
    basePriceMinor: 480,
  },
  {
    key: "instagram",
    name: "Instagram",
    icon: "instagram",
    countries: ["US", "GB", "CA"],
    basePriceMinor: 560,
  },
  {
    key: "facebook",
    name: "Facebook",
    icon: "facebook",
    countries: ["US", "GB"],
    basePriceMinor: 540,
  },
  {
    key: "tiktok",
    name: "TikTok",
    icon: "music",
    countries: ["US", "GB", "DE"],
    basePriceMinor: 600,
  },
  {
    key: "google",
    name: "Google",
    icon: "search",
    countries: ["US", "GB", "CA", "NG", "DE", "FR"],
    basePriceMinor: 500,
  },
];

const RENTAL_DURATIONS = [7, 30];

const VOICE_COUNTRIES = new Set(["US", "GB", "CA"]);

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function hashOtp(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return String(100000 + (hash % 900000));
}

type StoredActivation = {
  id: string;
  phoneNumber: string;
  status: ProviderActivation["status"];
  createdAtMs: number;
  expiresAtMs: number;
  serviceKey: string;
  serviceName: string;
  createdAt: string;
};

type StoredRental = {
  id: string;
  phoneNumber: string;
  status: ProviderRental["status"];
  createdAtMs: number;
  startsAt: string;
  endsAtMs: number;
  capabilities: NumberCapabilityKey[];
};

export type SandboxProviderOptions = {
  now?: () => number;
  otpDelayMs?: number;
};

export class SandboxNumberProvider implements NumberProvider {
  readonly id = "sandbox";
  readonly name = "Hallo Sandbox Numbers";
  readonly mode = "sandbox" as const;

  private readonly now: () => number;
  private readonly otpDelayMs: number;
  private readonly activations = new Map<string, StoredActivation>();
  private readonly activationsByKey = new Map<string, string>();
  private readonly rentals = new Map<string, StoredRental>();
  private readonly rentalsByKey = new Map<string, string>();
  private counter = 0;

  constructor(options: SandboxProviderOptions = {}) {
    this.now = options.now ?? (() => Date.now());
    this.otpDelayMs = options.otpDelayMs ?? 0;
  }

  private nextPhone(countryCode: string) {
    const country = COUNTRIES.find((c) => c.code === countryCode);
    this.counter += 1;
    const suffix = String(1000 + (this.counter % 9000));
    return `${country?.dialCode ?? "+1"} 555 ${suffix}`;
  }

  async getCapabilities(): Promise<ProviderCapabilities> {
    return {
      modes: { activation: true, rental: true },
      capabilities: ["sms_activation", "number_rental", "incoming_sms", "incoming_voice"],
      services: SERVICES.map(({ key, name, icon }) => ({ key, name, icon })),
      countries: clone(COUNTRIES),
    };
  }

  async getServices(): Promise<ProviderService[]> {
    return SERVICES.map(({ key, name, icon }) => ({ key, name, icon }));
  }

  async getCountries(): Promise<ProviderCountry[]> {
    return clone(COUNTRIES);
  }

  private buildOffers(): ProviderOffer[] {
    const offers: ProviderOffer[] = [];
    SERVICES.forEach((service, serviceIndex) => {
      service.countries.forEach((countryCode) => {
        const country = COUNTRIES.find((c) => c.code === countryCode);
        if (!country) return;
        const countryIndex = COUNTRIES.findIndex((c) => c.code === countryCode);
        const price = service.basePriceMinor + serviceIndex * 25 + Math.max(0, countryIndex) * 40;
        offers.push({
          externalId: `sbx_act_${service.key}_${countryCode.toLowerCase()}`,
          slug: `activation-${service.key}-${countryCode.toLowerCase()}`,
          mode: "activation",
          serviceKey: service.key,
          serviceName: service.name,
          countryCode,
          countryName: country.name,
          flag: country.flag,
          activationTtlMinutes: 20,
          capabilities: ["sms_activation", "incoming_sms"],
          priceUsdMinor: price,
          providerCostUsdMinor: Math.round(price * 0.6),
          currency: "USD",
        });
      });
    });

    COUNTRIES.forEach((country, countryIndex) => {
      RENTAL_DURATIONS.forEach((days) => {
        const base = days === 7 ? 900 : 1500;
        const price = base + countryIndex * (days === 7 ? 100 : 150);
        const capabilities: NumberCapabilityKey[] = ["number_rental", "incoming_sms"];
        if (VOICE_COUNTRIES.has(country.code)) capabilities.push("incoming_voice");
        offers.push({
          externalId: `sbx_rent_${country.code.toLowerCase()}_${days}d`,
          slug: `rental-${country.code.toLowerCase()}-${days}d`,
          mode: "rental",
          countryCode: country.code,
          countryName: country.name,
          flag: country.flag,
          rentalDays: days,
          capabilities,
          priceUsdMinor: price,
          providerCostUsdMinor: Math.round(price * 0.65),
          currency: "USD",
        });
      });
    });

    return offers;
  }

  async getAvailableProducts(input: AvailableProductsInput = {}): Promise<ProviderOffer[]> {
    const offers = this.buildOffers();
    return offers.filter((offer) => {
      if (input.mode && offer.mode !== input.mode) return false;
      if (input.serviceKey && offer.serviceKey !== input.serviceKey) return false;
      if (input.countryCode && offer.countryCode !== input.countryCode) return false;
      return true;
    });
  }

  async createActivation(input: CreateActivationInput): Promise<ProviderActivation> {
    const existingId = this.activationsByKey.get(input.idempotencyKey);
    if (existingId) {
      return this.getActivationStatus(existingId);
    }

    const offer = this.buildOffers().find(
      (o) => o.mode === "activation" && o.externalId === input.externalOfferId,
    );
    if (
      !offer ||
      offer.serviceKey !== input.serviceKey ||
      offer.countryCode !== input.countryCode
    ) {
      throw new ProviderError(
        "invalid_request",
        "The requested activation offer is not available.",
      );
    }

    this.counter += 1;
    const nowMs = this.now();
    const id = `sbx_act_${this.counter}`;
    const ttlMinutes = offer.activationTtlMinutes ?? 20;
    const stored: StoredActivation = {
      id,
      phoneNumber: this.nextPhone(input.countryCode),
      status: "active",
      createdAtMs: nowMs,
      expiresAtMs: nowMs + ttlMinutes * 60_000,
      serviceKey: offer.serviceKey ?? input.serviceKey,
      serviceName: offer.serviceName ?? offer.serviceKey ?? "verification",
      createdAt: new Date(nowMs).toISOString(),
    };
    this.activations.set(id, stored);
    this.activationsByKey.set(input.idempotencyKey, id);

    return this.toActivation(stored, nowMs);
  }

  private toActivation(stored: StoredActivation, nowMs: number): ProviderActivation {
    const expired = stored.status === "active" && nowMs >= stored.expiresAtMs;
    if (expired) stored.status = "expired";
    return {
      id: stored.id,
      phoneNumber: stored.phoneNumber,
      status: stored.status,
      otpCode: null,
      expiresAt: new Date(stored.expiresAtMs).toISOString(),
      createdAt: stored.createdAt,
    };
  }

  private requireActivation(id: string, nowMs: number) {
    const stored = this.activations.get(id);
    if (!stored) throw new ProviderError("not_found", "Activation not found at provider.");
    if (stored.status === "active" && nowMs >= stored.expiresAtMs) stored.status = "expired";
    return stored;
  }

  async getActivationStatus(providerActivationId: string): Promise<ProviderActivation> {
    const nowMs = this.now();
    const stored = this.requireActivation(providerActivationId, nowMs);
    return this.toActivation(stored, nowMs);
  }

  async getMessages(providerActivationId: string): Promise<ProviderMessage[]> {
    const nowMs = this.now();
    const stored = this.requireActivation(providerActivationId, nowMs);
    if (stored.status !== "active") return [];
    if (nowMs - stored.createdAtMs < this.otpDelayMs) return [];

    const otp = hashOtp(stored.id);
    return [
      {
        id: `sbx_msg_${stored.id}`,
        sender: stored.serviceName,
        body: `${otp} is your ${stored.serviceName} verification code. Do not share it with anyone.`,
        receivedAt: new Date(stored.createdAtMs + this.otpDelayMs).toISOString(),
        otpCode: otp,
      },
    ];
  }

  async cancelActivation(providerActivationId: string): Promise<void> {
    const stored = this.requireActivation(providerActivationId, this.now());
    if (stored.status === "active") stored.status = "cancelled";
  }

  async rentNumber(input: RentNumberInput): Promise<ProviderRental> {
    const existingId = this.rentalsByKey.get(input.idempotencyKey);
    if (existingId) {
      return this.getRentalStatus(existingId);
    }

    const offer = this.buildOffers().find(
      (o) => o.mode === "rental" && o.externalId === input.externalOfferId,
    );
    if (!offer || offer.countryCode !== input.countryCode) {
      throw new ProviderError("invalid_request", "The requested rental offer is not available.");
    }

    this.counter += 1;
    const nowMs = this.now();
    const id = `sbx_rent_${this.counter}`;
    const capabilities: NumberCapabilityKey[] = ["number_rental", "incoming_sms"];
    if (VOICE_COUNTRIES.has(input.countryCode)) capabilities.push("incoming_voice");

    const stored: StoredRental = {
      id,
      phoneNumber: this.nextPhone(input.countryCode),
      status: "active",
      createdAtMs: nowMs,
      startsAt: new Date(nowMs).toISOString(),
      endsAtMs: nowMs + input.durationDays * 24 * 60 * 60 * 1000,
      capabilities,
    };
    this.rentals.set(id, stored);
    this.rentalsByKey.set(input.idempotencyKey, id);

    return this.toRental(stored, nowMs);
  }

  private toRental(stored: StoredRental, nowMs: number): ProviderRental {
    if (stored.status === "active" && nowMs >= stored.endsAtMs) stored.status = "expired";
    return {
      id: stored.id,
      phoneNumber: stored.phoneNumber,
      status: stored.status,
      startsAt: stored.startsAt,
      endsAt: new Date(stored.endsAtMs).toISOString(),
      capabilities: [...stored.capabilities],
    };
  }

  private requireRental(id: string) {
    const stored = this.rentals.get(id);
    if (!stored) throw new ProviderError("not_found", "Rental not found at provider.");
    return stored;
  }

  async getRentalStatus(providerRentalId: string): Promise<ProviderRental> {
    const nowMs = this.now();
    return this.toRental(this.requireRental(providerRentalId), nowMs);
  }

  async renewRental(providerRentalId: string, durationDays: number): Promise<ProviderRental> {
    const nowMs = this.now();
    const stored = this.requireRental(providerRentalId);
    if (stored.status === "cancelled" || stored.status === "failed") {
      throw new ProviderError("invalid_request", "This rental can no longer be renewed.");
    }
    const baseMs = Math.max(nowMs, stored.endsAtMs);
    stored.endsAtMs = baseMs + durationDays * 24 * 60 * 60 * 1000;
    stored.status = "active";
    return this.toRental(stored, nowMs);
  }

  async releaseNumber(providerRentalId: string): Promise<void> {
    const stored = this.requireRental(providerRentalId);
    stored.status = "cancelled";
  }

  reset() {
    this.activations.clear();
    this.activationsByKey.clear();
    this.rentals.clear();
    this.rentalsByKey.clear();
    this.counter = 0;
  }
}

export const sandboxServices = SERVICES.map(({ key, name, icon }) => ({ key, name, icon }));
export const sandboxCountries = COUNTRIES;
export { RENTAL_DURATIONS };
