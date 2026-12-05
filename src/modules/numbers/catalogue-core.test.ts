import { describe, expect, it } from "vitest";
import {
  buildNumberCatalogue,
  capabilityLabels,
  filterOffers,
} from "@/modules/numbers/catalogue-core";
import { SandboxNumberProvider } from "@/modules/numbers/provider/sandbox";

describe("number catalogue", () => {
  const provider = new SandboxNumberProvider();

  it("aggregates services, countries, and provider mode", async () => {
    const catalogue = await buildNumberCatalogue(provider);
    expect(catalogue.mode).toBe("sandbox");
    expect(catalogue.services.map((service) => service.key)).toContain("whatsapp");
    expect(catalogue.countries.map((country) => country.code)).toContain("GB");
    expect(catalogue.offers.length).toBeGreaterThan(0);
  });

  it("reports the cheapest offer per service and country", async () => {
    const catalogue = await buildNumberCatalogue(provider);
    const whatsapp = catalogue.services.find((service) => service.key === "whatsapp");
    expect(whatsapp?.offerCount).toBe(4);
    expect(whatsapp?.fromPriceUsdMinor).toBe(
      Math.min(
        ...catalogue.offers
          .filter((offer) => offer.serviceKey === "whatsapp")
          .map((offer) => offer.priceUsdMinor),
      ),
    );

    const us = catalogue.countries.find((country) => country.code === "US");
    expect(us?.modes).toEqual(expect.arrayContaining(["activation", "rental"]));
    expect(us?.capabilities).toContain("incoming_voice");
  });

  it("filters offers by mode, service, and country", async () => {
    const offers = await provider.getAvailableProducts();
    expect(
      filterOffers(offers, { mode: "rental", countryCode: "US" }).every(
        (offer) => offer.mode === "rental",
      ),
    ).toBe(true);
    expect(filterOffers(offers, { serviceKey: "telegram", countryCode: "DE" })).toHaveLength(1);
  });

  it("maps capability labels", () => {
    expect(capabilityLabels(["incoming_sms", "incoming_voice"])).toEqual([
      "Incoming SMS",
      "Incoming calls",
    ]);
  });

  it("returns an empty catalogue when the provider is unconfigured", async () => {
    const { NotConfiguredNumberProvider } =
      await import("@/modules/numbers/provider/not-configured");
    const catalogue = await buildNumberCatalogue(new NotConfiguredNumberProvider());
    expect(catalogue.mode).toBe("unconfigured");
    expect(catalogue.offers).toHaveLength(0);
    expect(catalogue.services).toHaveLength(0);
  });
});
