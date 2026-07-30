"use client";

import React from "react";
import { ArrowUpRight, ExternalLink, Instagram, Linkedin, Mail, MessageCircle, Music2, Phone, Sparkles, Youtube } from "lucide-react";
import Image from "next/image";
import type { Appearance, LinkItem } from "@/types";
import { isSafeUrl } from "@/lib/utils";
import { getHoverClass, resolveButtonStyle } from "@/lib/appearance";
import { trackLinkClick } from "@/lib/analytics/client";

const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  whatsapp: MessageCircle, instagram: Instagram, youtube: Youtube, tiktok: Music2,
  linkedin: Linkedin, email: Mail, "e-mail": Mail, contato: Mail, telefone: Phone,
};

type Variant = "classic" | "cards" | "grid" | "featured" | "minimal";

export function LinkCard({ link, appearance, variant = "classic", primary = false, analyticsEnabled = false, compact = false }: { link: LinkItem; appearance: Appearance; variant?: Variant; primary?: boolean; analyticsEnabled?: boolean; compact?: boolean }) {
  if (!isSafeUrl(link.url)) return null;
  const normalizedTitle = link.title.toLocaleLowerCase("pt-BR");
  const Icon = Object.entries(iconMap).find(([name]) => normalizedTitle.includes(name))?.[1]
    ?? (link.url.startsWith("mailto:") ? Mail : link.url.startsWith("tel:") ? Phone : link.is_featured ? Sparkles : ExternalLink);
  const style = resolveButtonStyle(link, appearance);
  if (variant === "minimal") Object.assign(style, { backgroundColor: "transparent", backgroundImage: "none", boxShadow: "none", borderRadius: 0 });
  if (primary) style.minHeight = Math.max(Number(style.minHeight) || 0, 112);
  const layoutClass = variant === "cards"
    ? "items-stretch p-3 text-left"
    : variant === "grid"
      ? "min-w-0 flex-col justify-center text-center"
      : variant === "minimal"
        ? "border-x-0 border-t-0 bg-transparent px-1 shadow-none"
        : primary
          ? "px-6 py-6 text-left sm:min-h-28"
          : "";
  const click = () => { trackLinkClick(link.id, analyticsEnabled); };
  if (compact) Object.assign(style, { minHeight: 48 });
  return <a href={link.url} target={link.open_new_tab ? "_blank" : undefined} rel="noopener noreferrer" onClick={click}
    style={style} data-variant={variant} data-primary={primary || undefined} className={`group flex w-full items-center border transition duration-200 ${compact ? "gap-2 px-3 py-2 text-sm" : `gap-3 px-4 py-3 ${layoutClass}`} ${getHoverClass(appearance.button_hover_effect)}`}>
    {link.image_url ? <Image src={link.image_url} alt="" width={compact ? 36 : primary || variant === "cards" ? 96 : 48} height={compact ? 36 : primary || variant === "cards" ? 96 : 48} className={`${compact ? "size-9" : primary ? "size-20" : variant === "cards" ? "h-20 w-24" : "size-12"} shrink-0 rounded-xl object-cover`} /> : variant !== "minimal" && <span className={`${compact ? "size-8" : "size-10"} grid shrink-0 place-items-center rounded-xl bg-black/5`}><Icon size={compact ? 16 : 19} /></span>}
    <span className="min-w-0 flex-1">
      <span className="block font-semibold">{link.title}</span>
      {link.description && <span className={`${variant === "cards" || primary ? "line-clamp-2" : "truncate"} block text-sm opacity-65`}>{link.description}</span>}
    </span>
    <ArrowUpRight size={17} className="opacity-45 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
  </a>;
}
