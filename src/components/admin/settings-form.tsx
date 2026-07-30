"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { Appearance, LinkItem, Profile } from "@/types";

type AdminData = { profile: Profile | null; appearance: Appearance | null; links: LinkItem[] };

export function SettingsForm({ data }: { data: AdminData }) {
  const [settings, setSettings] = useState({
    seo_title: data.profile?.seo_title ?? "",
    username: data.profile?.username ?? "",
    seo_description: data.profile?.seo_description ?? "",
    analytics_enabled: data.profile?.analytics_enabled ?? true,
    qr_code_enabled: data.profile?.qr_code_enabled ?? true,
  });
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  async function save() {
    if (!data.profile) return toast.error("Crie o perfil antes de salvar as configurações.");
    setSaving(true);
    try {
      const payload = { ...settings, seo_title: settings.seo_title.trim() || null, seo_description: settings.seo_description.trim() || null, username: settings.username.trim().toLowerCase() };
      const { data: saved, error } = await createClient().from("profiles").update(payload).eq("id", data.profile.id).eq("owner_id", data.profile.owner_id).select("id").single();
      if (error || !saved) throw error ?? new Error("O banco não confirmou a atualização.");
      toast.success("Configurações salvas.");
      router.refresh();
    } catch (error) {
      toast.error(`Não foi possível salvar: ${error instanceof Error ? error.message : "erro inesperado"}`);
    } finally {
      setSaving(false);
    }
  }

  function exportJson() {
    if (!data.profile) return toast.error("Não há perfil persistido para exportar.");
    const profile = {
      display_name: data.profile.display_name, username: data.profile.username, bio: data.profile.bio,
      avatar_url: data.profile.avatar_url, banner_url: data.profile.banner_url, banner_link: data.profile.banner_link,
      footer_text: data.profile.footer_text, contact_email: data.profile.contact_email, seo_title: data.profile.seo_title,
      seo_description: data.profile.seo_description, share_image_url: data.profile.share_image_url,
      analytics_enabled: data.profile.analytics_enabled, qr_code_enabled: data.profile.qr_code_enabled,
    };
    const blob = new Blob([JSON.stringify({ version: 1, profile, appearance: data.appearance, links: data.links }, null, 2)], { type: "application/json" });
    const anchor = document.createElement("a");
    anchor.href = URL.createObjectURL(blob);
    anchor.download = "nicole-configuracoes.json";
    anchor.click();
    URL.revokeObjectURL(anchor.href);
  }

  return <>
    {!data.profile && <p role="alert" className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Crie o perfil antes de editar as configurações.</p>}
    <section className="rounded-2xl border bg-white p-5 sm:p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="admin-label">Título da página<input maxLength={70} className="admin-field" value={settings.seo_title} onChange={(e) => setSettings({ ...settings, seo_title: e.target.value })} /></label>
        <label className="admin-label">Nome de usuário<input required pattern="[a-z0-9_-]+" className="admin-field" value={settings.username} onChange={(e) => setSettings({ ...settings, username: e.target.value })} /></label>
        <label className="admin-label sm:col-span-2">Descrição SEO<textarea maxLength={160} className="admin-field" value={settings.seo_description} onChange={(e) => setSettings({ ...settings, seo_description: e.target.value })} /></label>
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={settings.analytics_enabled} onChange={(e) => setSettings({ ...settings, analytics_enabled: e.target.checked })} /> Ativar analytics</label>
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={settings.qr_code_enabled} onChange={(e) => setSettings({ ...settings, qr_code_enabled: e.target.checked })} /> Ativar QR Code</label>
      </div>
      <button disabled={!data.profile || saving} className="primary-button mt-6 disabled:opacity-50" onClick={save}>{saving ? "Salvando…" : "Salvar configurações"}</button>
    </section>
    <section className="mt-5 rounded-2xl border bg-white p-5 sm:p-6"><h2 className="font-semibold">Dados persistidos</h2><button className="secondary-button mt-4" onClick={exportJson}><Download size={17} />Exportar JSON</button></section>
  </>;
}
