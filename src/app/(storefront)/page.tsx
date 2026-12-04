import Link from "next/link";
import { Search, ArrowRight, Globe, Gift, Phone, ChevronRight } from "lucide-react";
import { getCountriesWithEsims, esimProducts, numberProducts } from "@/lib/mock/catalogue";
import { formatMoney } from "@/lib/utils";
import { DestinationsForYou } from "@/components/home/destinations-for-you";

export default function HomePage() {
  const countries = getCountriesWithEsims();
  const popular = esimProducts.filter((p) => p.popular).slice(0, 3);
  const numbers = numberProducts.slice(0, 1);
  const cheapest = countries.reduce((min, c) => (c.fromMinor < min.fromMinor ? c : min), countries[0]);

  return (
    <div>
      <section className="hero-surface border-b border-border">
        <div className="container-page pb-6 pt-5">
          <div className="mx-auto w-full max-w-[560px]">
            <div>
              <p className="text-[12px] font-medium text-subtle">Good to see you</p>
              <h1 className="mt-0.5 text-[1.6rem] font-semibold tracking-[-0.04em] text-foreground">Hi, traveler.</h1>
              <p className="mt-1 text-[13.5px] text-muted-foreground">Where are you headed next?</p>
            </div>

            <form
              action="/esims"
              className="mt-5 flex items-center gap-2 rounded-full border border-border bg-surface p-1.5 pl-4 shadow-[0_2px_10px_rgba(0,0,0,0.35)] transition-colors focus-within:border-accent-line"
            >
              <Search className="h-[18px] w-[18px] shrink-0 text-subtle" />
              <label className="min-w-0 flex-1">
                <span className="sr-only">Search destination</span>
                <input
                  name="q"
                  placeholder="Search a destination"
                  className="w-full bg-transparent text-[15px] text-foreground outline-none placeholder:text-subtle"
                />
              </label>
              <button
                type="submit"
                aria-label="Search"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-[#04120D] transition-colors hover:bg-accent-strong"
              >
                <ArrowRight className="h-[18px] w-[18px]" />
              </button>
            </form>

            <Link
              href="/esims"
              className="mt-4 block rounded-[24px] border border-accent-line bg-[linear-gradient(135deg,#0F2A23_0%,#0C1A16_52%,#123128_100%)] p-5 shadow-[0_12px_34px_rgba(0,0,0,0.4)] transition-colors hover:border-accent-strong"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-white/10 text-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]">
                <Globe className="h-5 w-5" />
              </span>
              <p className="mt-4 text-[12px] font-medium text-[#7FA096]">Travel eSIMs from</p>
              <p className="mt-0.5 text-[2.25rem] font-semibold leading-none tracking-[-0.045em] text-foreground">
                {formatMoney(cheapest.fromMinor)}
              </p>
              <p className="mt-2 text-[12px] text-[#8FA89F]">
                {cheapest.name} · {cheapest.count} plans · instant digital delivery
              </p>
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page py-7">
        <div className="mx-auto w-full max-w-[560px]">
          <DestinationsForYou countries={countries} products={esimProducts} />

          <Link
            href="/esims"
            className="relative mt-7 block overflow-hidden rounded-[24px] border border-[#4A2A33] bg-[linear-gradient(120deg,#2A161C_0%,#3A1D26_55%,#241318_100%)] p-5"
          >
            <span className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-[#F0A8B8] shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]">
              <Gift className="h-5 w-5" />
            </span>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#E39AB0]">Gift cards — coming soon</p>
            <h3 className="mt-2 max-w-[230px] text-[20px] font-semibold leading-[1.12] tracking-[-0.025em] text-[#F6E6EA]">
              Give the gift of connectivity.
            </h3>
            <p className="mt-1.5 max-w-[240px] text-[12.5px] leading-5 text-[#C99AA6]">
              Data for their next trip, delivered digitally.
            </p>
          </Link>

          <div className="mt-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-foreground">Popular eSIMs</h2>
              <Link href="/esims" className="inline-flex items-center gap-0.5 text-[13px] font-medium text-accent hover:text-accent-strong">
                See all <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {popular.map((p) => (
                <Link
                  key={p.id}
                  href={`/esims/${p.slug}`}
                  className="group flex items-center gap-3.5 rounded-[18px] border border-border bg-surface p-3.5 transition-all hover:border-accent-line"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-muted text-xl" aria-hidden="true">
                    {p.flag}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold text-foreground">{p.name}</p>
                    <p className="mt-0.5 text-[12px] text-muted-foreground">
                      {p.dataGb}GB · {p.validityDays} days · {p.kind === "voice_sms_data" ? "Voice + SMS" : "Data only"}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">{formatMoney(p.priceUsdMinor)}</p>
                    <p className="text-[11px] text-subtle">USD</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <Link
            href="/numbers"
            className="mt-3 flex items-center justify-between gap-3 rounded-[18px] border border-border bg-surface p-4 transition-colors hover:border-accent-line"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-accent-soft text-accent">
                <Phone className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-foreground">Virtual numbers</p>
                <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
                  {numbers[0].name} · {formatMoney(numbers[0].priceUsdMinor)}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-subtle" />
          </Link>
        </div>
      </section>
    </div>
  );
}
