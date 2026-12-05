"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button, type ButtonProps } from "@/components/ui/button";

export function SignOutButton({ children = "Sign out", ...props }: ButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function signOut() {
    setLoading(true);
    await authClient.signOut();
    router.push("/");
    router.refresh();
    setLoading(false);
  }

  return (
    <Button {...props} onClick={signOut} disabled={loading || props.disabled}>
      {loading ? "Signing out..." : children}
    </Button>
  );
}
