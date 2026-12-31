"use client";
import { useEffect, useState } from "react";
import type { Result } from "@/lib/actions/admin";
import { useToast } from "@/lib/toast";

/** Runs an admin action, shows its message and reports whether it worked. */
export function useAction() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  async function run<T>(action: Promise<Result<T>>, opts: { quiet?: boolean } = {}) {
    setBusy(true);
    try {
      const r = await action;
      if (!r.ok) toast(r.error);
      else if (!opts.quiet) toast(r.message);
      return r.ok ? r : null;
    } catch {
      toast("Something went wrong. Nothing may have been saved.");
      return null;
    } finally {
      setBusy(false);
    }
  }
  return { run, busy, toast };
}

/** Warns before leaving an editor with unsaved changes. */
export function useUnsaved(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const unload = (e: BeforeUnloadEvent) => e.preventDefault();
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a[href]");
      if (a && !a.closest(".editor") && !confirm("Leave without saving your changes?")) { e.preventDefault(); e.stopPropagation(); }
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => { window.removeEventListener("beforeunload", unload); document.removeEventListener("click", click, true); };
  }, [dirty]);
}
