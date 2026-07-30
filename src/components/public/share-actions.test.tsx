import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ShareActions } from "./share-actions";

describe("ações da página pública", () => {
  beforeEach(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: vi.fn().mockResolvedValue(undefined) } });
    Object.defineProperty(navigator, "share", { configurable: true, value: vi.fn().mockResolvedValue(undefined) });
  });
  afterEach(cleanup);

  it("oferece exatamente um acesso discreto para o login", () => {
    render(<ShareActions showQr />);
    const entry = screen.getByRole("link", { name: "Entrar" });
    expect(entry).toHaveAttribute("href", "/admin/login");
    expect(screen.getAllByLabelText("Entrar")).toHaveLength(1);
    expect(screen.queryByText(/Área administrativa|Acessar área/i)).not.toBeInTheDocument();
  });

  it("mantém compartilhar, copiar e QR Code funcionais", async () => {
    render(<ShareActions showQr />);
    fireEvent.click(screen.getByRole("button", { name: "Compartilhar página" }));
    expect(navigator.share).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Copiar endereço da página" }));
    await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalled());
    fireEvent.click(screen.getByRole("button", { name: "Exibir QR Code" }));
    expect(screen.getByRole("dialog", { name: "QR Code da página" })).toBeInTheDocument();
  });

  it("respeita a configuração que desativa o QR Code", () => {
    render(<ShareActions showQr={false} />);
    expect(screen.queryByRole("button", { name: "Exibir QR Code" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Entrar" })).toBeInTheDocument();
  });
});
