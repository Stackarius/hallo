import Link from "next/link";
import { ArrowRight, Check, Clock, Info, MessageSquare, Phone, Shield, Signal } from "lucide-react";
import { getNumberCatalogue } from "@/modules/numbers/catalogue";
import { capabilityLabels } from "@/modules/numbers/catalogue-core";
import type { ProviderOffer } from "@/modules/numbers/provider/types";
import { formatNgn } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ServiceIcon } from "@/components/numbers/service-icon";

export const instant = false;

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function href(params: Record<string, string | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return query ? `/numbers?${query}` : "/numbers";
}

function OfferCard({ offer }: { offer: ProviderOffer }) {
  return (
    <Link
      href={`/numbers/${offer.slug}`}
      className="card-surface group flex flex-col p-5 transition-all hover:border-accent-line"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-muted text-2xl">
            {offer.flag ?? "??"}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-foreground">
              {offer.countryName}
            </p>
            <p className="text-[11.5px] text-muted-foreground">
              {offer.mode === "activation"
                ? `${offer.serviceName ?? "SMS"} · ${offer.activationTtlMinutes ?? 20} min window`
                : `${offer.rentalDays ?? 30} day rental`}
            </p>
          </div>
        </div>
        <Badge variant={offer.mode === "activation" ? "accent" : "default"}>
          {offer.mode === "activation" ? "Activation" : "Rental"}
        </Badge>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {offer.capabilities.slice(0, 3).map((capability) => (
          <span
            key={capability}
            className="rounded-full bg-muted px-2.5 py-1 text-[10.5px] font-medium text-muted-foreground"
          >
            {capabilityLabels([capability])[0]}
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-4">
        <div>
          <p className="text-[19px] font-semibold tracking-[-0.02em] text-foreground">
            {formatNgn(offer.priceUsdMinor)}
          </p>
          <p className="text-[10.5px] text-subtle">Pay in Naira · USD reference</p>
        </div>
        <span className="flex items-center gap-1 text-[12px] font-medium text-accent">
          View{" "}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export default async function NumbersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const tab = first(params.tab) === "rental" ? "rental" : "activation";
  const serviceParam = first(params.service);
  const countryParam = first(params.country);
  const catalogue = await getNumberCatalogue();

  const activationOffers = catalogue.offers.filter((offer) => offer.mode === "activation");
  const rentalOffers = catalogue.offers.filter((offer) => offer.mode === "rental");
  const selectedService =
    catalogue.services.find((service) => service.key === serviceParam) ?? catalogue.services[0];

  const serviceOffers = selectedService
    ? activationOffers.filter((offer) => offer.serviceKey === selectedService.key)
    : [];
  const serviceCountries = Array.from(
    new Map(
      serviceOffers.map((offer) => [
        offer.countryCode,
        {
          code: offer.countryCode,
          name: offer.countryName,
          flag: offer.flag,
          price: offer.priceUsdMinor,
        },
      ]),
    ).values(),
  ).sort((a, b) => a.name.localeCompare(b.name));

  const visibleActivationOffers = countryParam
    ? serviceOffers.filter((offer) => offer.countryCode === countryParam)
    : serviceOffers;

  const rentalCountries = Array.from(
    new Map(
      rentalOffers.map((offer) => [
        offer.countryCode,
        {
          code: offer.countryCode,
          name: offer.countryName,
          flag: offer.flag,
          price: offer.priceUsdMinor,
        },
      ]),
    ).values(),
  ).sort((a, b) => a.name.localeCompare(b.name));
  const visibleRentalOffers = countryParam
    ? rentalOffers.filter((offer) => offer.countryCode === countryParam)
    : rentalOffers;

  return (
    <div className="container-page py-8 md:py-10">
      <div className="max-w-2xl">
        <p className="section-kicker">Virtual numbers</p>
        <h1 className="mt-2 text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-[2.75rem]">
          Verification numbers and private lines.
        </h1>
        <p className="mt-3 max-w-xl text-[15px] leading-7 text-muted-foreground">
          Choose a service-specific SMS activation for a one-off code, or rent a private number with
          an inbox and a clear expiry. Availability and capabilities come from the connected
          provider.
        </p>
      </div>

      {catalogue.mode === "sandbox" ? (
        <div className="mt-5 flex items-start gap-3 rounded-[16px] border border-accent-line bg-accent-soft p-4 text-[12.5px] leading-6 text-muted-foreground">
          <Signal className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p>
            <span className="font-semibold text-foreground">Sandbox inventory.</span> Numbers and
            OTPs here are simulated for development. Configure a live number provider before
            selling.
          </p>
        </div>
      ) : null}

      {catalogue.mode === "unconfigured" ? (
        <div className="mt-5 flex items-start gap-3 rounded-[16px] border border-[#4A3A22] bg-warning-soft p-4 text-[12.5px] leading-6 text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <p>
            <span className="font-semibold text-foreground">Live provider not connected.</span> No
            inventory is shown until number provider credentials are configured.
          </p>
        </div>
      ) : null}

      <div className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface p-1">
        <Link
          href={href({ tab: "activation" })}
          className={`rounded-full px-4 py-2 text-[12.5px] font-semibold transition-colors ${
            tab === "activation"
              ? "bg-accent text-white"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          SMS activation
        </Link>
        <Link
          href={href({ tab: "rental" })}
          className={`rounded-full px-4 py-2 text-[12.5px] font-semibold transition-colors ${
            tab === "rental"
              ? "bg-accent text-white"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Private rentals
        </Link>
      </div>

      {tab === "activation" ? (
        <div className="mt-8 space-y-8">
          <section>
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="section-kicker">Step 1</p>
                <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-foreground">
                  Select a service
                </h2>
              </div>
              <span className="text-[12px] text-muted-foreground">
                {catalogue.services.length} available
              </span>
            </div>
            {catalogue.services.length === 0 ? (
              <div className="mt-4 rounded-[16px] border border-dashed border-border-strong bg-surface px-6 py-10 text-center text-[13px] text-muted-foreground">
                No services are available from the provider right now.
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
                {catalogue.services.map((service) => {
                  const selected = selectedService?.key === service.key;
                  return (
                    <Link
                      key={service.key}
                      href={href({ tab: "activation", service: service.key })}
                      className={`flex flex-col items-center gap-2 rounded-[18px] border p-3.5 text-center transition-all ${
                        selected
                          ? "border-accent-line bg-accent-soft"
                          : "border-border bg-surface hover:border-accent-line"
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-[12px] ${
                          selected ? "bg-accent text-white" : "bg-muted text-foreground"
                        }`}
                      >
                        <ServiceIcon name={service.icon} className="h-[18px] w-[18px]" />
                      </span>
                      <span className="text-[11.5px] font-semibold leading-tight text-foreground">
                        {service.name}
                      </span>
                      <span className="text-[10px] text-subtle">
                        {service.fromPriceUsdMinor === null
                          ? "—"
                          : `from ${formatNgn(service.fromPriceUsdMinor)}`}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {selectedService ? (
            <section>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="section-kicker">Step 2</p>
                  <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-foreground">
                    {selectedService.name} numbers
                  </h2>
                </div>
                <span className="text-[12px] text-muted-foreground">
                  {serviceOffers.length} offers
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={href({ tab: "activation", service: selectedService.key })}
                  className={`rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition-colors ${
                    !countryParam
                      ? "border-accent-line bg-accent-soft text-accent"
                      : "border-border bg-surface text-muted-foreground hover:text-foreground"
                  }`}
                >
                  All countries
                </Link>
                {serviceCountries.map((country) => (
                  <Link
                    key={country.code}
                    href={href({
                      tab: "activation",
                      service: selectedService.key,
                      country: country.code,
                    })}
                    className={`rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition-colors ${
                      countryParam === country.code
                        ? "border-accent-line bg-accent-soft text-accent"
                        : "border-border bg-surface text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {country.flag} {country.name}
                  </Link>
                ))}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {visibleActivationOffers.map((offer) => (
                  <OfferCard key={offer.slug} offer={offer} />
                ))}
              </div>
              {visibleActivationOffers.length === 0 ? (
                <p className="mt-4 rounded-[14px] border border-border bg-surface p-4 text-[12.5px] text-muted-foreground">
                  No availability for this selection. Choose another country or service.
                </p>
              ) : null}
            </section>
          ) : null}

          <div className="flex items-start gap-3 rounded-[16px] border border-border bg-muted/40 p-4 text-[12.5px] leading-6 text-muted-foreground">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <p>
              Platform acceptance is not guaranteed. Some services block virtual numbers or delay
              codes. A number is not a permanent line: it expires at the end of its activation
              window.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          <section>
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="section-kicker">Private numbers</p>
                <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-foreground">
                  Select a country
                </h2>
              </div>
              <span className="text-[12px] text-muted-foreground">
                {rentalCountries.length} countries
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={href({ tab: "rental" })}
                className={`rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition-colors ${
                  !countryParam
                    ? "border-accent-line bg-accent-soft text-accent"
                    : "border-border bg-surface text-muted-foreground hover:text-foreground"
                }`}
              >
                All countries
              </Link>
              {rentalCountries.map((country) => (
                <Link
                  key={country.code}
                  href={href({ tab: "rental", country: country.code })}
                  className={`rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition-colors ${
                    countryParam === country.code
                      ? "border-accent-line bg-accent-soft text-accent"
                      : "border-border bg-surface text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {country.flag} {country.name}
                </Link>
              ))}
            </div>
          </section>

          <section>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visibleRentalOffers.map((offer) => (
                <OfferCard key={offer.slug} offer={offer} />
              ))}
            </div>
            {visibleRentalOffers.length === 0 ? (
              <div className="mt-4 rounded-[16px] border border-dashed border-border-strong bg-surface px-6 py-10 text-center text-[13px] text-muted-foreground">
                No rental inventory is available for this selection.
              </div>
            ) : null}
          </section>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                icon: Phone,
                title: "Private inbox",
                body: "Messages for the number appear only in your account.",
              },
              {
                icon: Clock,
                title: "Clear expiry",
                body: "Each rental shows its start, end, and renewal options.",
              },
              {
                icon: Check,
                title: "Real capabilities",
                body: "SMS and voice labels appear only when the provider supports them.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="card-surface p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-accent-soft text-accent">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <p className="mt-4 text-[14px] font-semibold text-foreground">{item.title}</p>
                  <p className="mt-2 text-[12.5px] leading-6 text-muted-foreground">{item.body}</p>
                </div>
              );
            })}
          </div>

          <div className="flex items-start gap-3 rounded-[16px] border border-border bg-muted/40 p-4 text-[12.5px] leading-6 text-muted-foreground">
            <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <p>
              Rentals are separate from temporary verifications. A rented number stays private to
              you for the rental term and is not reused by another customer until it is released.
            </p>
          </div>
        </div>
      )}

      <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 sm:flex-row sm:items-center">
        <p className="text-[12px] text-subtle">
          Inventory, pricing, and capabilities are provider-driven.
        </p>
        <Button asChild variant="outline" size="sm">
          <Link href="/account/numbers">
            My numbers <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
