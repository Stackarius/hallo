import type {
  NumberCapabilityKey,
  NumberMode,
  NumberProvider,
  ProviderOffer,
} from "./provider/types";
import { NUMBER_CAPABILITY_LABELS } from "./provider/types";

export type CatalogueService = {
  key: string;
  name: string;
  icon?: string;
  offerCount: number;
  fromPriceUsdMinor: number | null;
};

export type CatalogueCountry = {
  code: string;
  name: string;
  flag?: string;
  dialCode?: string;
  capabilities: NumberCapabilityKey[];
  offerCount: number;
  fromPriceUsdMinor: number | null;
  modes: NumberMode[];
};

export type NumberCatalogue = {
  providerId: string;
  providerName: string;
  mode: NumberProvider["mode"] | "sandbox" | "live" | "unconfigured";
  services: CatalogueService[];
  countries: CatalogueCountry[];
  offers: ProviderOffer[];
};

export function capabilityLabels(capabilities: NumberCapabilityKey[]) {
  return capabilities.map((capability) => NUMBER_CAPABILITY_LABELS[capability] ?? capability);
}

export async function buildNumberCatalogue(provider: NumberProvider): Promise<NumberCatalogue> {
  const [capabilities, offers] = await Promise.all([
    provider.getCapabilities(),
    provider.getAvailableProducts(),
  ]);

  const iconByService = new Map(
    capabilities.services.map((service) => [service.key, service.icon]),
  );
  const nameByService = new Map(
    capabilities.services.map((service) => [service.key, service.name]),
  );

  const services = new Map<string, CatalogueService>();
  const countries = new Map<string, CatalogueCountry>();

  for (const offer of offers) {
    if (offer.mode === "activation" && offer.serviceKey) {
      const existing = services.get(offer.serviceKey);
      if (existing) {
        existing.offerCount += 1;
        existing.fromPriceUsdMinor =
          existing.fromPriceUsdMinor === null
            ? offer.priceUsdMinor
            : Math.min(existing.fromPriceUsdMinor, offer.priceUsdMinor);
      } else {
        services.set(offer.serviceKey, {
          key: offer.serviceKey,
          name: offer.serviceName ?? nameByService.get(offer.serviceKey) ?? offer.serviceKey,
          icon: iconByService.get(offer.serviceKey),
          offerCount: 1,
          fromPriceUsdMinor: offer.priceUsdMinor,
        });
      }
    }

    const country = countries.get(offer.countryCode);
    if (country) {
      country.offerCount += 1;
      country.fromPriceUsdMinor =
        country.fromPriceUsdMinor === null
          ? offer.priceUsdMinor
          : Math.min(country.fromPriceUsdMinor, offer.priceUsdMinor);
      if (!country.modes.includes(offer.mode)) country.modes.push(offer.mode);
      for (const capability of offer.capabilities) {
        if (!country.capabilities.includes(capability)) country.capabilities.push(capability);
      }
    } else {
      countries.set(offer.countryCode, {
        code: offer.countryCode,
        name: offer.countryName,
        flag: offer.flag,
        capabilities: [...offer.capabilities],
        offerCount: 1,
        fromPriceUsdMinor: offer.priceUsdMinor,
        modes: [offer.mode],
      });
    }
  }

  return {
    providerId: provider.id,
    providerName: provider.name,
    mode: provider.mode,
    services: Array.from(services.values()).sort((a, b) => a.name.localeCompare(b.name)),
    countries: Array.from(countries.values()).sort((a, b) => a.name.localeCompare(b.name)),
    offers,
  };
}

export function filterOffers(
  offers: ProviderOffer[],
  filter: { mode?: NumberMode; serviceKey?: string; countryCode?: string },
) {
  return offers.filter((offer) => {
    if (filter.mode && offer.mode !== filter.mode) return false;
    if (filter.serviceKey && offer.serviceKey !== filter.serviceKey) return false;
    if (filter.countryCode && offer.countryCode !== filter.countryCode) return false;
    return true;
  });
}
