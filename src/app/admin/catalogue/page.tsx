import { esimProducts } from "@/lib/mock/catalogue";
import { getNumberCatalogue } from "@/modules/numbers/catalogue";
import { capabilityLabels } from "@/modules/numbers/catalogue-core";
import { formatNgn } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";

export const instant = false;

export default async function AdminCataloguePage() {
  const catalogue = await getNumberCatalogue();

  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker">Admin</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">
          Product catalogue
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Virtual number offers are resolved from the connected provider. eSIM packages remain mock
          data until an eSIM provider is integrated.
        </p>
      </div>

      <div className="card-surface p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">Virtual numbers</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {catalogue.mode === "sandbox"
                ? "Sandbox provider"
                : catalogue.mode === "live"
                  ? "Live provider"
                  : "No provider configured"}
            </p>
          </div>
          <Badge
            variant={
              catalogue.mode === "live"
                ? "accent"
                : catalogue.mode === "sandbox"
                  ? "warn"
                  : "default"
            }
          >
            {catalogue.offers.length} offers
          </Badge>
        </div>
        <div className="mt-4 space-y-3">
          {catalogue.offers.length === 0 ? (
            <p className="rounded-[12px] border border-dashed border-border-strong bg-surface px-4 py-6 text-center text-sm text-muted-foreground">
              No number offers are available from the provider.
            </p>
          ) : (
            catalogue.offers.map((offer) => (
              <div
                key={offer.slug}
                className="flex items-center justify-between gap-4 border-b border-border pb-3 last:border-0 last:pb-0 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-foreground truncate">
                    {offer.flag}{" "}
                    {offer.mode === "activation"
                      ? `${offer.serviceName ?? "SMS"} · ${offer.countryName}`
                      : `${offer.countryName} · ${offer.rentalDays ?? 30}d`}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {offer.mode} · {capabilityLabels(offer.capabilities).join(", ")}
                    {offer.activationTtlMinutes ? ` · ${offer.activationTtlMinutes} min` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-muted-foreground">{formatNgn(offer.priceUsdMinor)}</span>
                  <Badge variant={catalogue.mode === "sandbox" ? "warn" : "accent"}>
                    {catalogue.mode === "sandbox"
                      ? "Sandbox"
                      : catalogue.mode === "live"
                        ? "Live"
                        : "Unconfigured"}
                  </Badge>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card-surface p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-foreground">eSIM packages (mock)</h2>
          <Badge variant="default">{esimProducts.length} items</Badge>
        </div>
        <div className="mt-4 space-y-3">
          {esimProducts.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-4 border-b border-border pb-3 last:border-0 last:pb-0 text-sm"
            >
              <div className="min-w-0">
                <p className="font-medium text-foreground truncate">
                  {p.flag} {p.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {p.dataGb}GB · {p.validityDays} days · {p.providerLabel}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-muted-foreground">{formatNgn(p.priceUsdMinor)}</span>
                <Badge variant="accent">Mock</Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
