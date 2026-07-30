import { BarChart3, Eye, Link2, MousePointerClick } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { getAdminData } from "@/services/admin-data";
import { getAnalyticsData } from "@/services/analytics";

export default async function Dashboard() {
  const [admin, analytics] = await Promise.all([getAdminData(), getAnalyticsData()]);
  const active = admin.links.filter((link) => link.is_active).length;
  const stats = [
    ["Visualizações", analytics.views.toLocaleString("pt-BR"), Eye],
    ["Cliques", analytics.clicks.toLocaleString("pt-BR"), MousePointerClick],
    ["Taxa de cliques", `${analytics.clickRate.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`, BarChart3],
    ["Links ativos", active.toLocaleString("pt-BR"), Link2],
  ] as const;
  return <><PageHeader title={`Olá${admin.profile?.display_name ? `, ${admin.profile.display_name}` : ""}`} description="Aqui está o resumo real da sua página." />
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(([label, value, Icon]) => <article key={label} className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="text-sm text-neutral-500">{label}</span><Icon className="text-[#806a87]" size={19} /></div><strong className="mt-3 block text-2xl">{value}</strong></article>)}</section>
    <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-6"><h2 className="font-semibold">Próximos passos</h2><ul className="mt-4 space-y-3 text-sm text-neutral-600"><li>Revise seus links publicados.</li><li>Personalize sua imagem de compartilhamento.</li><li>Acompanhe os dados reais na seção Analytics.</li></ul></section>
  </>;
}
