import { describe, expect, it } from "vitest";
import { createContentSecurityPolicy } from "./next.config";

describe("Content Security Policy", () => {
  it("permite os recursos do Next.js somente em desenvolvimento", () => {
    const policy = createContentSecurityPolicy("development");
    expect(policy).toContain("script-src 'self' 'unsafe-inline' 'unsafe-eval'");
    expect(policy).toContain("connect-src 'self' https://*.supabase.co ws: http:");
    expect(policy).not.toContain("upgrade-insecure-requests");
  });

  it("não permite recursos de desenvolvimento em produção", () => {
    const policy = createContentSecurityPolicy("production");
    expect(policy).toContain("script-src 'self' 'unsafe-inline'");
    expect(policy).not.toContain("'unsafe-eval'");
    expect(policy).toContain("connect-src 'self' https://*.supabase.co");
    expect(policy).not.toMatch(/connect-src[^;]*\b(?:ws:|http:)/);
    expect(policy).toContain("upgrade-insecure-requests");
  });
});
