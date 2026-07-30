import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sanitizeFileName } from "@/lib/utils";

const allowed = new Map([["image/jpeg",["jpg","jpeg"]],["image/png",["png"]],["image/webp",["webp"]]]);
const maxSize = 5 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    if (!supabase) return NextResponse.json({ erro: "Serviço não configurado." }, { status: 503 });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ erro: "Sessão expirada." }, { status: 401 });
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size > maxSize || !allowed.has(file.type)) return NextResponse.json({ erro: "Arquivo inválido." }, { status: 400 });
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!allowed.get(file.type)?.includes(extension)) return NextResponse.json({ erro: "Extensão incompatível." }, { status: 400 });
    const name = `${user.id}/${crypto.randomUUID()}-${sanitizeFileName(file.name)}`;
    const { error } = await supabase.storage.from("profile-images").upload(name, file, { contentType: file.type, upsert: false, cacheControl: "3600" });
    if (error) throw error;
    const { data } = supabase.storage.from("profile-images").getPublicUrl(name);
    return NextResponse.json({ url: data.publicUrl, path: name });
  } catch {
    return NextResponse.json({ erro: "Não foi possível enviar a imagem." }, { status: 500 });
  }
}
