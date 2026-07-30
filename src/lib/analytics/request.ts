export function requestInfo(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  const device_type = /mobile/i.test(ua) ? "celular" : /tablet|ipad/i.test(ua) ? "tablet" : "computador";
  const browser = /edg/i.test(ua) ? "Edge" : /firefox/i.test(ua) ? "Firefox" : /chrome/i.test(ua) ? "Chrome" : /safari/i.test(ua) ? "Safari" : "Outro";
  const referrer = request.headers.get("referer")?.slice(0, 500) || null;
  return { device_type, browser, referrer };
}
