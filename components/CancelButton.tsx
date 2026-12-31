"use client";
import { useState, useTransition } from "react";
import { cancelMyBooking } from "@/lib/actions/public";

export function CancelButton({ token }: { token: string }) {
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <>
      <button type="button" className="btn" disabled={busy} onClick={() => start(async () => setError((await cancelMyBooking(token)).error ?? ""))}>{busy ? "Cancelling…" : "Yes, cancel my spot"}</button>
      {error && <p className="err" role="alert">{error}</p>}
    </>
  );
}
