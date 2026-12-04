import { describe, expect, it } from "vitest";
import { getEsimBySlug, searchProducts, getCountriesWithEsims } from "@/lib/mock/catalogue";

describe("mock catalogue", () => {
  it("finds product by slug", () => {
    expect(getEsimBySlug("us-5gb-30d")?.countryCode).toBe("US");
  });
  it("search returns matches", () => {
    const r = searchProducts("United Kingdom");
    expect(r.esims.length).toBeGreaterThan(0);
  });
  it("aggregates countries", () => {
    expect(getCountriesWithEsims().some((c) => c.code === "US")).toBe(true);
  });
});
