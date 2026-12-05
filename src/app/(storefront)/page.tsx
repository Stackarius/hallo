import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Banknote,
  ChevronRight,
  Globe,
  Inbox,
  MapPin,
  MessageSquare,
  Phone,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { getServerSession } from "@/lib/auth";
import { esimProducts, getCountriesWithEsims } from "@/lib/mock/catalogue";
import { formatNgn } from "@/lib/currency";
import { cn } from "@/lib/utils";

export const instant = false;

type Country = ReturnType<typeof getCountriesWithEsims>[number];

function flagFor(code: string) {
  if (!/^[A-Za-z]{2}$/.test(code)) return "🌐";
  return code.toUpperCase().replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
}

const qrPattern = [
  1, 1, 1, 0, 1,
  1, 0, 1, 0, 1,
  1, 1, 1, 0, 0,
  0, 0, 0, 1, 1,
  1, 0, 1, 1, 0,
];

export default async function HomePage() {
  const session = await getServerSession();
  if (session?.user) redirect("/account");

  const countries = getCountriesWithEsims();
  const byCode = new Map(countries.map((country) => [country.code, country]));
  const featured = ["US", "GB", "CA", "AE", "FR", "TR"]
    .map((code) => byCode.get(code))
    .filter((country): country is Country => Boolean(country));
  const popular = [...esimProducts.filter((product) => product.popular), ...esimProducts]
    .filter((product, index, list) => list.findIndex((item) => item.id === product.id) === index)
    .slice(0, 3);
  const cheapest = countries.reduce(
    (min, country) => (country.fromMinor < min.fromMinor ? country : min),
    countries[0],
  );

  return (
    <div className="landing-light pb-14">
      <section className="relative overflow-hidden border-b border-border">
        <div className="landing-dots absolute inset-0 opacity-60" aria-hidden="true" />
        <div
          className="absolute -top-32 left-1/2 h-[26rem] w-[46rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(11,122,92,0.16),transparent)] blur-2xl"
          aria-hidden="true"
        />
        <div className="container-page relative pb-10 pt-12 sm:pb-16 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-accent">
              Connectivity, priced in Naira
            </p>
            <h1 className="mt-4 text-balance text-[2.7rem] font-semibold leading-[1.01] tracking-[-0.055em] text-foreground sm:text-[4.3rem]">
              Stay connected
              <br />
              <span className="text-accent">wherever you land.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-balance text-[15px] leading-7 text-muted-foreground">
              Travel eSIMs and private virtual numbers, priced in Naira. Instant delivery, clear
              validity, and a private inbox for every code.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
              <Link
                href="/esims"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#0D1512] px-6 text-[14px] font-semibold text-white shadow-[0_12px_28px_rgba(13,21,18,0.18)] transition-transform active:scale-[0.98]"
              >
                Browse eSIMs
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/numbers"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-6 text-[14px] font-semibold text-foreground shadow-[0_1px_2px_rgba(13,21,18,0.04)] transition-all hover:border-border-strong active:scale-[0.98]"
              >
                Get a number
              </Link>
            </div>
          </div>

          <div className="relative mx-auto mt-10 h-[300px] w-full max-w-4xl sm:mt-14 sm:h-[420px]">
            <div className="absolute left-1/2 top-1/2 h-[250px] w-[250px] -translate-x-1/2 -translate-y-1/2 sm:h-[350px] sm:w-[350px]">
              <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_28%,#9BF3D0_0%,#3ED3A3_24%,#0B7A5C_56%,#08251D_84%)] shadow-[0_30px_90px_rgba(11,122,92,0.35)]" />
              <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_210deg_at_50%_50%,transparent_0deg,rgba(255,255,255,0.3)_45deg,transparent_105deg,rgba(255,255,255,0.08)_180deg,transparent_245deg,rgba(255,255,255,0.22)_305deg,transparent_360deg)] mix-blend-screen" />
              <div className="absolute inset-[11%] rounded-full border border-white/20" />
              <div className="absolute inset-[23%] rounded-full border border-white/15" />
              <div className="absolute inset-[35%] rounded-full border border-white/10" />
              <div className="absolute inset-[7%] rounded-full bg-[radial-gradient(circle_at_62%_18%,rgba(255,255,255,0.38),transparent_42%)]" />
            </div>
            <div className="absolute left-1/2 top-1/2 h-[292px] w-[292px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-accent/30 sm:h-[410px] sm:w-[410px]" />
            <div className="absolute left-1/2 top-1/2 h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/10 sm:h-[470px] sm:w-[470px]" />

            <div className="absolute left-0 top-2 w-[152px] -rotate-3 rounded-2xl border border-border bg-surface p-3 shadow-[0_16px_40px_rgba(13,21,18,0.12)] sm:left-4 sm:top-10 sm:w-[190px] sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-subtle">
                  Your eSIM
                </span>
                <span className="rounded-md bg-accent-soft px-1.5 py-0.5 text-[8px] font-semibold text-accent">
                  Active
                </span>
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <span className="text-lg" aria-hidden="true">🇺🇸</span>
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-semibold text-foreground">United States</p>
                  <p className="text-[9.5px] text-muted-foreground">5 GB · 30 days</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-border pt-2">
                <span className="text-[9px] text-subtle">Data left</span>
                <span className="text-[10px] font-semibold text-foreground">4.8 GB</span>
              </div>
            </div>

            <div className="absolute right-0 top-8 hidden w-[172px] rotate-2 rounded-2xl border border-border bg-surface p-3.5 shadow-[0_16px_40px_rgba(13,21,18,0.12)] sm:block">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-subtle">
                  Coverage
                </span>
                <Globe className="h-3.5 w-3.5 text-accent" />
              </div>
              <p className="mt-2 text-[26px] font-semibold leading-none tracking-[-0.04em] text-foreground">
                {countries.length}
              </p>
              <p className="mt-1 text-[9.5px] text-muted-foreground">destinations live today</p>
              <div className="mt-3 space-y-1.5">
                {featured.slice(0, 3).map((country) => (
                  <div key={country.code} className="flex items-center justify-between text-[9.5px]">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <span aria-hidden="true">{flagFor(country.code)}</span>
                      {country.name}
                    </span>
                    <span className="font-medium text-foreground">{formatNgn(country.fromMinor)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="absolute bottom-6 left-4 hidden w-[172px] -rotate-2 rounded-2xl border border-border bg-surface p-3.5 shadow-[0_16px_40px_rgba(13,21,18,0.12)] sm:block">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-subtle">
                  Private inbox
                </span>
                <Inbox className="h-3.5 w-3.5 text-accent" />
              </div>
              <div className="mt-2.5 space-y-1.5">
                <div className="rounded-lg bg-muted px-2.5 py-2">
                  <p className="text-[8.5px] text-muted-foreground">WhatsApp</p>
                  <p className="mt-0.5 text-[10px] font-semibold text-foreground">Code 482 913</p>
                </div>
                <div className="rounded-lg bg-muted px-2.5 py-2">
                  <p className="text-[8.5px] text-muted-foreground">Telegram</p>
                  <p className="mt-0.5 text-[10px] font-semibold text-foreground">Code 771 204</p>
                </div>
              </div>
            </div>

            <div className="absolute bottom-0 right-0 w-[172px] rotate-3 rounded-2xl border border-border bg-surface p-3.5 shadow-[0_16px_40px_rgba(13,21,18,0.12)] sm:bottom-10 sm:right-6 sm:w-[196px]">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-subtle">
                  OTP received
                </span>
                <MessageSquare className="h-3.5 w-3.5 text-accent" />
              </div>
              <p className="mt-2 font-mono text-[22px] font-semibold tracking-[0.14em] text-foreground">
                482 913
              </p>
              <p className="mt-1 text-[9px] text-muted-foreground">Delivered to your private inbox</p>
            </div>
          </div>

          <div className="relative mx-auto mt-6 max-w-4xl overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_12px_34px_rgba(13,21,18,0.06)] sm:mt-8">
            <div className="grid grid-cols-2 gap-px bg-border sm:grid-cols-4">
              {[
                { icon: QrCode, label: "Instant QR delivery" },
                { icon: Banknote, label: "Naira pricing" },
                { icon: Inbox, label: "Private inbox" },
                { icon: ShieldCheck, label: "No roaming surprises" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center justify-center gap-2 bg-surface px-3 py-3.5">
                    <Icon className="h-4 w-4 shrink-0 text-accent" />
                    <span className="text-[11.5px] font-semibold text-foreground">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-10 sm:py-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="inline-flex rounded-lg bg-accent-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
              Popular right now
            </span>
            <h2 className="mt-3 text-[1.6rem] font-semibold tracking-[-0.035em] text-foreground sm:text-[2rem]">
              eSIMs for your next trip.
            </h2>
          </div>
          <Link
            href="/esims"
            className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-accent hover:text-accent-strong"
          >
            See all plans
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="-mx-5 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
          {popular.map((product) => (
            <Link
              key={product.id}
              href={`/esims/${product.slug}`}
              className="group w-[78%] shrink-0 snap-center rounded-2xl border border-border bg-surface p-4 shadow-[0_10px_30px_rgba(13,21,18,0.06)] transition-all hover:-translate-y-0.5 hover:border-accent-line hover:shadow-[0_18px_40px_rgba(13,21,18,0.10)] active:scale-[0.99] sm:w-auto"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-2xl">
                  {flagFor(product.countryCode)}
                </span>
                {product.popular ? (
                  <span className="rounded-md bg-accent-soft px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-accent">
                    Popular
                  </span>
                ) : null}
              </div>
              <p className="mt-4 text-[15px] font-semibold text-foreground">{product.name}</p>
              <p className="mt-1 text-[12px] text-muted-foreground">
                {product.dataGb} GB · {product.validityDays} days ·{" "}
                {product.kind === "voice_sms_data" ? "Voice + SMS" : "Data only"}
              </p>
              <div className="mt-4 flex items-end justify-between gap-3 border-t border-border pt-3">
                <div>
                  <p className="text-[10px] text-subtle">From</p>
                  <p className="text-[19px] font-semibold tracking-[-0.02em] text-foreground">
                    {formatNgn(product.priceUsdMinor)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-accent">
                  View
                  <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-white/60">
        <div className="container-page py-10 sm:py-16">
          <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <span className="inline-flex rounded-lg bg-accent-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
                Built for real trips
              </span>
              <h2 className="mt-3 text-balance text-[1.7rem] font-semibold tracking-[-0.04em] text-foreground sm:text-[2.35rem]">
                Smarter tools for modern travel.
              </h2>
            </div>
            <p className="max-w-md text-[14px] leading-7 text-muted-foreground lg:justify-self-end">
              One account for data, calls, and verification codes. No physical SIM, no contract,
              no guessing what you paid.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <QrCode className="h-4 w-4" />
                </span>
                <p className="text-[13.5px] font-semibold text-foreground">Land with data ready</p>
              </div>
              <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                Your eSIM QR appears in your account as soon as fulfilment completes. Install before
                you fly.
              </p>
              <div className="mt-4 rounded-2xl border border-border bg-muted/50 p-3">
                <div className="rounded-xl bg-surface p-3 shadow-[0_1px_2px_rgba(13,21,18,0.06)]">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-semibold uppercase tracking-[0.08em] text-subtle">
                      eSIM ready
                    </span>
                    <span className="rounded-md bg-accent-soft px-1.5 py-0.5 text-[8px] font-semibold text-accent">
                      Active
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="grid w-14 grid-cols-5 gap-0.5">
                      {qrPattern.map((cell, index) => (
                        <span
                          key={index}
                          className={cn(
                            "aspect-square rounded-[1px]",
                            cell ? "bg-[#0D1512]" : "bg-transparent",
                          )}
                        />
                      ))}
                    </div>
                    <div>
                      <p className="text-[12px] font-semibold text-foreground">United States</p>
                      <p className="text-[10px] text-muted-foreground">5 GB · 30 days</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <Inbox className="h-4 w-4" />
                </span>
                <p className="text-[13.5px] font-semibold text-foreground">Keep every code private</p>
              </div>
              <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                Service-specific SMS activations and rental numbers deliver messages to your own
                inbox.
              </p>
              <div className="mt-4 rounded-2xl border border-border bg-muted/50 p-3">
                <div className="rounded-xl bg-surface p-3 shadow-[0_1px_2px_rgba(13,21,18,0.06)]">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-semibold uppercase tracking-[0.08em] text-subtle">
                      Inbox
                    </span>
                    <span className="text-[8.5px] font-semibold text-accent">2 new</span>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    <div className="rounded-lg bg-muted px-2.5 py-2">
                      <p className="text-[8.5px] text-muted-foreground">WhatsApp</p>
                      <p className="mt-0.5 text-[10px] font-semibold text-foreground">Your code is 482 913</p>
                    </div>
                    <div className="rounded-lg bg-muted px-2.5 py-2">
                      <p className="text-[8.5px] text-muted-foreground">Telegram</p>
                      <p className="mt-0.5 text-[10px] font-semibold text-foreground">Your code is 771 204</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <p className="text-[13.5px] font-semibold text-foreground">Pay in Naira, not surprises</p>
              </div>
              <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                See the Naira price before checkout. Clear validity, no roaming bills, no hidden
                fees.
              </p>
              <div className="mt-4 rounded-2xl border border-border bg-muted/50 p-3">
                <div className="rounded-xl bg-surface p-3 shadow-[0_1px_2px_rgba(13,21,18,0.06)]">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-semibold uppercase tracking-[0.08em] text-subtle">
                      Order total
                    </span>
                    <span className="rounded-md bg-accent-soft px-1.5 py-0.5 text-[8px] font-semibold text-accent">
                      NGN
                    </span>
                  </div>
                  <p className="mt-2 text-[20px] font-semibold tracking-[-0.03em] text-foreground">
                    {formatNgn(esimProducts[0].priceUsdMinor)}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[9.5px]">
                    <span className="text-muted-foreground">Data plan</span>
                    <span className="font-semibold text-foreground">5 GB</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[9.5px]">
                    <span className="text-muted-foreground">Validity</span>
                    <span className="font-semibold text-foreground">30 days</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-10 sm:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex rounded-lg bg-accent-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
            How it works
          </span>
          <h2 className="mt-3 text-balance text-[1.7rem] font-semibold tracking-[-0.04em] text-foreground sm:text-[2.35rem]">
            Three simple steps to get started.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[14px] leading-7 text-muted-foreground">
            Choose what you need, pay in Naira, and get the details in your account. Every order
            shows its own status, so you always know what is happening.
          </p>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          {[
            {
              step: "1",
              title: "Pick a plan",
              body: "Browse a destination for an eSIM, or choose a service for a virtual number.",
              icon: Globe,
            },
            {
              step: "2",
              title: "Pay in Naira",
              body: "Checkout with local payment options and see the full price before you confirm.",
              icon: ShieldCheck,
            },
            {
              step: "3",
              title: "Get connected",
              body: "Install your eSIM or open your inbox for verification codes and rental messages.",
              icon: MessageSquare,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="rounded-2xl border border-border bg-surface p-4 shadow-[0_10px_30px_rgba(13,21,18,0.05)]">
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent-soft text-[10px] font-semibold text-accent">
                    {item.step}
                  </span>
                </div>
                <p className="mt-4 text-[13.5px] font-semibold text-foreground">{item.title}</p>
                <p className="mt-1.5 text-[12px] leading-5 text-muted-foreground">{item.body}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-5 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-[11px] font-medium text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 text-accent" />
            {cheapest
              ? `eSIMs from ${formatNgn(cheapest.fromMinor)}`
              : "New destinations added as providers go live"}
          </span>
        </div>
      </section>

      <section className="border-y border-border bg-white/60">
        <div className="container-page py-10 sm:py-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="inline-flex rounded-lg bg-accent-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
                Coverage
              </span>
              <h2 className="mt-3 text-[1.6rem] font-semibold tracking-[-0.035em] text-foreground sm:text-[2rem]">
                Where Hallo is live today.
              </h2>
            </div>
            <Link
              href="/esims"
              className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-accent hover:text-accent-strong"
            >
              All destinations
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="-mx-5 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
            {featured.map((country) => (
              <Link
                key={country.code}
                href={`/esims/${country.code.toLowerCase()}`}
                className="group flex w-[72%] shrink-0 snap-center items-center gap-3 rounded-xl border border-border bg-surface p-4 shadow-[0_8px_24px_rgba(13,21,18,0.04)] transition-all hover:border-accent-line active:scale-[0.99] sm:w-auto"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-muted text-2xl">
                  {flagFor(country.code)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-foreground">{country.name}</p>
                  <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                    From {formatNgn(country.fromMinor)}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-subtle transition-colors group-hover:text-accent" />
              </Link>
            ))}
          </div>
          <p className="mt-4 text-[11.5px] text-muted-foreground">
            New destinations are added as providers go live. Virtual number availability depends on
            the selected service and country.
          </p>
        </div>
      </section>

      <section className="container-page pt-10 sm:pt-14">
        <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(140deg,#0D2A21_0%,#0B1D18_58%,#123A2C_100%)] px-6 py-10 text-center text-white shadow-[0_24px_60px_rgba(13,21,18,0.22)] sm:px-10 sm:py-12">
          <div
            className="absolute -left-16 -top-20 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(62,211,163,0.28),transparent)] blur-2xl"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgba(111,231,188,0.18),transparent)] blur-2xl"
            aria-hidden="true"
          />
          <div className="relative mx-auto max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/70">
              <Phone className="h-3.5 w-3.5 text-[#6FE7BC]" />
              Ready before you land
            </span>
            <h2 className="mt-4 text-balance text-[1.8rem] font-semibold tracking-[-0.04em] sm:text-[2.5rem]">
              Get connected before your next trip.
            </h2>
            <p className="mx-auto mt-3 max-w-md text-[13.5px] leading-6 text-white/65">
              Browse an eSIM for your destination or pick a virtual number for the service you need.
              Your details stay in one account.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
              <Link
                href="/esims"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-[13px] font-semibold text-[#0D1512] transition-transform active:scale-[0.98]"
              >
                Browse eSIMs
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/numbers"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 text-[13px] font-semibold text-white transition-colors hover:bg-white/10 active:scale-[0.98]"
              >
                Explore numbers
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
