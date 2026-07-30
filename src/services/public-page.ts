import { demoData } from "@/lib/defaults";
import { createClient } from "@/lib/supabase/server";
import { isLinkPublic } from "@/lib/utils";
import type { PublicPageData } from "@/types";

export async function getPublicPage(): Promise<PublicPageData> {
  const supabase = await createClient();
  if (!supabase) return demoData;
  const { data: profile } = await supabase.from("profiles").select("*").limit(1).maybeSingle();
  if (!profile) return demoData;
  const [{ data: appearance }, { data: links }, { data: socialLinks }] = await Promise.all([
    supabase.from("appearance_settings").select("*").eq("profile_id", profile.id).maybeSingle(),
    supabase.from("links").select("*").eq("profile_id", profile.id).order("position"),
    supabase.from("social_links").select("*").eq("profile_id", profile.id).eq("is_active", true).order("position"),
  ]);
  return {
    profile,
    appearance: appearance ?? demoData.appearance,
    links: (links ?? []).filter((link) => isLinkPublic(link)),
    socialLinks: socialLinks ?? [],
  };
}
