import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppearanceEditor } from "./appearance-editor";
import { defaultAppearance } from "@/lib/defaults";
import type { Profile } from "@/types";

const { upsert, single, success, error } = vi.hoisted(() => {
  const single = vi.fn();
  return { upsert: vi.fn(() => ({ select: () => ({ single }) })), single, success: vi.fn(), error: vi.fn() };
});

vi.mock("@/lib/supabase/client", () => ({ createClient: () => ({ from: () => ({ upsert }) }) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("sonner", () => ({ toast: { success, error } }));
vi.mock("@/components/public/public-profile", () => ({ PublicProfile: ({ data }: { data: { appearance: typeof defaultAppearance } }) => <div data-testid="preview" data-gradient={data.appearance.background_gradient} data-layout={data.appearance.layout_type} /> }));

const profile: Profile = {
  id: "profile", owner_id: "owner", display_name: "Nicole", username: "nicole",
  analytics_enabled: true, qr_code_enabled: true,
};

describe("editor de aparência", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(cleanup);

  it("atualiza a prévia imediatamente e persiste o gradiente confirmado", async () => {
    const gradient = "linear-gradient(90deg, #123456 0%, #abcdef 100%)";
    single.mockResolvedValue({ data: { ...defaultAppearance, background_gradient: gradient }, error: null });
    render(<AppearanceEditor profile={profile} initialAppearance={defaultAppearance} links={[]} />);
    fireEvent.change(screen.getByLabelText(/Gradiente CSS/), { target: { value: gradient } });
    expect(screen.getByTestId("preview")).toHaveAttribute("data-gradient", gradient);
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));
    await waitFor(() => expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ background_type: "gradient", background_gradient: gradient, profile_id: "profile" }), { onConflict: "profile_id" }));
    expect(success).toHaveBeenCalledWith("Aparência salva.");
  });

  it("bloqueia CSS perigoso antes de chamar o Supabase", async () => {
    render(<AppearanceEditor profile={profile} initialAppearance={defaultAppearance} links={[]} />);
    fireEvent.change(screen.getByLabelText(/Gradiente CSS/), { target: { value: "linear-gradient(#fff, url(javascript:alert(1)))" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));
    await waitFor(() => expect(error).toHaveBeenCalledWith(expect.stringContaining("gradiente")));
    expect(upsert).not.toHaveBeenCalled();
  });

  it("troca o modelo refletido na prévia", () => {
    render(<AppearanceEditor profile={profile} initialAppearance={defaultAppearance} links={[]} />);
    fireEvent.change(screen.getByLabelText("Estrutura dos links"), { target: { value: "grid" } });
    expect(screen.getByTestId("preview")).toHaveAttribute("data-layout", "grid");
  });
});
