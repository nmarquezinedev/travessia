import Image from "next/image";
import { Facebook, Instagram, Linkedin, MessageCircle, Music2, Youtube } from "lucide-react";
import { LinkCard } from "./link-card";
import { ShareActions } from "./share-actions";
import { ViewTracker } from "./view-tracker";
import type { PublicPageData } from "@/types";

const socialIcons: Record<string, React.ComponentType<{ size?: number }>> = {
  Instagram, YouTube: Youtube, TikTok: Music2, LinkedIn: Linkedin, WhatsApp: MessageCircle, Facebook,
};

export function PublicProfile({ data, preview = false }: { data: PublicPageData; preview?: boolean }) {
  const { profile, appearance: a, links, socialLinks } = data;
  const bg = a.background_type === "image" && a.background_image_url ? `url(${a.background_image_url})` : a.background_type === "gradient" ? a.background_gradient : a.background_color;
  const layout = a.layout_type === "grid" ? "grid grid-cols-2" : "flex flex-col";
  return <main className={`${preview ? "min-h-full" : "min-h-dvh"} relative overflow-hidden`} style={{ background: bg ?? a.background_color, backgroundPosition: a.background_position, backgroundSize: a.background_size, backgroundRepeat: a.background_repeat, backgroundAttachment: a.background_fixed ? "fixed" : "scroll", color: a.text_color }}>
    {!preview && <ViewTracker profileId={profile.id} enabled={profile.analytics_enabled} />}
    <div className="absolute inset-0 pointer-events-none" style={{ background: a.overlay_color, opacity: a.overlay_opacity }} />
    {!preview && <ShareActions showQr={profile.qr_code_enabled} />}
    <div className="relative mx-auto flex min-h-[inherit] w-full max-w-[680px] flex-col px-5 py-8 sm:px-8 sm:py-12" style={{ textAlign: a.text_alignment }}>
      {a.banner_enabled && profile.banner_url && <a href={profile.banner_link || undefined} className="mb-[-50px] block overflow-hidden" style={{ height: a.banner_height, borderRadius: a.banner_radius }}>
        <Image src={profile.banner_url} alt="Banner de Nicole" width={900} height={360} className="size-full" style={{ objectFit: a.banner_object_fit, objectPosition: a.banner_position }} priority />
      </a>}
      <header className="mb-7">
        {profile.avatar_url ? <Image src={profile.avatar_url} alt={`Foto de ${profile.display_name}`} width={160} height={160} priority className="relative mx-auto object-cover shadow-lg" style={{ width: a.avatar_size, height: a.avatar_size, borderRadius: a.avatar_shape === "circle" ? "50%" : a.avatar_shape === "rounded" ? 22 : 0, border: `${a.avatar_border_width}px solid ${a.avatar_border_color}` }} /> :
        <div aria-hidden="true" className="relative mx-auto grid bg-white/80 font-[var(--font-playfair)] text-4xl shadow-lg" style={{ width: a.avatar_size, height: a.avatar_size, placeItems: "center", borderRadius: a.avatar_shape === "circle" ? "50%" : 22, border: `${a.avatar_border_width}px solid ${a.avatar_border_color}` }}>N</div>}
        <h1 className="mt-5 font-[var(--font-playfair)]" style={{ color: a.title_color, fontSize: a.title_size, fontWeight: a.title_weight }}>{profile.display_name}</h1>
        {profile.username && <p className="mt-1 text-sm opacity-55">@{profile.username}</p>}
        {profile.bio && <p className="mx-auto mt-3 max-w-md leading-relaxed" style={{ color: a.bio_color }}>{profile.bio}</p>}
      </header>
      <section aria-label="Links" className={`${layout} w-full`} style={{ gap: a.button_spacing }}>
        {links.map((link) => <LinkCard key={link.id} link={link} appearance={a} />)}
      </section>
      {socialLinks.length > 0 && <nav aria-label="Redes sociais" className="mt-8 flex flex-wrap justify-center gap-3">
        {socialLinks.map((social) => { const Icon = socialIcons[social.platform] ?? ExternalSocial; return <a key={social.id} href={social.url} target="_blank" rel="noopener noreferrer" aria-label={social.platform} className="glass grid size-11 place-items-center rounded-full transition hover:-translate-y-1"><Icon size={19} /></a>; })}
      </nav>}
      {profile.footer_text && <footer className="mt-auto pt-10 text-center text-xs opacity-50">{profile.footer_text}</footer>}
    </div>
  </main>;
}
function ExternalSocial({ size = 20 }: { size?: number }) { return <span style={{ fontSize: size }}>↗</span>; }
