import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Clock, Info, MessageSquare, Phone, Shield } from "lucide-react";
import { getNumberCatalogue, getNumberOffer } from "@/modules/numbers/catalogue";
import { capabilityLabels } from "@/modules/numbers/catalogue-core";
import { formatNgn } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ServiceIcon } from "@/components/numbers/service-icon";

export const instant = false;

function title(offer: Awaited<ReturnType<typeof getNumberOffer>>) {
  if (!offer) return "";
  if (offer.mode === "activation")
    return `${offer.serviceName ?? "SMS"} activation · ${offer.countryName}`;
  return `${offer.countryName} private number · ${offer.rentalDays ?? 30} days`;
}

export default async function NumberDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const offer = await getNumberOffer(slug);
  if (!offer) notFound();
  const catalogue = await getNumberCatalogue();

  return (
    <div className="container-page py-8 md:py-10">
      <Link
        href="/numbers"
        className="inline-flex items-center gap-2 text-[13px] font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to numbers
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div>
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] bg-muted text-3xl">
              {offer.flag ?? "🌐"}
            </span>
            <div>
              <p className="section-kicker">{offer.countryName}</p>
              <h1 className="mt-2 text-[1.8rem] font-semibold leading-[1.1] tracking-[-0.035em] text-foreground sm:text-[2.4rem]">
                {title(offer)}
              </h1>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant={offer.mode === "activation" ? "accent" : "default"}>
                  {offer.mode === "activation" ? "SMS activation" : "Private rental"}
                </Badge>
                <Badge variant="default">Provider-driven</Badge>
                {offer.mode === "activation" ? (
                  <Badge variant="default">{offer.activationTtlMinutes ?? 20} min window</Badge>
                ) : (
                  <Badge variant="default">{offer.rentalDays ?? 30} days</Badge>
                )}
              </div>
            </div>
          </div>

          <p className="mt-5 max-w-2xl text-[15px] leading-7 text-muted-foreground">
            {offer.mode === "activation"
              ? `A ${offer.countryName} number issued specifically for a ${offer.serviceName ?? "service"} verification. It is temporary, not a permanent phone number, and expires automatically.`
              : `A private ${offer.countryName} number for the rental term. Incoming messages appear in your Hallo inbox, and renewals are available while the provider supports them.`}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Country", value: offer.countryCode },
              { label: "Service", value: offer.serviceName ?? "Any" },
              {
                label: offer.mode === "activation" ? "Window" : "Duration",
                value:
                  offer.mode === "activation"
                    ? `${offer.activationTtlMinutes ?? 20} min`
                    : `${offer.rentalDays ?? 30} days`,
              },
              { label: "Mode", value: offer.mode === "activation" ? "Temporary" : "Dedicated" },
            ].map((item) => (
              <div key={item.label} className="rounded-[16px] border border-border bg-surface p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-subtle">
                  {item.label}
                </p>
                <p className="mt-2 text-[14px] font-semibold text-foreground">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 card-surface p-5 sm:p-6">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-foreground">
              Provider capabilities
            </h2>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Only capabilities the provider reports are shown. Nothing is advertised as available
              by default.
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {offer.capabilities.map((capability) => (
                <li
                  key={capability}
                  className="flex items-start gap-3 text-[13.5px] text-muted-foreground"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{capabilityLabels([capability])[0]}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              {
                icon: offer.mode === "activation" ? Shield : MessageSquare,
                title:
                  offer.mode === "activation" ? "Acceptance is not guaranteed" : "Private inbox",
                body:
                  offer.mode === "activation"
                    ? "Some platforms block virtual or temporary numbers, or codes may arrive late."
                    : "Only you can see messages addressed to this number while the rental is active.",
              },
              {
                icon: Clock,
                title: offer.mode === "activation" ? "Automatic expiry" : "Clear renewal",
                body:
                  offer.mode === "activation"
                    ? "The activation ends at the provider window; it is not reusable afterwards."
                    : "Expiry is shown in your account, and renewal is offered only where supported.",
              },
              {
                icon: Phone,
                title: "Provider-dependent",
                body: "Availability, delivery, and capabilities follow the connected provider's rules.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-[16px] border border-border bg-surface p-4"
                >
                  <Icon className="h-5 w-5 text-accent" />
                  <p className="mt-3 text-[13.5px] font-semibold text-foreground">{item.title}</p>
                  <p className="mt-1.5 text-[12px] leading-5 text-muted-foreground">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:sticky lg:top-24">
          <div className="hero-panel rounded-[24px] p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[13px] text-muted-foreground">Price</p>
                <p className="mt-1 text-[2.25rem] font-semibold tracking-[-0.04em] text-foreground">
                  {formatNgn(offer.priceUsdMinor)}
                </p>
                <p className="mt-1 text-[12px] text-subtle">
                  NGN · one-time{" "}
                  {offer.mode === "activation"
                    ? "activation"
                    : `${offer.rentalDays ?? 30}-day rental`}
                </p>
              </div>
              <Badge
                variant={
                  catalogue.mode === "sandbox"
                    ? "warn"
                    : catalogue.mode === "live"
                      ? "accent"
                      : "default"
                }
              >
                {catalogue.mode === "sandbox"
                  ? "Sandbox"
                  : catalogue.mode === "live"
                    ? "Live"
                    : "Not connected"}
              </Badge>
            </div>

            <div className="mt-6 space-y-0 divide-y divide-border border-y border-border">
              {[
                ["Country", `${offer.flag ?? ""} ${offer.countryName}`],
                ["Service", offer.serviceName ?? "Any"],
                ["Payment", "Server-verified before provisioning"],
                [
                  "Provider",
                  offer.mode === "activation" ? "SMS activation adapter" : "Number rental adapter",
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-4 py-3 text-[13.5px]"
                >
                  <span className="text-muted-foreground">{label}</span>
                  <span className="text-right font-medium text-foreground">{value}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center gap-4 text-[12px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                {offer.mode === "activation" ? (
                  <MessageSquare className="h-3.5 w-3.5 text-accent" />
                ) : (
                  <Phone className="h-3.5 w-3.5 text-accent" />
                )}
                {capabilityLabels(offer.capabilities).slice(0, 2).join(" · ")}
              </span>
            </div>

            <div className="mt-6 space-y-3">
              <Button asChild className="w-full" size="lg">
                <Link href={`/checkout/number/${offer.slug}`}>
                  Continue to order
                  <ServiceIcon
                    name={offer.mode === "activation" ? "message-circle" : "search"}
                    className="h-4 w-4"
                  />
                </Link>
              </Button>
              <p className="flex items-start gap-2 text-[11.5px] leading-5 text-subtle">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Creating an order does not charge you. Payment and provider provisioning are
                separate steps, and an order is not marked successful just because payment succeeds.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
