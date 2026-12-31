import { RegisterForm } from "@/components/RegisterForm";
import { Missing } from "@/components/ui";
import { publicEvent } from "@/lib/server/queries";
import { today } from "@/lib/format";

export default async function Register({ params }: { params: Promise<{ id: string }> }) {
  const e = await publicEvent((await params).id);
  if (!e || e.status !== "published" || !e.open || e.date < today()) return <Missing what="sign-up form" href="/events" />;
  return <RegisterForm e={e} />;
}
