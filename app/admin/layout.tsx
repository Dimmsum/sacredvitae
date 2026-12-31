import { ClerkProvider } from "@clerk/nextjs";

export const metadata = { title: "Studio" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <ClerkProvider signInUrl="/admin/sign-in" signInFallbackRedirectUrl="/admin" signUpFallbackRedirectUrl="/admin">{children}</ClerkProvider>;
}
