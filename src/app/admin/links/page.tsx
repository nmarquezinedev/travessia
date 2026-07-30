import { LinksManager } from "@/components/admin/links-manager";
import { PageHeader } from "@/components/admin/page-header";
import { getAdminData } from "@/services/admin-data";

export const dynamic = "force-dynamic";

export default async function LinksPage() {
  const data = await getAdminData();
  return <>
    <PageHeader title="Links" description="Crie, organize e programe os links da sua página." />
    <LinksManager profileId={data.profile?.id ?? null} initialLinks={data.links} />
  </>;
}
