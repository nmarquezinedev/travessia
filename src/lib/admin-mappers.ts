import type { Appearance, LinkItem, Profile } from "@/types";
import { linkSchema, type LinkFormData } from "@/lib/validations";
import { normalizeAppearance } from "@/lib/appearance";
import { isSafeUrl, normalizeUrl } from "@/lib/utils";

export function linkFormToWrite(values: LinkFormData) {
  const parsed = linkSchema.parse(values);
  return {
    ...parsed,
    description: parsed.description || null,
    publish_at: parsed.publish_at ? new Date(parsed.publish_at).toISOString() : null,
    expires_at: parsed.expires_at ? new Date(parsed.expires_at).toISOString() : null,
  };
}

export function linkRecordToForm(item: LinkItem): LinkFormData {
  return {
    title: item.title,
    description: item.description ?? "",
    url: item.url,
    is_active: item.is_active,
    is_featured: item.is_featured,
    open_new_tab: item.open_new_tab,
    publish_at: toLocalDate(item.publish_at),
    expires_at: toLocalDate(item.expires_at),
  };
}

export function editableAppearance(value: Appearance | null): Appearance {
  return normalizeAppearance(value);
}

export function profileFormToWrite(profile: Pick<Profile, "display_name" | "username" | "bio" | "contact_email" | "banner_link" | "footer_text">) {
  const bannerLink = profile.banner_link?.trim();
  if (bannerLink && !isSafeUrl(bannerLink)) throw new Error("O link do banner usa um endereço não permitido.");
  return {
    ...profile,
    display_name: profile.display_name.trim(),
    username: profile.username.trim().toLowerCase(),
    bio: profile.bio?.trim() || null,
    contact_email: profile.contact_email?.trim() || null,
    banner_link: bannerLink ? normalizeUrl(bannerLink) : null,
    footer_text: profile.footer_text?.trim() || null,
  };
}

function toLocalDate(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
