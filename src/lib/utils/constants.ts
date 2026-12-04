export type NavItem = { label: string; href: string; icon?: string };

export const APP_NAME = "Hallo";
export const APP_DESCRIPTION =
  "Buy international eSIMs and virtual numbers in Nigeria with a secure, mobile-first experience.";

export const SUPPORT_EMAIL = "support@hallo.ng";

export const COUNTRIES = [
  { code: "US", name: "United States", flag: "🇺🇸", region: "Americas" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧", region: "Europe" },
  { code: "AE", name: "United Arab Emirates", flag: "🇦🇪", region: "Middle East" },
  { code: "TR", name: "Turkey", flag: "🇹🇷", region: "Europe" },
  { code: "CA", name: "Canada", flag: "🇨🇦", region: "Americas" },
  { code: "ZA", name: "South Africa", flag: "🇿🇦", region: "Africa" },
  { code: "FR", name: "France", flag: "🇫🇷", region: "Europe" },
  { code: "KE", name: "Kenya", flag: "🇰🇪", region: "Africa" },
] as const;
