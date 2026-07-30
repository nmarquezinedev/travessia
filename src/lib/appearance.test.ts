import { describe, expect, it } from "vitest";
import { defaultAppearance } from "./defaults";
import {
  getLayoutConfig,
  isSafeGradient,
  resolveBackgroundStyle,
  resolveButtonStyle,
  sortLinksForLayout,
  validateAppearanceForSave,
} from "./appearance";
import type { Appearance, LinkItem } from "@/types";

const appearance = (changes: Partial<Appearance> = {}): Appearance => ({ ...defaultAppearance, ...changes });
const link = (changes: Partial<LinkItem> = {}): LinkItem => ({
  id: "link", profile_id: "profile", title: "Link", url: "https://example.com",
  is_featured: false, is_active: true, open_new_tab: true, position: 0, ...changes,
});

describe("resolução segura do fundo", () => {
  it("usa somente backgroundColor para fundo sólido", () => {
    const style = resolveBackgroundStyle(appearance({ background_type: "solid", background_color: "#123456", background_gradient: "linear-gradient(90deg,#000000,#ffffff)", background_image_url: "https://example.com/a.jpg" }));
    expect(style).toEqual({ backgroundColor: "#123456" });
  });

  it("usa gradiente validado e mantém a cor apenas como fallback", () => {
    const gradient = "linear-gradient(90deg, #112233 0%, #abcdef 100%)";
    const style = resolveBackgroundStyle(appearance({ background_type: "gradient", background_color: "#123456", background_gradient: gradient, background_image_url: "https://example.com/a.jpg" }));
    expect(style).toMatchObject({ backgroundColor: "#123456", backgroundImage: gradient });
    expect(String(style.backgroundImage)).not.toContain("url(");
  });

  it("usa apenas a imagem e suas propriedades quando image é selecionado", () => {
    const style = resolveBackgroundStyle(appearance({ background_type: "image", background_color: "#123456", background_gradient: "linear-gradient(90deg,#000000,#ffffff)", background_image_url: "https://example.com/a.jpg", background_position: "top", background_size: "contain", background_repeat: "repeat-x", background_fixed: false }));
    expect(style).toMatchObject({ backgroundColor: "#123456", backgroundImage: "url(\"https://example.com/a.jpg\")", backgroundPosition: "top", backgroundSize: "contain", backgroundRepeat: "repeat-x", backgroundAttachment: "scroll" });
    expect(String(style.backgroundImage)).not.toContain("gradient");
  });

  it("faz fallback seguro para gradiente, imagem e CSS perigosos", () => {
    expect(isSafeGradient("linear-gradient(red, url(javascript:alert(1)))")).toBe(false);
    expect(resolveBackgroundStyle(appearance({ background_type: "gradient", background_gradient: "url(javascript:alert(1))" })).backgroundImage).toBe(defaultAppearance.background_gradient);
    expect(resolveBackgroundStyle(appearance({ background_type: "image", background_image_url: "javascript:alert(1)" }))).toEqual({ backgroundColor: defaultAppearance.background_color });
    expect(() => validateAppearanceForSave(appearance({ background_type: "gradient", background_gradient: "red" }))).toThrow(/gradiente/i);
  });
});

describe("botões e modelos", () => {
  it("prioriza estilo individual, depois geral, depois fallback", () => {
    const general = appearance({ button_color: "#111111", button_gradient: "linear-gradient(90deg, #222222, #333333)", button_text_color: "#444444" });
    const individual = resolveButtonStyle(link({ button_color: "#abcdef", text_color: "#fedcba" }), general);
    expect(individual).toMatchObject({ backgroundColor: "#abcdef", backgroundImage: "none", color: "#fedcba" });
    const inherited = resolveButtonStyle(link(), general);
    expect(inherited).toMatchObject({ backgroundColor: "transparent", backgroundImage: general.button_gradient, color: "#444444" });
  });

  it.each(["classic", "cards", "grid", "featured", "minimal"] as const)("produz configuração distinta para %s", (layout) => {
    expect(getLayoutConfig(layout).variant).toBe(layout);
  });

  it("coloca link destacado primeiro somente no modelo featured", () => {
    const links = [link({ id: "a", position: 0 }), link({ id: "b", position: 1, is_featured: true })];
    expect(sortLinksForLayout(links, "classic")[0].id).toBe("a");
    expect(sortLinksForLayout(links, "featured")[0].id).toBe("b");
  });

  it("limita valores numéricos vindos de registros legados", () => {
    const style = resolveButtonStyle(link({ border_width: 99, border_radius: -1 }), appearance({ button_height: 999, button_opacity: -2 }));
    expect(style).toMatchObject({ borderWidth: 10, borderRadius: 0, minHeight: 160, opacity: 0 });
  });
});
