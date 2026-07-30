import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { AnalyticsRequestError, readAnalyticsBody, requestInfo } from "@/lib/analytics/request";
import { isUuid } from "@/lib/analytics";

export async function POST(request: Request) {
  try {
    const db = await createClient();
    if (!db) return NextResponse.json({ erro: "Serviço indisponível." }, { status: 503 });
    const body = await readAnalyticsBody(request);
    if (!isUuid(body?.profileId)) return NextResponse.json({ erro: "Dados inválidos." }, { status: 400 });
    const { error } = await db.from("page_views").insert({ profile_id: body.profileId, ...requestInfo(request) });
    if (error) return NextResponse.json({ erro: "Não foi possível registrar a visualização." }, { status: 403 });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error instanceof AnalyticsRequestError) return NextResponse.json({ erro: error.message }, { status: error.status });
    return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 });
  }
}
