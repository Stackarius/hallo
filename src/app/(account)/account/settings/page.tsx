"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SettingsPage() {
  const router = useRouter();
  const { data } = useSession();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const currentName = data?.user?.name ?? "";
  const displayName = name || currentName;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setSaving(true);
    try {
      await authClient.updateUser({ name: displayName });
      setMsg("Profile updated.");
      router.refresh();
    } catch {
      setMsg("Could not update profile.");
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    setSigningOut(true);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker">Account</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-foreground">Settings</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Manage your profile and session.</p>
      </div>
      <div className="card-surface p-5 max-w-xl">
        <h2 className="text-base font-semibold text-foreground">Profile</h2>
        <form onSubmit={save} className="mt-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={displayName} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={data?.user?.email ?? ""} disabled readOnly />
            <p className="text-xs text-subtle">Email changes are not enabled in this foundation phase.</p>
          </div>
          {msg ? <p className="text-sm text-muted-foreground">{msg}</p> : null}
          <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
        </form>
      </div>
      <div className="card-surface p-5 max-w-xl">
        <h2 className="text-base font-semibold text-foreground">Session</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Sign out of this device.</p>
        <div className="mt-4">
          <Button variant="outline" onClick={signOut} disabled={signingOut}>{signingOut ? "Signing out..." : "Sign out"}</Button>
        </div>
      </div>
    </div>
  );
}
