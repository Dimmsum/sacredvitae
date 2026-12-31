import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { cache } from "react";

const allowlist = () => (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);

/** The signed-in admin's email, or null. An empty allowlist lets nobody in. */
export const adminState = cache(async () => {
  const { userId } = await auth();
  if (!userId) return { signedIn: false as const, admin: null };
  const user = await currentUser();
  const primary = user?.primaryEmailAddress;
  const email = primary?.verification?.status === "verified" ? primary.emailAddress.toLowerCase() : null;
  return { signedIn: true as const, admin: email && allowlist().includes(email) ? email : null };
});

/** Call at the top of every admin page and admin action. Layouts alone are not a security boundary. */
export async function requireAdmin(): Promise<string> {
  const s = await adminState();
  if (!s.signedIn) redirect("/admin/sign-in");
  if (!s.admin) redirect("/admin/denied");
  return s.admin;
}
