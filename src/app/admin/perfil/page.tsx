import { PageHeader } from "@/components/admin/page-header";
import { ProfileForm } from "@/components/admin/profile-form";
import { getAdminData } from "@/services/admin-data";

export const dynamic = "force-dynamic";

export default async function Perfil() {
  const data = await getAdminData();
  return <>
    <PageHeader title="Perfil" description="Edite suas informações públicas e formas de contato." />
    <ProfileForm ownerId={data.userId} initialProfile={data.profile} />
  </>;
}
