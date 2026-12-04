import { Badge } from "@/components/ui/badge";

const providers = [
  { name: "Provider A (eSIM)", kind: "eSIM", status: "Not connected", note: "Placeholder config" },
  { name: "Provider B (eSIM)", kind: "eSIM", status: "Not connected", note: "Placeholder config" },
  { name: "Provider N1 (Numbers)", kind: "Numbers", status: "Not connected", note: "Placeholder config" },
];

export default function AdminProvidersPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker">Admin</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">Providers</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Provider account management placeholder. Credentials will be encrypted and stored server-side when integrations are added.</p>
      </div>
      <div className="grid gap-3">
        {providers.map((p) => (
          <div key={p.name} className="card-surface p-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-foreground">{p.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{p.kind} ? {p.note}</p>
            </div>
            <Badge variant="default">{p.status}</Badge>
          </div>
        ))}
      </div>
      <div className="rounded-[14px] border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        No provider API keys are stored. Live integrations will use server-only env vars and encrypted provider credentials.
      </div>
    </div>
  );
}

