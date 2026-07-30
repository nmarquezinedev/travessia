import { afterEach, describe, expect, it, vi } from "vitest";
import { trackLinkClick } from "./client";

const id = "00000000-0000-4000-8000-000000000001";
afterEach(() => vi.restoreAllMocks());

describe("registro de clique", () => {
  it("usa fetch keepalive quando sendBeacon não está disponível", () => {
    Object.defineProperty(navigator, "sendBeacon", { configurable: true, value: undefined });
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 204 }));
    expect(trackLinkClick(id, true)).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith("/api/analytics/click", expect.objectContaining({ method: "POST", keepalive: true }));
  });
  it("não envia IDs inválidos nem quando analytics está desativado", () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response());
    expect(trackLinkClick("antigo", true)).toBe(false);
    expect(trackLinkClick(id, false)).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
