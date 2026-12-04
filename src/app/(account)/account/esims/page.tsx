import { Smartphone } from "lucide-react";
import { EmptyState } from "@/components/ui/misc";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function MyEsimsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker">Account</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">My eSIMs</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Your purchased eSIM profiles and activation details will appear here. Provisioning is not connected yet.</p>
      </div>
      <EmptyState
        title="No eSIMs yet"
        description="When live eSIM purchases are enabled, your QR codes, activation details, and status will be managed here."
        action={<Link href="/esims"><Button variant="outline">Browse eSIMs</Button></Link>}
      />
      <div className="card-surface p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-muted text-muted-foreground"><Smartphone className="h-5 w-5" /></div>
          <div>
            <p className="text-sm font-medium text-foreground">What will appear here</p>
            <ul className="mt-2 space-y-1.5 text-sm leading-6 text-muted-foreground list-disc pl-4">
              <li>eSIM status and validity</li>
              <li>QR code / manual activation details (securely handled)</li>
              <li>Usage and top-up actions when supported by provider</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

