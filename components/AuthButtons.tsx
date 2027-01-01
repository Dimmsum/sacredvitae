"use client";
import { createAuthClient } from "better-auth/react";
import { useState } from "react";
import { useToast } from "@/lib/toast";

const client = createAuthClient();

export function GoogleButton() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <button type="button" className="btn" disabled={busy} onClick={async () => {
      setBusy(true);
      const { error } = await client.signIn.social({ provider: "google", callbackURL: "/admin", errorCallbackURL: "/admin/sign-in" });
      if (error) { toast("Could not start Google sign-in."); setBusy(false); }
    }}>Continue with Google</button>
  );
}

export function SignOutButton({ to, label, className, style }: { to: string; label: string; className: string; style?: React.CSSProperties }) {
  return (
    <button type="button" className={className} style={style} onClick={async () => {
      await client.signOut();
      window.location.assign(to);
    }}>{label}</button>
  );
}
