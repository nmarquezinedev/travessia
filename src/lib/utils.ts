import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { LinkItem } from "@/types";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const allowedProtocols = new Set(["https:", "http:", "mailto:", "tel:"]);

export function normalizeUrl(input: string): string {
  const value = input.trim();
  if (!value) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return value;
  if (/^(mailto:|tel:|https?:)/i.test(value)) return value;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return `mailto:${value}`;
  if (/^\+?[\d\s().-]{8,}$/.test(value)) return `tel:${value.replace(/[^\d+]/g, "")}`;
  return `https://${value}`;
}

export function isSafeUrl(input: string): boolean {
  try {
    const decoded = decodeURIComponent(input);
    const normalized = normalizeUrl(input);
    if (/[\u0000-\u001f\u007f'"]/.test(decoded) || input.trim().startsWith("//")) return false;
    const url = new URL(normalized);
    if (!allowedProtocols.has(url.protocol) || url.username || url.password) return false;
    if ((url.protocol === "http:" || url.protocol === "https:") && !url.hostname) return false;
    return true;
  } catch {
    return false;
  }
}

export function isLinkPublic(link: Pick<LinkItem, "is_active" | "publish_at" | "expires_at">, now = new Date()): boolean {
  if (!link.is_active) return false;
  if (link.publish_at && new Date(link.publish_at) > now) return false;
  if (link.expires_at && new Date(link.expires_at) <= now) return false;
  return true;
}

export const calculateCtr = (clicks: number, views: number) =>
  views > 0 ? Number(((clicks / views) * 100).toFixed(2)) : 0;

export const sanitizeFileName = (name: string) =>
  name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9.-]+/g, "-").replace(/-+/g, "-").replace(/^\.+/, "").slice(0, 120);
