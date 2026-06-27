import { getSettings } from "@/lib/data";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function SettingsPage() {
  const settings = await getSettings();
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="mt-1 text-sm text-white/50">
          Manage all site content, effects, AI behavior, and social links.
        </p>
      </header>
      <SettingsForm initial={settings} />
    </div>
  );
}
