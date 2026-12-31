"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Data, Signup, SVEvent, SignupStatus } from "./types";
import { seed } from "./seed";

const KEY = "sacredvitae-demo-v1";
export const seats = (s: Signup) => 1 + (s.guest ? 1 : 0);
export const taken = (data: Data, eventId: string) =>
  data.signups.filter((s) => s.eventId === eventId && s.status === "going").reduce((n, s) => n + seats(s), 0);
export const uid = () => Math.random().toString(36).slice(2, 9);

/** Moves waitlisted people up, oldest first, while there is room. */
function promote(data: Data, eventId: string): Signup[] {
  const ev = data.events.find((e) => e.id === eventId);
  if (!ev) return data.signups;
  let used = taken(data, eventId);
  return data.signups.map((s) => {
    if (s.eventId !== eventId || s.status !== "waitlist" || used + seats(s) > ev.capacity) return s;
    used += seats(s);
    return { ...s, status: "going" as SignupStatus };
  });
}

type Store = {
  data: Data;
  update: (fn: (d: Data) => Data) => void;
  register: (ev: SVEvent, p: { name: string; email: string; phone: string; guest: string }) => Signup | string;
  cancelSignup: (id: string) => void;
  toast: (msg: string) => void;
  reset: () => void;
};
const Ctx = createContext<Store | null>(null);
export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data | null>(null);
  const [msg, setMsg] = useState<{ id: number; text: string } | null>(null);
  const ref = useRef<Data | null>(null);

  const commit = useCallback((next: Data) => {
    ref.current = next;
    setData(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* demo still works in memory */ }
  }, []);

  useEffect(() => {
    let initial: Data | null = null;
    try { initial = JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { /* fall back to seed */ }
    commit(initial ?? seed());
  }, [commit]);

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 3200);
    return () => clearTimeout(t);
  }, [msg]);

  if (!data) return <div className="loading" aria-label="Loading" />;

  const update = (fn: (d: Data) => Data) => commit(fn(ref.current!));
  const toast = (text: string) => setMsg({ id: Date.now(), text });

  const register: Store["register"] = (ev, p) => {
    const d = ref.current!;
    const email = p.email.trim().toLowerCase();
    if (d.signups.some((s) => s.eventId === ev.id && s.email === email && s.status !== "cancelled"))
      return "That email already has a spot for this event.";
    const need = p.guest ? 2 : 1;
    const fits = taken(d, ev.id) + need <= ev.capacity;
    if (!fits && !ev.waitlist) return "Sorry, this event is full.";
    const s: Signup = { id: uid(), eventId: ev.id, ...p, email, status: fits ? "going" : "waitlist", attended: false };
    commit({ ...d, signups: [...d.signups, s] });
    return s;
  };

  const cancelSignup = (id: string) => {
    const d = ref.current!;
    const s = d.signups.find((x) => x.id === id);
    if (!s) return;
    const next = { ...d, signups: d.signups.map((x) => (x.id === id ? { ...x, status: "cancelled" as SignupStatus } : x)) };
    commit({ ...next, signups: promote(next, s.eventId) });
  };

  return (
    <Ctx.Provider value={{ data, update, register, cancelSignup, toast, reset: () => { commit(seed()); toast("Demo data reset"); } }}>
      {children}
      <div aria-live="polite" className="toastbox">{msg && <p key={msg.id} className="toast">{msg.text}</p>}</div>
    </Ctx.Provider>
  );
}
