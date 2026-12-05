import { describe, expect, it } from "vitest";
import { getEsimBySlug, getNumberBySlug, searchProducts, getCountriesWithEsims } from "@/lib/mock/catalogue";

describe("mock catalogue", () => {
  it("finds product by slug", () => {
    expect(getEsimBySlug("us-5gb-30d")?.countryCode).toBe("US");
  });
  it("finds number by slug", () => {
    expect(getNumberBySlug("uk-dedicated-voice-sms")?.type).toBe("voice_sms");
  });
  it("search returns matches", () => {
    const r = searchProducts("United Kingdom");
    expect(r.esims.length).toBeGreaterThan(0);
  });
  it("search returns number matches", () => {
    expect(searchProducts("SMS").numbers.length).toBeGreaterThan(0);
  });
  it("aggregates countries", () => {
    expect(getCountriesWithEsims().some((c) => c.code === "US")).toBe(true);
  });
});
