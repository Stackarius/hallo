import { Phone } from "lucide-react";
import { EmptyState } from "@/components/ui/misc";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function MyNumbersPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker">Account</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">My numbers</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Your rented virtual numbers and subscription status will appear here. Provider integration is not connected yet.</p>
      </div>
      <EmptyState
        title="No numbers yet"
        description="When live number rentals are enabled, your active numbers, expiry times, and message access will be managed here."
        action={<Link href="/numbers"><Button variant="outline">Browse numbers</Button></Link>}
      />
      <div className="card-surface p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-muted text-muted-foreground"><Phone className="h-5 w-5" /></div>
          <div>
            <p className="text-sm font-medium text-foreground">What will appear here</p>
            <ul className="mt-2 space-y-1.5 text-sm leading-6 text-muted-foreground list-disc pl-4">
              <li>Active/dedicated number details</li>
              <li>Rental expiry and renewal controls</li>
              <li>SMS inbox/call capability status (provider-dependent)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

