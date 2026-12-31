import { HeaderUnlessHome, SiteFooter } from "@/components/SiteChrome";
import { getSite } from "@/lib/server/queries";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const site = await getSite();
  return (
    <>
      <HeaderUnlessHome />
      <main>{children}</main>
      <SiteFooter site={site} />
    </>
  );
}
