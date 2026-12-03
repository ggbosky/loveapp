import { Welcome } from "@/components/Welcome";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/data/settings";

export const dynamic = "force-dynamic";

export default async function WelcomePage() {
  await requireUser();
  const settings = await getSettings();
  return <Welcome message={settings.welcomeMessage} />;
}
