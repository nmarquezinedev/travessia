"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types";
import { profileFormToWrite } from "@/lib/admin-mappers";

type EditableProfile = Pick<Profile, "display_name" | "username" | "bio" | "contact_email" | "banner_link" | "footer_text">;
const emptyProfile: EditableProfile = { display_name: "", username: "", bio: "", contact_email: "", banner_link: "", footer_text: "" };

export function ProfileForm({ ownerId, initialProfile }: { ownerId: string; initialProfile: Profile | null }) {
  const [profile, setProfile] = useState<EditableProfile>(initialProfile ?? emptyProfile);
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const field = (key: keyof EditableProfile) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setProfile({ ...profile, [key]: event.target.value });

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = profileFormToWrite(profile);
      const query = initialProfile
        ? createClient().from("profiles").update(payload).eq("id", initialProfile.id).eq("owner_id", ownerId)
        : createClient().from("profiles").insert({ ...payload, owner_id: ownerId });
      const { data, error } = await query.select("*").single();
      if (error) throw error;
      setProfile(data as Profile);
      toast.success(initialProfile ? "Perfil salvo com sucesso." : "Perfil criado com sucesso.");
      router.refresh();
    } catch (error) {
      toast.error(`Não foi possível salvar o perfil: ${error instanceof Error ? error.message : "erro inesperado"}`);
    } finally {
      setSaving(false);
    }
  }

  return <form onSubmit={save} className="rounded-2xl border bg-white p-5 sm:p-6">
    {!initialProfile && <p role="alert" className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Este usuário ainda não possui perfil. Preencha os campos abaixo para criá-lo.</p>}
    <div className="grid gap-5 sm:grid-cols-2">
      <label className="admin-label">Nome de exibição<input required maxLength={80} className="admin-field" value={profile.display_name} onChange={field("display_name")} /></label>
      <label className="admin-label">Nome de usuário<input required minLength={3} maxLength={40} pattern="[a-z0-9_-]+" className="admin-field" value={profile.username} onChange={field("username")} /></label>
      <label className="admin-label sm:col-span-2">Biografia<textarea maxLength={300} className="admin-field min-h-24" value={profile.bio ?? ""} onChange={field("bio")} /></label>
      <label className="admin-label">E-mail de contato<input className="admin-field" type="email" value={profile.contact_email ?? ""} onChange={field("contact_email")} /></label>
      <label className="admin-label">Link do banner<input className="admin-field" type="url" value={profile.banner_link ?? ""} onChange={field("banner_link")} /></label>
      <label className="admin-label sm:col-span-2">Texto do rodapé<input className="admin-field" value={profile.footer_text ?? ""} onChange={field("footer_text")} /></label>
    </div>
    <button disabled={saving} className="primary-button mt-6 disabled:opacity-50">{saving ? "Salvando…" : initialProfile ? "Salvar perfil" : "Criar perfil"}</button>
  </form>;
}
