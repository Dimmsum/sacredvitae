"use client";
import { usePathname } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const home = usePathname() === "/";
  return (
    <>
      {!home && <SiteHeader />}
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
