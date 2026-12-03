import { Welcome } from "@/components/Welcome";
import { getSettings } from "@/lib/data/settings";
import { formatDateLong } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function WelcomePage() {
  const settings = await getSettings();
  return <Welcome message={settings.welcomeMessage} since={formatDateLong(settings.startDate)} />;
}
