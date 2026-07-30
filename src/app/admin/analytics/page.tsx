import { PageHeader } from "@/components/admin/page-header";
import { AnalyticsChart } from "@/components/admin/analytics-chart";
import { getAnalyticsData } from "@/services/analytics";

export default async function AnalyticsPage() {
  const data = await getAnalyticsData();
  const empty = data.views === 0 && data.clicks === 0;
  const cards = [
    ["Visualizações", data.views.toLocaleString("pt-BR")],
    ["Cliques", data.clicks.toLocaleString("pt-BR")],
    ["Taxa de cliques", `${data.clickRate.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`],
  ];
  return <>
    <PageHeader title="Analytics" description="Dados reais de alcance e desempenho da sua página."/>
    <div className="grid gap-4 sm:grid-cols-3">{cards.map(([label, value]) => <article key={label} className="rounded-2xl border bg-white p-5"><span className="text-sm text-neutral-500">{label}</span><strong className="mt-2 block text-2xl">{value}</strong></article>)}</div>
    {empty && <p className="mt-5 rounded-2xl border border-dashed bg-white p-6 text-sm text-neutral-600">Ainda não há dados suficientes. As visualizações e os cliques aparecerão aqui conforme a página receber visitas.</p>}
    <article className="mt-5 min-w-0 rounded-2xl border bg-white p-4 sm:p-5"><h2 className="mb-5 font-semibold">Últimos 7 dias</h2><AnalyticsChart data={data.daily}/></article>
    <article className="mt-5 overflow-hidden rounded-2xl border bg-white"><h2 className="p-5 font-semibold">Desempenho dos links</h2>
      {data.links.length === 0 ? <p className="border-t p-5 text-sm text-neutral-500">Nenhum link cadastrado.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[480px] text-left text-sm"><thead className="bg-neutral-50"><tr><th className="p-4">Link</th><th className="p-4">Cliques</th><th className="p-4">Participação</th></tr></thead><tbody>{data.links.map((link)=><tr className="border-t" key={link.id}><td className="p-4 font-medium">{link.title}</td><td className="p-4">{link.clicks.toLocaleString("pt-BR")}</td><td className="p-4">{link.share.toLocaleString("pt-BR",{maximumFractionDigits:1})}%</td></tr>)}</tbody></table></div>}
    </article>
  </>;
}
