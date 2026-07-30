import { isUuid } from "@/lib/analytics";

export function trackLinkClick(linkId: string, enabled: boolean) {
  if (!enabled || !isUuid(linkId)) return false;
  const body = JSON.stringify({ linkId });
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const sent = navigator.sendBeacon("/api/analytics/click", new Blob([body], { type: "application/json" }));
      if (sent) return true;
    }
    void fetch("/api/analytics/click", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => undefined);
    return true;
  } catch {
    return false;
  }
}
