"use client";
import { useState } from "react";
import { deleteMessage, retryEmail, setMessageStatus } from "@/lib/actions/admin";
import type { Email, Message } from "@/lib/types";
import { Studio, Table } from "@/components/AdminChrome";
import { Chips, Confirm, Status } from "@/components/ui";
import { useAction } from "@/components/useAction";
import { stamp } from "@/lib/format";

const tabs = ["Inbox", "Archived", "Email log"] as const;

export function Messages({ messages, emails, sending, start }: { messages: Message[]; emails: Email[]; sending: boolean; start: "Inbox" | "Email log" }) {
  const { run, busy } = useAction();
  const [tab, setTab] = useState<(typeof tabs)[number]>(start);
  const [doomed, setDoomed] = useState<Message | null>(null);
  const list = messages.filter((m) => (tab === "Archived") === (m.status === "archived"));
  return (
    <Studio title="Messages" sub={sending ? "What people have written, and what the site has emailed." : "What people have written, and every email the site has recorded. No email provider is set up, so nothing is being sent yet."}>
      <Chips options={tabs} value={tab} onChange={setTab} />
      {tab !== "Email log" && list.length === 0 && <p className="small">Nothing here.</p>}
      {tab !== "Email log" && list.map((m) => (
        <article key={m.id} className="card">
          <div className="row between">
            <div><strong>{m.name}</strong> · <a href={`mailto:${m.email}`}>{m.email}</a><br /><span className="hint">{stamp(m.createdAt)}</span></div>
            {m.status === "new" && <span className="st vi">New</span>}
          </div>
          <p className="body" style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{m.message}</p>
          <div className="row">
            <a className="btn sm" href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message to Sacred Vitae")}`}>Reply</a>
            <button type="button" className="btn-o sm" disabled={busy} onClick={() => run(setMessageStatus(m.id, m.status === "new" ? "read" : "new"), { quiet: true })}>{m.status === "new" ? "Mark read" : "Mark unread"}</button>
            <button type="button" className="btn-o sm" disabled={busy} onClick={() => run(setMessageStatus(m.id, m.status === "archived" ? "read" : "archived"))}>{m.status === "archived" ? "Move to inbox" : "Archive"}</button>
            <button type="button" className="textbtn" onClick={() => setDoomed(m)}>Delete</button>
          </div>
        </article>
      ))}
      {tab === "Email log" && <Table head={["When", "To", "Email", "Status", ""]} empty="No emails yet." rows={emails.map((e) => ({ key: e.id, cells: [
        stamp(e.createdAt), e.to,
        <details key="d"><summary>{e.subject}</summary><p className="small" style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", maxWidth: 560 }}>{e.body}</p>{e.error && <p className="err">{e.error}</p>}</details>,
        <Status key="s" s={e.status} />,
        e.status === "failed" || (sending && e.status !== "sent") ? <button key="r" type="button" className="textbtn" disabled={busy} onClick={() => run(retryEmail(e.id))}>Send again</button> : null,
      ] }))} />}
      {doomed && <Confirm title="Delete this message?" text={`The message from ${doomed.name} is removed for good.`} action="Delete message" onClose={() => setDoomed(null)} onConfirm={() => run(deleteMessage(doomed.id))} />}
    </Studio>
  );
}
