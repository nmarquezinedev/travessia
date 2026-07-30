import { describe, expect, it } from "vitest";
import { editableAppearance, linkFormToWrite, linkRecordToForm, profileFormToWrite } from "./admin-mappers";
import { defaultAppearance } from "./defaults";
import type { LinkItem } from "@/types";

describe("conversão entre banco e formulários", () => {
  it("converte datas do registro de link para datetime-local", () => {
    const item: LinkItem = {
      id: "1", profile_id: "p", title: "Site", description: null, url: "https://example.com",
      is_active: true, is_featured: false, open_new_tab: true, position: 0,
      publish_at: "2026-07-30T12:30:00.000Z", expires_at: null,
    };
    expect(linkRecordToForm(item).publish_at).toMatch(/^2026-07-30T/);
    expect(linkRecordToForm(item).description).toBe("");
  });

  it("gera payload válido para criação e edição de link", () => {
    const payload = linkFormToWrite({ title: " Meu site ", description: "", url: "example.com", is_active: true, is_featured: false, open_new_tab: true, publish_at: "", expires_at: "" });
    expect(payload).toMatchObject({ title: "Meu site", description: null, url: "https://example.com", publish_at: null, expires_at: null });
  });

  it("mescla aparência persistida sem perder defaults", () => {
    expect(editableAppearance({ ...defaultAppearance, button_radius: 32 }).button_radius).toBe(32);
    expect(editableAppearance(null)).toEqual(defaultAppearance);
  });

  it("converte numeric do Postgres e preserva gradiente válido", () => {
    const gradient = "radial-gradient(circle, #112233 0%, #abcdef 100%)";
    const mapped = editableAppearance({ ...defaultAppearance, overlay_opacity: "0.45" as unknown as number, button_height: "80" as unknown as number, background_gradient: gradient });
    expect(mapped).toMatchObject({ overlay_opacity: 0.45, button_height: 80, background_gradient: gradient });
  });

  it("normaliza atualização de perfil", () => {
    expect(profileFormToWrite({ display_name: " Nicole ", username: "NICOLE", bio: " ", contact_email: "", banner_link: "", footer_text: "" }))
      .toMatchObject({ display_name: "Nicole", username: "nicole", bio: null, contact_email: null });
  });
  it("rejeita protocolo perigoso no link do banner", () => {
    expect(() => profileFormToWrite({ display_name: "Nicole", username: "nicole", bio: "", contact_email: "", banner_link: "javascript:window.__xss_test=true", footer_text: "" })).toThrow(/não permitido/);
  });
});
