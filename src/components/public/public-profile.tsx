import React from "react";
import Image from "next/image";
import { LinkCard } from "./link-card";
import { ShareActions } from "./share-actions";
import { ViewTracker } from "./view-tracker";
import type { PublicPageData } from "@/types";
import { getLayoutConfig, resolveBackgroundStyle, resolveFontFamily, resolveOverlayStyle, sortLinksForLayout } from "@/lib/appearance";
import { isSafeUrl, normalizeUrl } from "@/lib/utils";

export function PublicProfile({ data, preview = false }: { data: PublicPageData; preview?: boolean }) {
  const { profile, appearance: a, links } = data;
  const layout = getLayoutConfig(a.layout_type);
  const visibleLinks = sortLinksForLayout(links, a.layout_type);
  return <main className={`${preview ? "min-h-full" : "min-h-dvh"} relative overflow-hidden`} style={{ ...resolveBackgroundStyle(a), color: a.text_color, fontFamily: resolveFontFamily(a.font_family) }}>
    {!preview && <ViewTracker profileId={profile.id} enabled={profile.analytics_enabled} />}
    <div className="pointer-events-none absolute inset-0" style={resolveOverlayStyle(a)} />
    <div className="relative mx-auto flex min-h-[inherit] w-full max-w-[680px] flex-col px-4 pb-8 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8 sm:pb-12 sm:pt-8" style={{ textAlign: a.text_alignment }}>
      {!preview && <ShareActions showQr={profile.qr_code_enabled} />}
      {a.banner_enabled && profile.banner_url && <a href={profile.banner_link && isSafeUrl(profile.banner_link) ? normalizeUrl(profile.banner_link) : undefined} className={`${preview ? "" : "mt-4"} block overflow-hidden`} style={{ height: a.banner_height, borderRadius: a.banner_radius, marginBottom: -(a.avatar_size / 2) }}>
        <Image src={profile.banner_url} alt="Banner de Nicole" width={900} height={360} className="size-full" style={{ objectFit: a.banner_object_fit, objectPosition: a.banner_position }} priority />
      </a>}
      <header className={`${a.banner_enabled && profile.banner_url ? "" : preview ? "pt-8" : "pt-4"} mb-7`}>
        {profile.avatar_url ? <Image src={profile.avatar_url} alt={`Foto de ${profile.display_name}`} width={240} height={240} priority className="relative mx-auto object-cover shadow-lg" style={{ width: a.avatar_size, height: a.avatar_size, borderRadius: avatarRadius(a.avatar_shape), border: `${a.avatar_border_width}px solid ${a.avatar_border_color}` }} /> :
        <div aria-hidden="true" className="relative mx-auto grid bg-white/80 font-[var(--font-playfair)] text-4xl shadow-lg" style={{ width: a.avatar_size, height: a.avatar_size, placeItems: "center", borderRadius: avatarRadius(a.avatar_shape), border: `${a.avatar_border_width}px solid ${a.avatar_border_color}` }}>N</div>}
        <h1 className="mt-5" style={{ color: a.title_color, fontSize: a.title_size, fontWeight: a.title_weight }}>{profile.display_name}</h1>
        {profile.username && <p className="mt-1 text-sm opacity-55">@{profile.username}</p>}
        {profile.bio && <p className="mx-auto mt-3 max-w-md leading-relaxed" style={{ color: a.bio_color }}>{profile.bio}</p>}
      </header>
      <section aria-label="Links" data-layout={preview ? a.layout_type : "compact-list"} className={`${preview ? layout.section : "grid"} w-full`} style={{ gap: preview ? a.button_spacing : Math.min(a.button_spacing, 8) }}>
        {visibleLinks.map((link, index) => <LinkCard key={link.id} link={link} appearance={a} variant={preview ? layout.variant : "classic"} primary={preview && a.layout_type === "featured" && index === 0} compact={!preview} analyticsEnabled={!preview && profile.analytics_enabled} />)}
      </section>
      {profile.footer_text && <footer className="mt-auto pt-10 text-center text-xs opacity-50">{profile.footer_text}</footer>}
    </div>
  </main>;
}
function avatarRadius(shape: PublicPageData["appearance"]["avatar_shape"]) { return shape === "circle" ? "50%" : shape === "rounded" ? 22 : 0; }
