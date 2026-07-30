"use client";
import { useEffect } from "react";
import { isUuid } from "@/lib/analytics";

const tracked = new Set<string>();
export function ViewTracker({ profileId, enabled }: { profileId: string; enabled: boolean }) {
  useEffect(() => {
    if (!enabled || !isUuid(profileId) || tracked.has(profileId)) return;
    tracked.add(profileId);
    fetch("/api/analytics/view", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ profileId }),
      keepalive: true,
    }).catch(() => tracked.delete(profileId));
  }, [profileId, enabled]);
  return null;
}
