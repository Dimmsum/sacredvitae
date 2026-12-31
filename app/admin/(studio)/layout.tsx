import { AdminHeader } from "@/components/AdminChrome";
import { requireAdmin } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const email = await requireAdmin();
  const [{ unread }] = await sql<{ unread: number }[]>`select count(*)::int as unread from contact_messages where status = 'new'`;
  return (
    <>
      <AdminHeader email={email} unread={unread} />
      {children}
    </>
  );
}
