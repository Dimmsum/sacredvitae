"use client";
import Link from "next/link";
import { useState } from "react";
import { Field, Photo } from "@/components/ui";

export default function SignIn() {
  const [sentTo, setSentTo] = useState("");
  return (
    <main className="signin">
      <div className="media"><Photo src="/photos/sunset.jpg" label="" /></div>
      <div className="form">
        <div className="stack" style={{ width: "100%", maxWidth: 380, gap: 20 }}>
          <img src="/brand/logo.png" alt="" width={72} height={72} />
          {sentTo ? (
            <div className="stack" key="sent">
              <h1 className="h2">Check your <em>inbox.</em></h1>
              <p className="body">Demo: nothing was emailed to {sentTo}. Use the button to stand in for the link.</p>
              <Link className="btn" href="/admin">Open sign-in link</Link>
            </div>
          ) : (
            <form className="stack" style={{ gap: 20 }} onSubmit={(e) => { e.preventDefault(); setSentTo(String(new FormData(e.currentTarget).get("email"))); }}>
              <h1 className="h2">Welcome <em>back.</em></h1>
              <p className="body">Sign in to manage your events and&nbsp;stories.</p>
              <Field label="Email"><input className="fi" name="email" type="email" required defaultValue="kyra@example.com" /></Field>
              <button className="btn" type="submit">Email me a sign-in link</button>
              <p className="hint">For the owner only. No password to remember.</p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
