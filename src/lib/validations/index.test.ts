import { describe, expect, it } from "vitest";
import { importSchema, linkSchema } from ".";

const link = (url: string) => ({ title: "Teste", url, is_active: true, is_featured: false, open_new_tab: true });

describe("validações", () => {
  it.each(["javascript:window.__xss_test=true", "data:text/html,test", "file:///etc/passwd", "vbscript:test", "blob:https://example.com/id", "//example.com", "https://user:pass@example.com", "java%73cript:alert(1)", "\u0000https://example.com"])("rejeita protocolo ou formato perigoso: %s", (url) => {
    expect(() => linkSchema.parse(link(url))).toThrow();
  });
  it.each(["https://example.com", "HTTP://example.com", "mailto:contato@example.com", "tel:+5511999999999"])("aceita protocolo aprovado: %s", (url) => {
    expect(linkSchema.parse(link(url)).url.toLowerCase()).toContain(url.split(":")[0].toLowerCase());
  });
  it("trata marcadores de SQL injection como URL inválida", () => {
    for (const value of ["'", "\"", "' OR '1'='1", "1 OR 1=1", "test');--", "%27"]) expect(() => linkSchema.parse(link(value))).toThrow();
  });
  it("rejeita importação com owner_id", () => expect(() => importSchema.parse({ version: 1, profile: { display_name: "Nicole", username: "nicole", analytics_enabled: true, qr_code_enabled: true, owner_id: "segredo" }, appearance: {}, links: [] })).toThrow());
  it("rejeita profile_id forjado em links importados", () => expect(() => importSchema.parse({ version: 1, profile: { display_name: "Nicole", username: "nicole", analytics_enabled: true, qr_code_enabled: true }, appearance: {}, links: [{ ...link("https://example.com"), position: 0, profile_id: "forjado" }] })).toThrow());
});
