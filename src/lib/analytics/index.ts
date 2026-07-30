import type { LinkItem } from "@/types";

export type DailyAnalytics = { date: string; label: string; views: number; clicks: number };
export type LinkPerformance = { id: string; title: string; clicks: number; share: number };

export function calculateClickRate(views: number, clicks: number) {
  return views > 0 ? (clicks / views) * 100 : 0;
}

export function lastSevenUtcDays(now = new Date()) {
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  return Array.from({ length: 7 }, (_, index) => {
    const start = new Date(end);
    start.setUTCDate(end.getUTCDate() - (7 - index));
    const next = new Date(start);
    next.setUTCDate(start.getUTCDate() + 1);
    return {
      date: start.toISOString().slice(0, 10),
      label: new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "UTC" }).format(start),
      start: start.toISOString(),
      end: next.toISOString(),
    };
  });
}

export function buildLinkPerformance(
  links: Pick<LinkItem, "id" | "title">[],
  counts: Record<string, number>,
  totalClicks: number,
): LinkPerformance[] {
  return links
    .map((link) => ({
      id: link.id,
      title: link.title,
      clicks: counts[link.id] ?? 0,
      share: totalClicks > 0 ? ((counts[link.id] ?? 0) / totalClicks) * 100 : 0,
    }))
    .sort((a, b) => b.clicks - a.clicks || a.title.localeCompare(b.title));
}

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
