import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Sidebar } from "./sidebar";

vi.mock("next/navigation", () => ({ usePathname: () => "/admin", useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/lib/supabase/client", () => ({ createClient: () => ({ auth: { signOut: vi.fn() } }) }));
vi.mock("@/components/ui/logo", () => ({ Logo: () => <span>Logo</span> }));

describe("navegação administrativa", () => {
  it("não oferece uma seção separada de redes sociais", () => {
    render(<Sidebar />);
    expect(screen.queryByText("Redes sociais")).not.toBeInTheDocument();
  });
});
