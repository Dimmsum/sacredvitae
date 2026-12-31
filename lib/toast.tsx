"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

const Ctx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState<{ id: number; text: string } | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 4200);
    return () => clearTimeout(t);
  }, [msg]);
  const toast = useCallback((text: string) => setMsg({ id: Date.now(), text }), []);
  return (
    <Ctx.Provider value={toast}>
      {children}
      <div aria-live="polite" className="toastbox">{msg && <p key={msg.id} className="toast">{msg.text}</p>}</div>
    </Ctx.Provider>
  );
}
