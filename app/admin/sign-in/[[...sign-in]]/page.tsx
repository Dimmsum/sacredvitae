import { SignIn } from "@clerk/nextjs";
import { Photo } from "@/components/ui";

export default function Page() {
  return (
    <main className="signin">
      <div className="media"><Photo src="/photos/sunset.jpg" label="" /></div>
      <div className="form">
        <div className="stack" style={{ alignItems: "center", gap: 20 }}>
          <img src="/brand/logo.png" alt="Sacred Vitae" width={72} height={72} />
          <SignIn />
          <p className="hint">For the owner only.</p>
        </div>
      </div>
    </main>
  );
}
