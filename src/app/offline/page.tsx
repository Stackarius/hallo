import Link from "next/link";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <div className="landing-light min-h-dvh bg-background px-4 py-16 flex items-center justify-center">
      <div className="card-surface max-w-md w-full p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground"><WifiOff className="h-6 w-6" /></div>
        <h1 className="mt-5 text-xl font-semibold tracking-[-0.02em] text-foreground">You?re offline</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Hallo needs a connection for live account and checkout actions. Reconnect and try again.</p>
        <div className="mt-6 flex justify-center"><Link href="/"><Button>Go home</Button></Link></div>
      </div>
    </div>
  );
}
