import { AppearanceEditor } from "@/components/admin/appearance-editor";
import { PageHeader } from "@/components/admin/page-header";
import { getAdminData } from "@/services/admin-data";

export const dynamic = "force-dynamic";

export default async function Aparencia() {
  const data = await getAdminData();
  return <>
    <PageHeader title="Aparência" description="Personalize o visual e acompanhe a prévia em tempo real." />
    <AppearanceEditor profile={data.profile} initialAppearance={data.appearance} links={data.links} />
  </>;
}
