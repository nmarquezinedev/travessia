import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Login from "./page";

const mocks = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  push: vi.fn(),
  refresh: vi.fn(),
  error: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push, refresh: mocks.refresh }),
}));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ auth: { signInWithPassword: mocks.signInWithPassword } }),
}));
vi.mock("sonner", () => ({ toast: { error: mocks.error } }));
vi.mock("@/components/ui/logo", () => ({ Logo: () => <span>Logo</span> }));

function submitCredentials() {
  fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "test@example.com" } });
  fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "senha-segura" } });
  fireEvent.submit(screen.getByRole("button", { name: "Entrar" }).closest("form")!);
}

describe("login administrativo", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(cleanup);

  it("usa POST defensivo e navega somente depois da autenticação", async () => {
    mocks.signInWithPassword.mockResolvedValue({ error: null });
    render(<Login />);
    expect(screen.getByRole("button", { name: "Entrar" }).closest("form")).toHaveAttribute("method", "post");
    submitCredentials();
    await waitFor(() => expect(mocks.signInWithPassword).toHaveBeenCalledWith({
      email: "test@example.com",
      password: "senha-segura",
    }));
    expect(mocks.push).toHaveBeenCalledWith("/admin");
    expect(mocks.refresh).toHaveBeenCalled();
  });

  it("não navega quando o Supabase rejeita as credenciais", async () => {
    mocks.signInWithPassword.mockResolvedValue({ error: { code: "invalid_credentials", message: "sensitive detail" } });
    render(<Login />);
    submitCredentials();
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith("E-mail ou senha incorretos."));
    expect(mocks.push).not.toHaveBeenCalled();
    expect(mocks.refresh).not.toHaveBeenCalled();
  });
});
