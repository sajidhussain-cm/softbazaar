import SettingsForm from "../../../components/admin/SettingsForm";
import { getSettings } from "../../../lib/settings";

export default async function AdminSettingsPage() {
  const settings = await getSettings();
  return (
    <>
      <h1>Site settings</h1>
      <p className="admin-sub">Brand text, the announcement bar and the contact email.</p>
      <SettingsForm initial={settings} />
    </>
  );
}
