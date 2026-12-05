import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="landing-light min-h-dvh bg-background px-4 py-16 flex items-center justify-center">
      <div className="card-surface max-w-md w-full p-8 text-center">
        <p className="section-kicker">404</p>
        <h1 className="mt-3 text-xl font-semibold tracking-[-0.02em] text-foreground">Page not found</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">The page you?re looking for doesn?t exist or has moved.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/"><Button>Go home</Button></Link>
          <Link href="/esims"><Button variant="outline">Browse eSIMs</Button></Link>
        </div>
      </div>
    </div>
  );
}
