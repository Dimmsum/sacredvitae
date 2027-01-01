import { HeaderUnlessHome, SiteFooter } from "@/components/SiteChrome";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderUnlessHome />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
