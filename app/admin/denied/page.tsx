import { SignOutButton } from "@clerk/nextjs";
import Link from "next/link";
import { redirect } from "next/navigation";
import { adminState } from "@/lib/server/auth";

export default async function Denied() {
  const s = await adminState();
  if (!s.signedIn) redirect("/admin/sign-in");
  if (s.admin) redirect("/admin");
  return (
    <main className="wrap section narrow center">
      <h1 className="h2">This account has <em>no access.</em></h1>
      <p className="lede">The studio is only for the site owner. If that is you, sign in with the owner&rsquo;s email.</p>
      <div className="row">
        <SignOutButton redirectUrl="/admin/sign-in"><button type="button" className="btn">Use another account</button></SignOutButton>
        <Link className="btn-o" href="/">Back to the website</Link>
      </div>
    </main>
  );
}
