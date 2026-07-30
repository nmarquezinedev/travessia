import { PageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/settings-form";
import { getAdminData } from "@/services/admin-data";

export const dynamic = "force-dynamic";

export default async function Configuracoes() {
  const data = await getAdminData();
  return <>
    <PageHeader title="Configurações" description="SEO, endereço público, dados e preferências gerais." />
    <SettingsForm data={data} />
  </>;
}
