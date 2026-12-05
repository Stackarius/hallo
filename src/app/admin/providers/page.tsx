import { Badge } from "@/components/ui/badge";
import { ServiceIcon } from "@/components/numbers/service-icon";
import { getNumberProvider } from "@/modules/numbers/provider/registry";
import { getNumberCatalogue } from "@/modules/numbers/catalogue";

export const instant = false;

const esimProviders = [
  { name: "Provider A (eSIM)", kind: "eSIM", status: "Not connected", note: "Placeholder config" },
  { name: "Provider B (eSIM)", kind: "eSIM", status: "Not connected", note: "Placeholder config" },
];

export default async function AdminProvidersPage() {
  const provider = getNumberProvider();
  const catalogue = await getNumberCatalogue();
  const modeLabel =
    catalogue.mode === "sandbox"
      ? "Sandbox"
      : catalogue.mode === "live"
        ? "Live"
        : "Not configured";

  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker">Admin</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">
          Providers
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Number inventory is resolved through a server-side provider adapter. Live credentials stay
          in server-only environment variables and are never sent to the browser.
        </p>
      </div>

      <div className="card-surface p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-foreground">Number provider</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {provider.name} · {catalogue.offers.length} offers · {catalogue.countries.length}{" "}
              countries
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
            {modeLabel}
          </Badge>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-[14px] border border-border bg-surface p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-subtle">
              Services
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {catalogue.services.length === 0 ? (
                <span className="text-[12px] text-muted-foreground">No services exposed</span>
              ) : (
                catalogue.services.map((service) => (
                  <span
                    key={service.key}
                    className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[11px] text-foreground"
                  >
                    <ServiceIcon name={service.icon} className="h-3 w-3 text-accent" />
                    {service.name}
                  </span>
                ))
              )}
            </div>
          </div>
          <div className="rounded-[14px] border border-border bg-surface p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-subtle">
              Countries
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {catalogue.countries.length === 0 ? (
                <span className="text-[12px] text-muted-foreground">No availability exposed</span>
              ) : (
                catalogue.countries.map((country) => (
                  <span
                    key={country.code}
                    className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[11px] text-foreground"
                  >
                    {country.flag} {country.code}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3">
        {esimProviders.map((p) => (
          <div key={p.name} className="card-surface p-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-foreground">{p.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {p.kind} · {p.note}
              </p>
            </div>
            <Badge variant="default">{p.status}</Badge>
          </div>
        ))}
      </div>

      <div className="rounded-[14px] border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        {catalogue.mode === "unconfigured"
          ? "No live number provider is configured. Set NUMBER_PROVIDER, NUMBER_PROVIDER_BASE_URL, and NUMBER_PROVIDER_API_KEY to expose real inventory."
          : catalogue.mode === "sandbox"
            ? "Sandbox inventory is simulated for development and must not be sold as real numbers."
            : "Live provider inventory is being read from the configured provider adapter."}
      </div>
    </div>
  );
}
