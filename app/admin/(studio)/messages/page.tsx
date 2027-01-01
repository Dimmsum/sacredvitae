import { emailEnabled } from "@/lib/server/email";
import { Messages } from "@/components/admin/Messages";
import { requireAdmin } from "@/lib/server/auth";
import { emailLog, messages } from "@/lib/server/queries";

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireAdmin();
  const { tab } = await searchParams;
  const [m, e] = await Promise.all([messages(), emailLog()]);
  return <Messages messages={m} emails={e} sending={emailEnabled()} start={tab === "emails" ? "Email log" : "Inbox"} />;
}
