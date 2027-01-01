"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import { SignOutButton } from "@/components/AuthButtons";
import { noOrphan } from "@/lib/format";

const nav = [["Overview", "/admin"], ["Events", "/admin/events"], ["Journal", "/admin/journal"], ["People", "/admin/people"], ["Messages", "/admin/messages"]];

export function AdminHeader({ email, unread }: { email: string; unread: number }) {
  const path = usePathname();
  return (
    <header className="abar">
      <div className="wrap row" style={{ justifyContent: "space-between", paddingTop: 10 }}>
        <span className="row"><img src="/brand/logo.png" alt="" width={40} height={40} /><span style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontSize: 24 }}>Sacred Vitae studio</span></span>
        <span className="row" style={{ gap: 24 }}><Link className="flink" href="/">View website</Link><span className="hint" style={{ color: "#E6DDF0" }}>{email}</span><SignOutButton to="/" label="Sign out" className="textbtn" style={{ color: "#FCF8EE" }} /></span>
      </div>
      <nav aria-label="Studio" className="wrap anav">
        {nav.map(([t, h]) => <Link key={h} href={h} className={`an ${(h === "/admin" ? path === h : path.startsWith(h)) ? "on" : ""}`}>{t}{h === "/admin/messages" && unread > 0 ? ` (${unread})` : ""}</Link>)}
      </nav>
    </header>
  );
}

export function Studio({ title, accent, sub, actions, children }: { title: string; accent?: string; sub: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <main className="wrap studio stack">
      <div className="row between">
        <div className="stack" style={{ gap: 6 }}><h1 className="h2">{title}{accent && <> <em>{accent}</em></>}</h1><p className="small">{noOrphan(sub)}</p></div>
        <div className="row">{actions}</div>
      </div>
      {children}
    </main>
  );
}

export function Table({ head, rows, empty = "Nothing here yet." }: { head: string[]; rows: { key: string; cells: React.ReactNode[]; detail?: React.ReactNode; onToggle?: () => void }[]; empty?: string }) {
  return (
    <div className="scroll">
      <table className="tbl">
        <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <Fragment key={r.key}>
              {/* Clicking anywhere on the row opens it, except on its own links and buttons. */}
              <tr className={r.onToggle ? "expands" : undefined} onClick={(x) => { if (!(x.target as HTMLElement).closest("a,button,input")) r.onToggle?.(); }}>{r.cells.map((c, i) => <td key={i}>{c}</td>)}</tr>
              {r.detail && <tr className="detail"><td colSpan={head.length}>{r.detail}</td></tr>}
            </Fragment>
          ))}
          {!rows.length && <tr><td colSpan={head.length}>{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export function downloadCsv(name: string, rows: (string | number)[][]) {
  // Leading = + - @ would run as a formula in a spreadsheet, so those cells are prefixed.
  const cell = (v: string | number) => `"${String(v).replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`;
  const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}
