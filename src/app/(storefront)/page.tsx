import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Globe, MessageSquare, Phone, ShieldCheck, Smartphone, Zap } from "lucide-react";
import { getServerSession } from "@/lib/auth";
import { esimProducts, getCountriesWithEsims } from "@/lib/mock/catalogue";
import { formatNgn } from "@/lib/currency";
import { Button } from "@/components/ui/button";

export const instant = false;

export default async function HomePage() {
  const session = await getServerSession();
  if (session?.user) redirect("/account");

  const countries = getCountriesWithEsims();
  const cheapest = countries.reduce((min, country) => (country.fromMinor < min.fromMinor ? country : min), countries[0]);
  const popular = esimProducts.filter((product) => product.popular).slice(0, 3);

  return (
    <div>
      <section className="hero-surface border-b border-border">
        <div className="container-page py-12 sm:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent-line bg-accent-soft px-3 py-1 text-[11px] font-medium text-accent">
              <Globe className="h-3.5 w-3.5" />
              Travel connectivity, priced in Naira
            </span>
            <h1 className="mt-5 text-[2.4rem] font-semibold leading-[1.04] tracking-[-0.045em] text-foreground sm:text-[3.25rem]">
              Stay connected in every country.
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-7 text-muted-foreground">
              Buy travel eSIMs and virtual numbers without a contract. Instant digital delivery,
              service-specific SMS activations, and private rental lines in one account.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/register">
                  Create an account <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/login">Sign in</Link>
              </Button>
            </div>
            <p className="mt-4 text-[12px] text-subtle">
              Already browsing?{" "}
              <Link href="/esims" className="font-medium text-accent hover:text-accent-strong">eSIM plans</Link>
              {" · "}
              <Link href="/numbers" className="font-medium text-accent hover:text-accent-strong">virtual numbers</Link>
            </p>
          </div>
        </div>
      </section>

      <section className="container-page py-8 sm:py-10">
        <div className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-2">
          <Link
            href="/esims"
            className="card-surface group flex flex-col p-6 transition-all hover:border-accent-line"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-accent-soft text-accent">
              <Globe className="h-5 w-5" />
            </span>
            <p className="mt-4 text-[16px] font-semibold text-foreground">Travel eSIMs</p>
            <p className="mt-1.5 text-[13px] leading-6 text-muted-foreground">
              Data plans for your destination, starting from {formatNgn(cheapest.fromMinor)}. No roaming
              surprises.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-medium text-accent">
              Browse plans <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>

          <Link
            href="/numbers"
            className="card-surface group flex flex-col p-6 transition-all hover:border-accent-line"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-accent-soft text-accent">
              <Phone className="h-5 w-5" />
            </span>
            <p className="mt-4 text-[16px] font-semibold text-foreground">Virtual numbers</p>
            <p className="mt-1.5 text-[13px] leading-6 text-muted-foreground">
              One-off SMS activations for WhatsApp, Telegram and more, or a private number with an inbox.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-medium text-accent">
              Explore numbers <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>
      </section>

      <section className="container-page pb-10">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-foreground">Popular eSIMs</h2>
            <Link href="/esims" className="inline-flex items-center gap-0.5 text-[13px] font-medium text-accent hover:text-accent-strong">
              See all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            {popular.map((product) => (
              <Link
                key={product.id}
                href={`/esims/${product.slug}`}
                className="group flex items-center gap-3 rounded-[18px] border border-border bg-surface p-3.5 transition-all hover:border-accent-line sm:flex-col sm:items-start"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-muted text-xl" aria-hidden="true">
                  {product.flag}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-foreground">{product.name}</p>
                  <p className="mt-0.5 text-[12px] text-muted-foreground">
                    {product.dataGb}GB · {product.validityDays} days
                  </p>
                  <p className="mt-2 text-[15px] font-semibold text-foreground">{formatNgn(product.priceUsdMinor)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page pb-14">
        <div className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-3">
          {[
            { icon: Zap, title: "Instant delivery", body: "eSIM and number details appear in your account as soon as fulfilment completes." },
            { icon: MessageSquare, title: "Private inbox", body: "Verification codes and rental messages are scoped to your account." },
            { icon: ShieldCheck, title: "Clear status", body: "Orders, payments and provisioning are tracked as separate, visible steps." },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-[18px] border border-border bg-surface p-5">
                <Icon className="h-5 w-5 text-accent" />
                <p className="mt-3 text-[13.5px] font-semibold text-foreground">{item.title}</p>
                <p className="mt-1.5 text-[12px] leading-5 text-muted-foreground">{item.body}</p>
              </div>
            );
          })}
        </div>
        <div className="mx-auto mt-6 flex max-w-3xl items-center justify-center gap-2 text-[11.5px] text-subtle">
          <Smartphone className="h-3.5 w-3.5" />
          Works with eSIM-compatible phones. No physical SIM required.
        </div>
      </section>
    </div>
  );
}
