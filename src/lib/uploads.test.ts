import { describe, expect, it } from "vitest";
import { hasValidImageSignature } from "./uploads";

describe("assinaturas de upload", () => {
  it("aceita assinaturas mínimas de JPG, PNG e WEBP", () => {
    expect(hasValidImageSignature("image/jpeg", new Uint8Array([0xff, 0xd8, 0xff]))).toBe(true);
    expect(hasValidImageSignature("image/png", new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(true);
    expect(hasValidImageSignature("image/webp", new TextEncoder().encode("RIFF0000WEBP"))).toBe(true);
  });

  it("rejeita HTML renomeado, arquivo vazio, SVG e MIME incompatível", () => {
    const html = new TextEncoder().encode("<html>teste</html>");
    expect(hasValidImageSignature("image/png", html)).toBe(false);
    expect(hasValidImageSignature("image/jpeg", new Uint8Array())).toBe(false);
    expect(hasValidImageSignature("image/svg+xml", new TextEncoder().encode("<svg/>"))).toBe(false);
    expect(hasValidImageSignature("image/webp", html)).toBe(false);
  });
});
