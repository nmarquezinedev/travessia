"use client";

import React from "react";
import Image from "next/image";
import { ImageUp, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Appearance, Profile } from "@/types";

export type ImageKind = "avatar" | "banner" | "background" | "share";
type ImageDefinition = { kind: ImageKind; title: string; description: string; usage: string; recommendation: string };
export const imageDefinitions: ImageDefinition[] = [
  { kind: "avatar", title: "Avatar", description: "Foto ou logotipo principal do perfil.", usage: "Ao lado do nome e da biografia, na página pública e na prévia.", recommendation: "Imagem quadrada, mínimo recomendado 400 × 400." },
  { kind: "banner", title: "Banner", description: "Imagem horizontal de destaque.", usage: "No topo da página, quando o banner estiver ativado em Aparência.", recommendation: "Recomendado 1600 × 600." },
  { kind: "background", title: "Imagem de fundo", description: "Imagem que cobre o fundo completo da página.", usage: "Somente quando o tipo de fundo selecionado for Imagem.", recommendation: "Resolução mínima recomendada 1920 × 1080." },
  { kind: "share", title: "Imagem de compartilhamento", description: "Prévia Open Graph para redes e mensageiros.", usage: "WhatsApp, Facebook, LinkedIn e Twitter Cards; não aparece no corpo da página.", recommendation: "Recomendado 1200 × 630." },
];

export function imageUrl(kind: ImageKind, profile: Profile | null, appearance: Appearance | null) {
  if (kind === "avatar") return profile?.avatar_url ?? null;
  if (kind === "banner") return profile?.banner_url ?? null;
  if (kind === "background") return appearance?.background_image_url ?? null;
  return profile?.share_image_url ?? null;
}

export function ImagesManager({ profile, appearance }: { profile: Profile | null; appearance: Appearance | null }) {
  const initial = Object.fromEntries(imageDefinitions.map(({ kind }) => [kind, imageUrl(kind, profile, appearance)])) as Record<ImageKind, string | null>;
  const [images, setImages] = useState(initial);
  const [busy, setBusy] = useState<ImageKind | null>(null);
  const inputs = useRef<Partial<Record<ImageKind, HTMLInputElement | null>>>({});
  const router = useRouter();

  async function upload(kind: ImageKind, file: File | null) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Use JPG, PNG ou WEBP com até 5 MB.");
      if (inputs.current[kind]) inputs.current[kind]!.value = "";
      return;
    }
    setBusy(kind);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("kind", kind);
      const response = await fetch("/api/upload", { method: "POST", body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.erro ?? "Falha no upload.");
      setImages((current) => ({ ...current, [kind]: result.url }));
      toast.success(`${imageDefinitions.find((item) => item.kind === kind)?.title} atualizada.`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível enviar a imagem.");
    } finally {
      setBusy(null);
      if (inputs.current[kind]) inputs.current[kind]!.value = "";
    }
  }

  async function remove(kind: ImageKind) {
    const label = imageDefinitions.find((item) => item.kind === kind)?.title ?? "imagem";
    if (!confirm(`Remover ${label.toLocaleLowerCase("pt-BR")}?`)) return;
    setBusy(kind);
    try {
      const response = await fetch("/api/upload", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.erro ?? "Falha ao remover.");
      setImages((current) => ({ ...current, [kind]: null }));
      toast.success(`${label} removida.`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível remover a imagem.");
    } finally {
      setBusy(null);
    }
  }

  return <div className="grid gap-5 lg:grid-cols-2">{imageDefinitions.map((item) => {
    const current = images[item.kind];
    const loading = busy === item.kind;
    return <article key={item.kind} className="overflow-hidden rounded-2xl border bg-white">
      <div className="relative aspect-[16/8] bg-neutral-100">
        {current ? <Image src={current} alt={`${item.title} atual`} fill sizes="(max-width: 1024px) 100vw, 50vw" className={item.kind === "avatar" ? "object-contain p-6" : "object-cover"} /> :
          <div className="grid size-full place-items-center text-center text-neutral-400"><span><ImageUp className="mx-auto" /><span className="mt-2 block text-sm">Nenhuma imagem enviada</span></span></div>}
      </div>
      <div className="p-5">
        <h2 className="font-semibold">{item.title}</h2>
        <p className="mt-1 text-sm text-neutral-600">{item.description}</p>
        <p className="mt-3 text-xs text-neutral-500"><strong>Onde aparece:</strong> {item.usage}</p>
        <p className="mt-1 text-xs text-neutral-500">{item.recommendation} JPG, PNG ou WEBP · máximo 5 MB.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <label className={`secondary-button text-sm ${loading ? "pointer-events-none opacity-60" : "cursor-pointer"}`}><Upload size={16}/>{loading ? "Processando…" : current ? "Substituir" : "Selecionar imagem"}
            <input ref={(node) => { inputs.current[item.kind] = node; }} disabled={busy !== null} className="sr-only" type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(event) => void upload(item.kind, event.target.files?.[0] ?? null)} />
          </label>
          {current && <button disabled={busy !== null} type="button" className="secondary-button text-sm text-red-700 disabled:opacity-50" onClick={() => void remove(item.kind)}><Trash2 size={16}/>Remover</button>}
        </div>
      </div>
    </article>;
  })}</div>;
}
