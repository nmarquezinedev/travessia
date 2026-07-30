import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sanitizeFileName } from "@/lib/utils";
import { defaultAppearance } from "@/lib/defaults";
import { hasValidImageSignature } from "@/lib/uploads";

const kinds = ["avatar", "banner", "background", "share"] as const;
type ImageKind = typeof kinds[number];
const allowed = new Map([["image/jpeg", ["jpg", "jpeg"]], ["image/png", ["png"]], ["image/webp", ["webp"]]]);
const maxSize = 5 * 1024 * 1024;

async function context() {
  const supabase = await createClient();
  if (!supabase) throw new Error("Serviço não configurado.");
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Sessão expirada.");
  const { data: profile, error } = await supabase.from("profiles").select("id").eq("owner_id", user.id).maybeSingle();
  if (error || !profile) throw error ?? new Error("Crie o perfil antes de gerenciar imagens.");
  return { supabase, user, profile };
}

function validKind(value: unknown): value is ImageKind {
  return kinds.includes(value as ImageKind);
}

async function persistImage(supabase: Awaited<ReturnType<typeof createClient>>, profileId: string, kind: ImageKind, url: string | null) {
  if (!supabase) throw new Error("Serviço não configurado.");
  if (kind === "background") {
    const { data: existing, error: readError } = await supabase.from("appearance_settings").select("id,background_type").eq("profile_id", profileId).maybeSingle();
    if (readError) throw readError;
    if (existing) {
      const payload = url === null && existing.background_type === "image"
        ? { background_image_url: null, background_type: "solid" }
        : { background_image_url: url, ...(url ? { background_type: "image" } : {}) };
      const { data, error } = await supabase.from("appearance_settings").update(payload).eq("profile_id", profileId).select("id").single();
      if (error || !data) throw error ?? new Error("O banco não confirmou a atualização.");
    } else if (url) {
      const { data, error } = await supabase.from("appearance_settings").insert({ ...defaultAppearance, profile_id: profileId, background_image_url: url, background_type: "image" }).select("id").single();
      if (error || !data) throw error ?? new Error("O banco não confirmou a criação da aparência.");
    }
    return;
  }
  const column = kind === "avatar" ? "avatar_url" : kind === "banner" ? "banner_url" : "share_image_url";
  const { data, error } = await supabase.from("profiles").update({ [column]: url }).eq("id", profileId).select("id").single();
  if (error || !data) throw error ?? new Error("O banco não confirmou a atualização.");
}

export async function POST(request: Request) {
  let uploadedPath: string | null = null;
  try {
    const { supabase, user, profile } = await context();
    const form = await request.formData();
    const file = form.get("file");
    const kind = form.get("kind");
    if (!validKind(kind)) return NextResponse.json({ erro: "Tipo de imagem inválido." }, { status: 400 });
    if (!(file instanceof File) || file.size > maxSize || !allowed.has(file.type)) return NextResponse.json({ erro: "Arquivo inválido." }, { status: 400 });
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!allowed.get(file.type)?.includes(extension)) return NextResponse.json({ erro: "Extensão incompatível." }, { status: 400 });
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!hasValidImageSignature(file.type, bytes)) return NextResponse.json({ erro: "O conteúdo do arquivo não corresponde a uma imagem válida." }, { status: 400 });
    uploadedPath = `${user.id}/${crypto.randomUUID()}-${sanitizeFileName(file.name)}`;
    const { error } = await supabase.storage.from("profile-images").upload(uploadedPath, file, { contentType: file.type, upsert: false, cacheControl: "3600" });
    if (error) throw error;
    const { data } = supabase.storage.from("profile-images").getPublicUrl(uploadedPath);
    try {
      await persistImage(supabase, profile.id, kind, data.publicUrl);
    } catch (error) {
      await supabase.storage.from("profile-images").remove([uploadedPath]);
      throw error;
    }
    return NextResponse.json({ url: data.publicUrl });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível enviar a imagem.";
    return NextResponse.json({ erro: message }, { status: /Sessão/.test(message) ? 401 : 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { supabase, profile } = await context();
    const { kind } = await request.json();
    if (!validKind(kind)) return NextResponse.json({ erro: "Tipo de imagem inválido." }, { status: 400 });
    await persistImage(supabase, profile.id, kind, null);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível remover a imagem.";
    return NextResponse.json({ erro: message }, { status: /Sessão/.test(message) ? 401 : 500 });
  }
}
