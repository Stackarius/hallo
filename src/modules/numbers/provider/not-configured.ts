import { ProviderError } from "./errors";
import type {
  NumberProvider,
  ProviderActivation,
  ProviderCapabilities,
  ProviderCountry,
  ProviderMessage,
  ProviderOffer,
  ProviderRental,
  ProviderService,
} from "./types";

const EMPTY_CAPABILITIES: ProviderCapabilities = {
  modes: { activation: false, rental: false },
  capabilities: [],
  services: [],
  countries: [],
};

function notConfigured(): never {
  throw new ProviderError(
    "not_configured",
    "No number provider is configured. Set NUMBER_PROVIDER and provider credentials, or use NUMBER_PROVIDER=sandbox for local testing.",
  );
}

export class NotConfiguredNumberProvider implements NumberProvider {
  readonly id = "not_configured";
  readonly name = "No number provider";
  readonly mode = "unconfigured" as const;

  async getCapabilities(): Promise<ProviderCapabilities> {
    return EMPTY_CAPABILITIES;
  }

  async getServices(): Promise<ProviderService[]> {
    return [];
  }

  async getCountries(): Promise<ProviderCountry[]> {
    return [];
  }

  async getAvailableProducts(): Promise<ProviderOffer[]> {
    return [];
  }

  async createActivation(): Promise<ProviderActivation> {
    return notConfigured();
  }

  async getActivationStatus(): Promise<ProviderActivation> {
    return notConfigured();
  }

  async getMessages(): Promise<ProviderMessage[]> {
    return notConfigured();
  }

  async cancelActivation(): Promise<void> {
    return notConfigured();
  }

  async rentNumber(): Promise<ProviderRental> {
    return notConfigured();
  }

  async getRentalStatus(): Promise<ProviderRental> {
    return notConfigured();
  }

  async renewRental(): Promise<ProviderRental> {
    return notConfigured();
  }

  async releaseNumber(): Promise<void> {
    return notConfigured();
  }
}
