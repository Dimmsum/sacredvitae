import { betterAuth } from "better-auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Pool } from "pg";
import { cache } from "react";

const globalForAuth = globalThis as unknown as { authPool?: Pool };

// Google is the only way in. Don't enable email and password without email verification:
// anyone could then register the owner's address and pass the allowlist.
export const auth = betterAuth({
  database: (globalForAuth.authPool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 3 })),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      prompt: "select_account",
    },
  },
});

export const adminEmails = () => (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);

/** The signed-in admin's email, or null. An empty allowlist lets nobody in. */
export const adminState = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { signedIn: false as const, admin: null };
  const email = session.user.emailVerified ? session.user.email.toLowerCase() : null;
  return { signedIn: true as const, admin: email && adminEmails().includes(email) ? email : null };
});

/** Call at the top of every admin page and admin action. Layouts alone are not a security boundary. */
export async function requireAdmin(): Promise<string> {
  const s = await adminState();
  if (!s.signedIn) redirect("/admin/sign-in");
  if (!s.admin) redirect("/admin/denied");
  return s.admin;
}
