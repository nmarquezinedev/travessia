import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const login = readFileSync(join(root, "src/app/admin/login/page.tsx"), "utf8");
const middleware = readFileSync(join(root, "src/middleware.ts"), "utf8");
const sidebar = readFileSync(join(root, "src/components/admin/sidebar.tsx"), "utf8");
const browserClient = readFileSync(join(root, "src/lib/supabase/client.ts"), "utf8");
const resetPassword = readFileSync(join(root, "src/app/admin/redefinir-senha/page.tsx"), "utf8");

describe("fluxo de autenticação", () => {
  it("usa texto neutro no login", () => {
    expect(login).toContain("Bem-vinda");
    expect(login).toContain("Entre para continuar.");
    expect(login).not.toMatch(/administrar sua página|área administrativa|painel administrativo/i);
  });

  it("mantém todas as rotas administrativas sob o middleware", () => {
    expect(middleware).toContain('matcher: ["/admin/:path*"]');
    expect(middleware).toContain('new URL("/admin/login", request.url)');
    expect(middleware).toContain('new URL("/admin", request.url)');
    expect(middleware).toContain("supabase.auth.getUser()");
  });

  it("mantém logout real e cliente público sem service role", () => {
    expect(sidebar).toContain("auth.signOut()");
    expect(browserClient).not.toMatch(/service.?role/i);
    expect(login).not.toContain("signUp");
  });
  it("autentica pelo Supabase e só navega depois do sucesso", () => {
    expect(login).toContain("auth.signInWithPassword(values)");
    expect(login).toContain('method="post"');
    expect(login).toContain("onSubmit={handleSubmit(submit)}");
    expect(login).toContain('router.push("/admin")');
    expect(login).toMatch(/if \(error\)[\s\S]*return;[\s\S]*router\.push\("\/admin"\)/);
  });

  it("não permite fallback GET em formulários com senha", () => {
    expect(login).toContain('method="post"');
    expect(resetPassword).toContain('method="post"');
  });
});
