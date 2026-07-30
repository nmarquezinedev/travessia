"use client";

import { ArrowUpRight, ExternalLink, Mail, MessageCircle, Sparkles } from "lucide-react";
import Image from "next/image";
import type { Appearance, LinkItem } from "@/types";
import { isSafeUrl } from "@/lib/utils";

const iconMap: Record<string, React.ComponentType<{ size?: number }>> = { WhatsApp: MessageCircle, Contato: Mail };

export function LinkCard({ link, appearance }: { link: LinkItem; appearance: Appearance }) {
  if (!isSafeUrl(link.url)) return null;
  const Icon = iconMap[link.title] ?? (link.is_featured ? Sparkles : ExternalLink);
  const style: React.CSSProperties = {
    background: link.button_color ?? appearance.button_gradient ?? appearance.button_color,
    color: link.text_color ?? appearance.button_text_color,
    borderColor: link.border_color ?? appearance.button_border_color,
    borderWidth: link.border_width ?? appearance.button_border_width,
    borderRadius: link.border_radius ?? appearance.button_radius,
    minHeight: appearance.button_height,
    boxShadow: appearance.button_shadow,
    opacity: appearance.button_opacity,
  };
  const click = () => navigator.sendBeacon?.("/api/analytics/click", JSON.stringify({ linkId: link.id }));
  return <a href={link.url} target={link.open_new_tab ? "_blank" : undefined} rel="noopener noreferrer" onClick={click}
    style={style} className="group flex w-full items-center gap-3 border px-4 py-3 transition duration-200 hover:-translate-y-1 hover:shadow-xl">
    {link.image_url ? <Image src={link.image_url} alt="" width={48} height={48} className="size-12 rounded-xl object-cover" /> : <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-black/5"><Icon size={19} /></span>}
    <span className="min-w-0 flex-1">
      <span className="block font-semibold">{link.title}</span>
      {link.description && <span className="block truncate text-sm opacity-65">{link.description}</span>}
    </span>
    <ArrowUpRight size={17} className="opacity-45 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
  </a>;
}
