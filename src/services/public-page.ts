import { demoData } from "@/lib/defaults";
import { createClient } from "@/lib/supabase/server";
import { isLinkPublic } from "@/lib/utils";
import type { PublicPageData } from "@/types";
import { normalizeAppearance } from "@/lib/appearance";

export async function getPublicPage(): Promise<PublicPageData | null> {
  const supabase = await createClient();
  if (!supabase) return demoData;
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id,display_name,username,bio,avatar_url,banner_url,banner_link,footer_text,seo_title,seo_description,share_image_url,analytics_enabled,qr_code_enabled")
    .limit(1)
    .maybeSingle();
  if (profileError) throw new Error(`Falha ao carregar o perfil público: ${profileError.message}`);
  if (!profile) return null;
  const [appearanceResult, linksResult] = await Promise.all([
    supabase.from("appearance_settings").select("*").eq("profile_id", profile.id).maybeSingle(),
    supabase.from("links").select("*").eq("profile_id", profile.id).order("position"),
  ]);
  const error = appearanceResult.error ?? linksResult.error;
  if (error) throw new Error(`Falha ao carregar a página pública: ${error.message}`);
  return {
    profile,
    appearance: normalizeAppearance(appearanceResult.data),
    links: (linksResult.data ?? []).filter((link) => isLinkPublic(link)),
  };
}
