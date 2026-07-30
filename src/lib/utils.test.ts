import { describe, expect, it } from "vitest";
import { calculateCtr, isLinkPublic, isSafeUrl, normalizeUrl, sanitizeFileName } from "./utils";

describe("URLs seguras", () => {
  it.each(["https://example.com", "http://example.com", "mailto:nicole@example.com", "tel:+5511999999999"])("aceita %s", (url) => expect(isSafeUrl(url)).toBe(true));
  it.each(["javascript:alert(1)", "data:text/html,x", "file:///etc/passwd", "vbscript:msgbox(1)", "//example.com", "https://user:pass@example.com", "\u0000https://example.com"])("bloqueia %s", (url) => expect(isSafeUrl(url)).toBe(false));
  it("normaliza domínio, e-mail e telefone", () => {
    expect(normalizeUrl("example.com")).toBe("https://example.com");
    expect(normalizeUrl("nicole@example.com")).toBe("mailto:nicole@example.com");
    expect(normalizeUrl("+55 (11) 99999-9999")).toBe("tel:+5511999999999");
  });
});

describe("nomes de arquivo", () => {
  it("remove travessia, separadores e limita o tamanho", () => {
    const result = sanitizeFileName("../Pasta/arquivo com espaço.png");
    expect(result).not.toContain("..");
    expect(result).not.toContain("/");
    expect(result.length).toBeLessThanOrEqual(120);
  });
});

describe("publicação dos links", () => {
  const now = new Date("2026-07-29T12:00:00Z");
  it("exibe link ativo", () => expect(isLinkPublic({ is_active: true, publish_at: null, expires_at: null }, now)).toBe(true));
  it("oculta inativo", () => expect(isLinkPublic({ is_active: false, publish_at: null, expires_at: null }, now)).toBe(false));
  it("oculta agendado", () => expect(isLinkPublic({ is_active: true, publish_at: "2026-07-30T00:00:00Z", expires_at: null }, now)).toBe(false));
  it("oculta expirado", () => expect(isLinkPublic({ is_active: true, publish_at: null, expires_at: "2026-07-28T00:00:00Z" }, now)).toBe(false));
});

describe("analytics", () => {
  it("calcula CTR e evita divisão por zero", () => {
    expect(calculateCtr(25, 100)).toBe(25);
    expect(calculateCtr(10, 0)).toBe(0);
  });
});
