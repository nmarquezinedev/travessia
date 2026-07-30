import { PageHeader } from "@/components/admin/page-header";
import { ImagesManager } from "@/components/admin/images-manager";
import { getAdminData } from "@/services/admin-data";

export default async function ImagesPage() {
  const data = await getAdminData();
  return <>
    <PageHeader title="Imagens" description="Gerencie as imagens usadas no perfil, na aparência e no compartilhamento." />
    <ImagesManager profile={data.profile} appearance={data.appearance} />
  </>;
}
