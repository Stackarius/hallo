import { formatMoney } from "@/lib/utils";

const DEFAULT_USD_TO_NGN = 1600;

const rawRate = Number(process.env.NEXT_PUBLIC_FX_USD_NGN);
export const USD_TO_NGN =
  Number.isFinite(rawRate) && rawRate > 0 ? rawRate : DEFAULT_USD_TO_NGN;

export function usdMinorToNgnMinor(usdMinor: number) {
  return Math.round(usdMinor * USD_TO_NGN);
}

export function formatNgn(usdMinor: number) {
  return formatMoney(usdMinorToNgnMinor(usdMinor), "NGN", "en-NG");
}
