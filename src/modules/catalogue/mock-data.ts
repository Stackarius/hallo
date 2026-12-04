export type EsimProduct = {
  id: string;
  slug: string;
  name: string;
  countryCode: string;
  countryName: string;
  flag: string;
  region: string;
  kind: "data" | "voice_sms_data";
  dataGb: number;
  validityDays: number;
  voiceMinutes?: number;
  smsCount?: number;
  priceUsdMinor: number;
  providerLabel: string;
  popular?: boolean;
  description: string;
  features: string[];
};

export type NumberProduct = {
  id: string;
  slug: string;
  name: string;
  countryCode: string;
  countryName: string;
  flag: string;
  type: "sms" | "voice_sms" | "otp_temp";
  rentalMode: "temporary" | "dedicated";
  priceUsdMinor: number;
  periodLabel: string;
  providerLabel: string;
  description: string;
  capabilities: string[];
};

export const esimProducts: EsimProduct[] = [
  { id: "esim-us-5", slug: "us-5gb-30d", name: "United States 5GB", countryCode: "US", countryName: "United States", flag: "🇺🇸", region: "Americas", kind: "data", dataGb: 5, validityDays: 30, priceUsdMinor: 1200, providerLabel: "Provider A", popular: true, description: "Reliable data for travel, maps, messaging, and work across the United States.", features: ["Instant QR delivery", "5G where available", "Hotspot supported", "No physical SIM"] },
  { id: "esim-us-10", slug: "us-10gb-30d", name: "United States 10GB", countryCode: "US", countryName: "United States", flag: "🇺🇸", region: "Americas", kind: "data", dataGb: 10, validityDays: 30, priceUsdMinor: 2100, providerLabel: "Provider A", description: "More data for longer stays and heavier usage.", features: ["Instant QR delivery", "5G where available", "Hotspot supported", "No physical SIM"] },
  { id: "esim-gb-5", slug: "uk-5gb-30d", name: "United Kingdom 5GB", countryCode: "GB", countryName: "United Kingdom", flag: "🇬🇧", region: "Europe", kind: "voice_sms_data", dataGb: 5, validityDays: 30, voiceMinutes: 100, smsCount: 50, priceUsdMinor: 1650, providerLabel: "Provider B", popular: true, description: "Stay connected in the UK with data, calls, and SMS in one package.", features: ["Voice + SMS + Data", "Instant activation details", "UK number capability (provider-dependent)", "Support via dashboard"] },
  { id: "esim-ae-3", slug: "uae-3gb-14d", name: "UAE 3GB", countryCode: "AE", countryName: "United Arab Emirates", flag: "🇦🇪", region: "Middle East", kind: "data", dataGb: 3, validityDays: 14, priceUsdMinor: 1400, providerLabel: "Provider A", description: "A practical package for short business or leisure trips to the UAE.", features: ["Fast setup", "No roaming surprises", "Mobile-first QR setup", "Coverage across UAE"] },
  { id: "esim-tr-10", slug: "turkey-10gb-30d", name: "Turkey 10GB", countryCode: "TR", countryName: "Turkey", flag: "🇹🇷", region: "Europe", kind: "data", dataGb: 10, validityDays: 30, priceUsdMinor: 1800, providerLabel: "Provider C", description: "Generous data for travel across Turkey.", features: ["Instant delivery", "Hotspot supported", "Easy install guide", "No physical SIM"] },
  { id: "esim-ca-5", slug: "canada-5gb-30d", name: "Canada 5GB", countryCode: "CA", countryName: "Canada", flag: "🇨🇦", region: "Americas", kind: "data", dataGb: 5, validityDays: 30, priceUsdMinor: 1350, providerLabel: "Provider A", description: " dependable data for Canada trips.", features: ["Instant QR delivery", "Nationwide coverage", "Hotspot supported", "No physical SIM"] },
  { id: "esim-za-2", slug: "south-africa-2gb-14d", name: "South Africa 2GB", countryCode: "ZA", countryName: "South Africa", flag: "🇿🇦", region: "Africa", kind: "data", dataGb: 2, validityDays: 14, priceUsdMinor: 900, providerLabel: "Provider B", description: "Affordable data for staying connected in South Africa.", features: ["Quick activation", "Clear validity window", "Mobile setup", "Support available"] },
  { id: "esim-fr-5", slug: "france-5gb-30d", name: "France 5GB", countryCode: "FR", countryName: "France", flag: "🇫🇷", region: "Europe", kind: "data", dataGb: 5, validityDays: 30, priceUsdMinor: 1250, providerLabel: "Provider C", description: "Smooth connectivity for France travel.", features: ["Instant delivery", "Hotspot supported", "4G/5G where available", "No physical SIM"] },
];

export const numberProducts: NumberProduct[] = [
  { id: "num-us-sms", slug: "us-sms-temporary", name: "US SMS Number", countryCode: "US", countryName: "United States", flag: "🇺🇸", type: "sms", rentalMode: "temporary", priceUsdMinor: 450, periodLabel: "15-30 min window", providerLabel: "Provider N1", description: "Receive SMS verifications with a temporary US number. Availability depends on provider stock.", capabilities: ["SMS receiving", "Temporary use", "Provider-dependent availability"] },
  { id: "num-uk-dedicated", slug: "uk-dedicated-voice-sms", name: "UK Dedicated Number", countryCode: "GB", countryName: "United Kingdom", flag: "🇬🇧", type: "voice_sms", rentalMode: "dedicated", priceUsdMinor: 1500, periodLabel: "30 days", providerLabel: "Provider N2", description: "A dedicated UK number for receiving calls and SMS where supported.", capabilities: ["Incoming calls (where supported)", "SMS receiving", "Dedicated rental"] },
  { id: "num-ca-sms", slug: "ca-sms-temporary", name: "Canada SMS Number", countryCode: "CA", countryName: "Canada", flag: "🇨🇦", type: "sms", rentalMode: "temporary", priceUsdMinor: 500, periodLabel: "15-30 min window", providerLabel: "Provider N1", description: "Temporary Canadian number for SMS verification workflows.", capabilities: ["SMS receiving", "Temporary use", "Fast issue (when available)"] },
  { id: "num-ae-otp", slug: "uae-otp-temporary", name: "UAE OTP Number", countryCode: "AE", countryName: "United Arab Emirates", flag: "🇦🇪", type: "otp_temp", rentalMode: "temporary", priceUsdMinor: 600, periodLabel: "Single OTP window", providerLabel: "Provider N1", description: "Short-lived number for one-time verification needs.", capabilities: ["OTP-focused", "Temporary", "No voice"] },
];

export function getEsimBySlug(slug: string) {
  return esimProducts.find((p) => p.slug === slug);
}
export function getEsimsByCountry(code: string) {
  return esimProducts.filter((p) => p.countryCode.toLowerCase() === code.toLowerCase());
}
export function getNumberBySlug(slug: string) {
  return numberProducts.find((p) => p.slug === slug);
}
export function getCountriesWithEsims() {
  const map = new Map<string, { code: string; name: string; flag: string; region: string; count: number; fromMinor: number }>();
  for (const p of esimProducts) {
    const existing = map.get(p.countryCode);
    if (!existing) map.set(p.countryCode, { code: p.countryCode, name: p.countryName, flag: p.flag, region: p.region, count: 1, fromMinor: p.priceUsdMinor });
    else { existing.count += 1; existing.fromMinor = Math.min(existing.fromMinor, p.priceUsdMinor); }
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}
export function searchProducts(q: string) {
  const query = q.trim().toLowerCase();
  if (!query) return { esims: [], numbers: [] };
  const esims = esimProducts.filter((p) => [p.name, p.countryName, p.countryCode, p.region, p.kind].join(" ").toLowerCase().includes(query));
  const numbers = numberProducts.filter((p) => [p.name, p.countryName, p.countryCode, p.type].join(" ").toLowerCase().includes(query));
  return { esims, numbers };
}
