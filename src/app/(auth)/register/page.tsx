"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    setLoading(true);
    const { error: err } = await authClient.signUp.email({ name, email, password, callbackURL: "/account" });
    setLoading(false);
    if (err) {
      setError(err.message || "Could not create account. Please try again.");
      return;
    }
    router.push("/account");
    router.refresh();
  }

  return (
    <div className="card-surface p-6">
      <p className="section-kicker">Get started</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">Create your account</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Buy and manage digital connectivity products in one place.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
        </div>
        {error ? <p className="rounded-[10px] bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}
        <Button type="submit" className="w-full" size="lg" disabled={loading}>{loading ? "Creating account..." : "Create account"}</Button>
      </form>
      <p className="mt-5 text-sm text-muted-foreground">Already have an account? <Link href="/login" className="font-medium text-accent hover:text-accent-strong">Sign in</Link></p>
    </div>
  );
}
