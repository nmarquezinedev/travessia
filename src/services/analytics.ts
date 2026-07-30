import { createClient } from "@/lib/supabase/server";
import { buildLinkPerformance, calculateClickRate, lastSevenUtcDays, type DailyAnalytics } from "@/lib/analytics";
import type { LinkItem } from "@/types";

export type AnalyticsData = {
  views: number;
  clicks: number;
  clickRate: number;
  daily: DailyAnalytics[];
  links: ReturnType<typeof buildLinkPerformance>;
};

async function exactCount(
  query: PromiseLike<{ count: number | null; error: { message: string } | null }>,
) {
  const { count, error } = await query;
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function getAnalyticsData(): Promise<AnalyticsData> {
  const supabase = await createClient();
  if (!supabase) throw new Error("Supabase não está configurado.");
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) throw new Error("Sessão inválida. Entre novamente.");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("owner_id", auth.user.id)
    .maybeSingle();
  if (profileError) throw new Error(`Não foi possível localizar o perfil: ${profileError.message}`);
  if (!profile) return { views: 0, clicks: 0, clickRate: 0, daily: [], links: [] };

  const { data: links, error: linksError } = await supabase
    .from("links")
    .select("id,title")
    .eq("profile_id", profile.id)
    .order("position");
  if (linksError) throw new Error(`Não foi possível carregar os links: ${linksError.message}`);

  const days = lastSevenUtcDays();
  const [views, clicks, ...dailyCounts] = await Promise.all([
    exactCount(supabase.from("page_views").select("*", { count: "exact", head: true }).eq("profile_id", profile.id)),
    exactCount(supabase.from("link_clicks").select("*", { count: "exact", head: true }).eq("profile_id", profile.id)),
    ...days.flatMap((day) => [
      exactCount(supabase.from("page_views").select("*", { count: "exact", head: true }).eq("profile_id", profile.id).gte("created_at", day.start).lt("created_at", day.end)),
      exactCount(supabase.from("link_clicks").select("*", { count: "exact", head: true }).eq("profile_id", profile.id).gte("created_at", day.start).lt("created_at", day.end)),
    ]),
  ]);

  const linkRows = (links ?? []) as Pick<LinkItem, "id" | "title">[];
  const linkCounts = await Promise.all(linkRows.map((link) =>
    exactCount(supabase.from("link_clicks").select("*", { count: "exact", head: true }).eq("profile_id", profile.id).eq("link_id", link.id)),
  ));
  const counts = Object.fromEntries(linkRows.map((link, index) => [link.id, linkCounts[index]]));
  const daily = days.map((day, index) => ({
    date: day.date,
    label: day.label,
    views: dailyCounts[index * 2],
    clicks: dailyCounts[index * 2 + 1],
  }));

  return { views, clicks, clickRate: calculateClickRate(views, clicks), daily, links: buildLinkPerformance(linkRows, counts, clicks) };
}
