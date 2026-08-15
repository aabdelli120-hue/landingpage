import { redirect } from "next/navigation";
import { SettingsForm } from "@/components/app/settings-form";
import { requireUser } from "@/lib/auth/require-user";

export default async function SettingsPage() {
  const ctx = await requireUser();
  if (!ctx.workspace) redirect("/onboarding");
  return <SettingsForm workspace={ctx.workspace} />;
}
