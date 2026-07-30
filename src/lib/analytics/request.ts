export function requestInfo(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  const device_type = /mobile/i.test(ua) ? "celular" : /tablet|ipad/i.test(ua) ? "tablet" : "computador";
  const browser = /edg/i.test(ua) ? "Edge" : /firefox/i.test(ua) ? "Firefox" : /chrome/i.test(ua) ? "Chrome" : /safari/i.test(ua) ? "Safari" : "Outro";
  const referrer = request.headers.get("referer")?.slice(0, 500) || null;
  return { device_type, browser, referrer };
}

export async function readAnalyticsBody(request: Request) {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json" && contentType !== "text/plain") throw new AnalyticsRequestError("Tipo de conteúdo inválido.", 415);
  const declaredSize = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(declaredSize) && declaredSize > 1024) throw new AnalyticsRequestError("Corpo muito grande.", 413);
  const text = await request.text();
  if (!text || text.length > 1024) throw new AnalyticsRequestError(text ? "Corpo muito grande." : "Corpo vazio.", text ? 413 : 400);
  try {
    const value: unknown = JSON.parse(text);
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    return value as Record<string, unknown>;
  } catch {
    throw new AnalyticsRequestError("JSON inválido.", 400);
  }
}

export class AnalyticsRequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}
