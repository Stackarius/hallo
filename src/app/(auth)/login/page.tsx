"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error: err } = await authClient.signIn.email({ email, password, callbackURL: "/account" });
    setLoading(false);
    if (err) {
      setError(err.message || "Could not sign in. Check your details and try again.");
      return;
    }
    router.push("/account");
    router.refresh();
  }

  return (
    <div className="card-surface p-6">
      <p className="section-kicker">Welcome back</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">Sign in</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Access your orders, eSIMs, and virtual numbers.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
        </div>
        {error ? <p className="rounded-[10px] bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
        <Button type="submit" className="w-full" size="lg" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</Button>
      </form>
      <p className="mt-5 text-sm text-muted-foreground">No account yet? <Link href="/register" className="font-medium text-accent hover:text-accent-strong">Create one</Link></p>
    </div>
  );
}
