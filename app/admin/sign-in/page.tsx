import { redirect } from "next/navigation";
import { GoogleButton } from "@/components/AuthButtons";
import { Photo } from "@/components/ui";
import { adminState } from "@/lib/server/auth";

export default async function Page() {
  const s = await adminState();
  if (s.signedIn) redirect(s.admin ? "/admin" : "/admin/denied");
  return (
    <main className="signin">
      <div className="media"><Photo src="/photos/sunset.jpg" label="" /></div>
      <div className="form">
        <div className="stack" style={{ alignItems: "center", gap: 20 }}>
          <img src="/brand/logo.png" alt="Sacred Vitae" width={72} height={72} />
          <GoogleButton />
          <p className="hint">For the owner only.</p>
        </div>
      </div>
    </main>
  );
}
