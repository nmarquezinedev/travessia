import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { AnalyticsRequestError, readAnalyticsBody, requestInfo } from "@/lib/analytics/request";
import { isUuid } from "@/lib/analytics";

export async function POST(request: Request) {
  try {
    const db = await createClient();
    if (!db) return NextResponse.json({ erro: "Serviço indisponível." }, { status: 503 });
    const body = await readAnalyticsBody(request);
    if (!isUuid(body?.linkId)) return NextResponse.json({ erro: "Dados inválidos." }, { status: 400 });
    const { data: link, error: linkError } = await db.from("links").select("profile_id").eq("id", body.linkId).maybeSingle();
    if (linkError) return NextResponse.json({ erro: "Não foi possível validar o link." }, { status: 403 });
    if (!link) return NextResponse.json({ erro: "Link inválido ou indisponível." }, { status: 404 });
    const { error } = await db.from("link_clicks").insert({ profile_id: link.profile_id, link_id: body.linkId, ...requestInfo(request) });
    if (error) return NextResponse.json({ erro: "Não foi possível registrar o clique." }, { status: 403 });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error instanceof AnalyticsRequestError) return NextResponse.json({ erro: error.message }, { status: error.status });
    return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 });
  }
}
