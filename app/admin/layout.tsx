"use client";
import { usePathname } from "next/navigation";
import { AdminHeader } from "@/components/AdminChrome";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const signIn = usePathname() === "/admin/sign-in";
  return <>{!signIn && <AdminHeader />}{children}</>;
}
