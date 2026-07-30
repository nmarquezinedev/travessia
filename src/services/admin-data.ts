import { createClient } from "@/lib/supabase/server";
import type { Appearance, LinkItem, Profile } from "@/types";

export async function getAdminData() {
  const supabase = await createClient();
  if (!supabase) throw new Error("Supabase não está configurado.");

  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) throw new Error("Sessão inválida. Entre novamente.");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("owner_id", auth.user.id)
    .maybeSingle();
  if (profileError) throw new Error(`Não foi possível carregar o perfil: ${profileError.message}`);

  if (!profile) {
    return {
      userId: auth.user.id,
      profile: null,
      appearance: null,
      links: [] as LinkItem[],
    };
  }

  const [appearanceResult, linksResult] = await Promise.all([
    supabase.from("appearance_settings").select("*").eq("profile_id", profile.id).maybeSingle(),
    supabase.from("links").select("*").eq("profile_id", profile.id).order("position"),
  ]);
  const error = appearanceResult.error ?? linksResult.error;
  if (error) throw new Error(`Não foi possível carregar os dados administrativos: ${error.message}`);

  return {
    userId: auth.user.id,
    profile: profile as Profile,
    appearance: appearanceResult.data as Appearance | null,
    links: (linksResult.data ?? []) as LinkItem[],
  };
}
