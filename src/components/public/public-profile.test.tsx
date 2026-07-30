import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PublicProfile } from "./public-profile";
import { defaultAppearance } from "@/lib/defaults";
import type { LayoutType, PublicPageData } from "@/types";

vi.mock("next/image", () => ({ default: () => <span data-testid="optimized-image" /> }));
vi.mock("./view-tracker", () => ({ ViewTracker: () => null }));
vi.mock("./share-actions", () => ({ ShareActions: () => null }));

const baseData: PublicPageData = {
  profile: { id: "p", display_name: "Nicole", username: "nicole", analytics_enabled: false, qr_code_enabled: false },
  appearance: defaultAppearance,
  links: [
    { id: "normal", profile_id: "p", title: "Normal", description: "Descrição longa", url: "https://example.com/normal", is_active: true, is_featured: false, open_new_tab: true, position: 0 },
    { id: "featured", profile_id: "p", title: "Destaque", url: "https://example.com/featured", is_active: true, is_featured: true, open_new_tab: true, position: 1 },
    { id: "third", profile_id: "p", title: "Terceiro", url: "https://example.com/third", is_active: true, is_featured: false, open_new_tab: true, position: 2 },
  ],
};

afterEach(cleanup);

describe("modelos da página pública", () => {
  it.each(["classic", "cards", "grid", "featured", "minimal"] as LayoutType[])("aplica estrutura e variante reais para %s", (layout) => {
    const { container } = render(<PublicProfile preview data={{ ...baseData, appearance: { ...defaultAppearance, layout_type: layout } }} />);
    expect(container.querySelector(`[data-layout="${layout}"]`)).toBeInTheDocument();
    expect(container.querySelector(`[data-variant="${layout}"]`)).toBeInTheDocument();
  });

  it("move o link destacado para o primeiro cartão no modelo featured", () => {
    const { container } = render(<PublicProfile preview data={{ ...baseData, appearance: { ...defaultAppearance, layout_type: "featured" } }} />);
    const first = container.querySelector('[data-layout="featured"] a');
    expect(first).toHaveAttribute("href", "https://example.com/featured");
    expect(first).toHaveAttribute("data-primary", "true");
  });

  it("publica somente os links cadastrados na lista compacta", () => {
    const { container } = render(<PublicProfile data={baseData} />);
    expect(container.querySelector('[data-layout="compact-list"]')).toBeInTheDocument();
    expect(screen.queryByText(/Acessar área administrativa/i)).not.toBeInTheDocument();
  });

  it("renderiza conteúdo persistido como texto, sem executar markup", () => {
    const marker = '<img src=x onerror="window.__xss_test=true">';
    const { container } = render(<PublicProfile preview data={{
      ...baseData,
      profile: { ...baseData.profile, display_name: '<script>window.__xss_test=true</script>' },
      links: [{ ...baseData.links[0], title: marker, description: '"><svg onload="window.__xss_test=true">' }],
    }} />);
    expect(screen.getByText(marker)).toBeInTheDocument();
    expect(container.querySelector("script")).not.toBeInTheDocument();
    expect(container.querySelector("svg[onload], img[onerror]")).not.toBeInTheDocument();
    expect((window as typeof window & { __xss_test?: boolean }).__xss_test).toBeUndefined();
  });
  it("não torna navegável um link de banner persistido com protocolo perigoso", () => {
    const { container } = render(<PublicProfile preview data={{
      ...baseData,
      profile: { ...baseData.profile, banner_url: "https://example.com/banner.png", banner_link: "javascript:window.__xss_test=true" },
      appearance: { ...defaultAppearance, banner_enabled: true },
    }} />);
    expect(container.querySelector('a[href^="javascript:"]')).not.toBeInTheDocument();
  });
});
