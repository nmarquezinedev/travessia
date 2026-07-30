import { beforeEach, describe, expect, it, vi } from "vitest";

const { eqCalls, createClient } = vi.hoisted(() => {
  const eqCalls: Array<[string, string, unknown]> = [];
  const createClient = vi.fn(async () => ({
    auth: { getUser: async () => ({ data: { user: { id: "owner-123" } }, error: null }) },
    from(table: string) {
      const result = { count: 0, data: table === "links" ? [] : null, error: null };
      const builder = {
        select() { return builder; },
        eq(column: string, value: unknown) { eqCalls.push([table, column, value]); return builder; },
        gte() { return builder; },
        lt() { return builder; },
        order() { return Promise.resolve(result); },
        maybeSingle() { return Promise.resolve(table === "profiles" ? { data: { id: "profile-456" }, error: null } : result); },
        then(resolve: (value: typeof result) => unknown) { return Promise.resolve(result).then(resolve); },
      };
      return builder;
    },
  }));
  return { eqCalls, createClient };
});

vi.mock("@/lib/supabase/server", () => ({ createClient }));

import { getAnalyticsData } from "./analytics";

describe("autorização da consulta de analytics", () => {
  beforeEach(() => { eqCalls.length = 0; vi.clearAllMocks(); });

  it("resolve o perfil pelo owner_id autenticado e fixa esse profile_id nas agregações", async () => {
    await getAnalyticsData();
    expect(eqCalls).toContainEqual(["profiles", "owner_id", "owner-123"]);
    expect(eqCalls.filter(([table, column]) => ["page_views", "link_clicks"].includes(table) && column === "profile_id").every(([, , value]) => value === "profile-456")).toBe(true);
  });
});
