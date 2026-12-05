import "server-only";
import { io } from "next/cache";
import { getNumberProvider } from "./provider/registry";
import { buildNumberCatalogue, type NumberCatalogue } from "./catalogue-core";
import type { ProviderOffer } from "./provider/types";

export * from "./catalogue-core";

export async function getNumberCatalogue(): Promise<NumberCatalogue> {
  await io();
  return buildNumberCatalogue(getNumberProvider());
}

export async function getNumberOffer(slug: string): Promise<ProviderOffer | null> {
  const catalogue = await getNumberCatalogue();
  return catalogue.offers.find((offer) => offer.slug === slug) ?? null;
}
