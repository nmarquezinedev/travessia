import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ImagesManager, imageDefinitions, imageUrl } from "./images-manager";
import { defaultAppearance } from "@/lib/defaults";
import type { Profile } from "@/types";

vi.mock("next/image", () => ({ default: (props: { alt: string }) => <span role="img" aria-label={props.alt} /> }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const profile: Profile = { id: "p", owner_id: "o", display_name: "N", username: "nicole", avatar_url: "https://example.com/a.jpg", banner_url: "https://example.com/b.jpg", share_image_url: "https://example.com/s.jpg", analytics_enabled: true, qr_code_enabled: true };

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("gerenciador de imagens", () => {
  it("mapeia os quatro tipos para seus campos persistidos", () => {
    const appearance = { ...defaultAppearance, background_image_url: "https://example.com/bg.jpg" };
    expect(imageUrl("avatar", profile, appearance)).toBe(profile.avatar_url);
    expect(imageUrl("banner", profile, appearance)).toBe(profile.banner_url);
    expect(imageUrl("background", profile, appearance)).toBe(appearance.background_image_url);
    expect(imageUrl("share", profile, appearance)).toBe(profile.share_image_url);
    expect(imageDefinitions).toHaveLength(4);
  });
  it("remove a referência somente após confirmação da API", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    render(<ImagesManager profile={profile} appearance={defaultAppearance} />);
    fireEvent.click(screen.getAllByRole("button", { name: /Remover/ })[0]);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/api/upload", expect.objectContaining({ method: "DELETE", body: JSON.stringify({ kind: "avatar" }) })));
    await waitFor(() => expect(screen.queryByRole("img", { name: "Avatar atual" })).not.toBeInTheDocument());
  });
});
