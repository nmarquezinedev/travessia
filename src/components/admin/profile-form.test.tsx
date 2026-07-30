import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProfileForm } from "./profile-form";
import type { Profile } from "@/types";

const { refresh, toastSuccess, toastError, single, insert, update } = vi.hoisted(() => {
  const single = vi.fn();
  const select = vi.fn(() => ({ single }));
  return {
    refresh: vi.fn(),
    toastSuccess: vi.fn(),
    toastError: vi.fn(),
    single,
    select,
    insert: vi.fn(() => ({ select })),
    update: vi.fn(() => ({ eq: () => ({ eq: () => ({ select }) }) })),
  };
});

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("sonner", () => ({ toast: { success: toastSuccess, error: toastError } }));
vi.mock("@/lib/supabase/client", () => ({ createClient: () => ({ from: () => ({ insert, update }) }) }));

const savedProfile: Profile = {
  id: "profile-id", owner_id: "owner-id", display_name: "Nicole", username: "nicole",
  bio: null, contact_email: null, banner_link: null, footer_text: null,
  analytics_enabled: true, qr_code_enabled: true,
};

describe("persistência do perfil", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(cleanup);

  it("cria um perfil e só então informa sucesso", async () => {
    single.mockResolvedValue({ data: savedProfile, error: null });
    render(<ProfileForm ownerId="owner-id" initialProfile={null} />);
    fireEvent.change(screen.getByLabelText("Nome de exibição"), { target: { value: "Nicole" } });
    fireEvent.change(screen.getByLabelText("Nome de usuário"), { target: { value: "nicole" } });
    fireEvent.click(screen.getByRole("button", { name: "Criar perfil" }));
    await waitFor(() => expect(insert).toHaveBeenCalled());
    expect(toastSuccess).toHaveBeenCalledWith("Perfil criado com sucesso.");
    expect(refresh).toHaveBeenCalled();
  });

  it("edita o perfil persistido", async () => {
    single.mockResolvedValue({ data: { ...savedProfile, display_name: "Nicole Silva" }, error: null });
    render(<ProfileForm ownerId="owner-id" initialProfile={savedProfile} />);
    fireEvent.change(screen.getByLabelText("Nome de exibição"), { target: { value: "Nicole Silva" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar perfil" }));
    await waitFor(() => expect(update).toHaveBeenCalled());
    expect(toastSuccess).toHaveBeenCalledWith("Perfil salvo com sucesso.");
  });

  it("mostra o erro do Supabase e não informa sucesso", async () => {
    single.mockResolvedValue({ data: null, error: new Error("RLS bloqueou a operação") });
    render(<ProfileForm ownerId="owner-id" initialProfile={null} />);
    fireEvent.change(screen.getByLabelText("Nome de exibição"), { target: { value: "Nicole" } });
    fireEvent.change(screen.getByLabelText("Nome de usuário"), { target: { value: "nicole" } });
    fireEvent.click(screen.getByRole("button", { name: "Criar perfil" }));
    await waitFor(() => expect(toastError).toHaveBeenCalledWith(expect.stringContaining("RLS bloqueou")));
    expect(toastSuccess).not.toHaveBeenCalled();
  });
});
