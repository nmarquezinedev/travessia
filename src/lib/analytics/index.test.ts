import { describe, expect, it } from "vitest";
import { buildLinkPerformance, calculateClickRate, isUuid, lastSevenUtcDays } from ".";

describe("analytics", () => {
  it("calcula taxa zero sem visualizações", () => expect(calculateClickRate(0, 10)).toBe(0));
  it("calcula a taxa real", () => expect(calculateClickRate(200, 25)).toBe(12.5));
  it("gera sete dias consecutivos, incluindo dias sem eventos", () => {
    const days = lastSevenUtcDays(new Date("2026-07-30T15:00:00Z"));
    expect(days).toHaveLength(7);
    expect(days[0].date).toBe("2026-07-24");
    expect(days[6].date).toBe("2026-07-30");
  });
  it("ordena desempenho e calcula participação", () => {
    const links = [{ id: "a", title: "A" }, { id: "b", title: "B" }];
    expect(buildLinkPerformance(links, { a: 1, b: 3 }, 4)).toEqual([
      { id: "b", title: "B", clicks: 3, share: 75 },
      { id: "a", title: "A", clicks: 1, share: 25 },
    ]);
  });
  it("bloqueia IDs antigos ou inválidos", () => {
    expect(isUuid("1")).toBe(false);
    expect(isUuid("00000000-0000-4000-8000-000000000001")).toBe(true);
  });
});
