"use client";

import { RotateCcw, Save, Trash2 } from "lucide-react";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { defaultAppearance } from "@/lib/defaults";
import { createClient } from "@/lib/supabase/client";
import { PublicProfile } from "@/components/public/public-profile";
import { editableAppearance } from "@/lib/admin-mappers";
import { isSafeGradient, validateAppearanceForSave } from "@/lib/appearance";
import type { Appearance, LinkItem, Profile } from "@/types";

type Props = {
  profile: Profile | null;
  initialAppearance: Appearance | null;
  links: LinkItem[];
};

export function AppearanceEditor({ profile, initialAppearance, links }: Props) {
  const initial = editableAppearance(initialAppearance);
  const [draft, setDraft] = useState(initial);
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const update = <K extends keyof Appearance>(key: K, value: Appearance[K]) => setDraft((current) => ({ ...current, [key]: value }));

  async function save() {
    if (!profile) return toast.error("Crie e salve o perfil antes de editar a aparência.");
    setSaving(true);
    try {
      const payload = validateAppearanceForSave(draft);
      const { data, error } = await createClient().from("appearance_settings")
        .upsert({ ...payload, profile_id: profile.id }, { onConflict: "profile_id" }).select("*").single();
      if (error) throw error;
      setDraft(editableAppearance(data as Appearance));
      toast.success("Aparência salva.");
      router.refresh();
    } catch (error) {
      toast.error(`Não foi possível salvar a aparência: ${error instanceof Error ? error.message : "erro inesperado"}`);
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    if (confirm("Restaurar o tema padrão? Salve para confirmar a alteração no banco.")) setDraft({ ...defaultAppearance });
  }

  return <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
    <section className="space-y-5">
      {!profile && <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Crie o perfil antes de salvar a aparência.</p>}

      <Panel title="Modelo">
        <label className="admin-label">Estrutura dos links<select className="admin-field" value={draft.layout_type} onChange={(event) => update("layout_type", event.target.value as Appearance["layout_type"])}>
          <option value="classic">Lista clássica</option><option value="cards">Cartões com miniatura</option><option value="grid">Grade com duas colunas</option><option value="featured">Principal destacado</option><option value="minimal">Minimalista</option>
        </select></label>
      </Panel>

      <Panel title="Fundo">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="admin-label">Tipo<select className="admin-field" value={draft.background_type} onChange={(event) => update("background_type", event.target.value as Appearance["background_type"])}><option value="solid">Cor sólida</option><option value="gradient">Gradiente</option><option value="image">Imagem</option></select></label>
          <Color label="Cor de fallback" value={draft.background_color} onChange={(value) => update("background_color", value)} />
          {draft.background_type === "gradient" && <label className="admin-label sm:col-span-2">Gradiente CSS<textarea aria-invalid={!isSafeGradient(draft.background_gradient)} className="admin-field min-h-20 font-mono text-xs" value={draft.background_gradient ?? ""} onChange={(event) => update("background_gradient", event.target.value)} /><span className={`text-xs ${isSafeGradient(draft.background_gradient) ? "text-emerald-700" : "text-red-600"}`}>{isSafeGradient(draft.background_gradient) ? "Gradiente válido." : "Use linear-gradient ou radial-gradient com pelo menos duas cores."}</span></label>}
          {draft.background_type === "image" && <>
            <label className="admin-label sm:col-span-2">URL da imagem<input className="admin-field" type="url" placeholder="https://…" value={draft.background_image_url ?? ""} onChange={(event) => update("background_image_url", event.target.value || null)} /></label>
            <Select label="Posição" value={draft.background_position} options={["center", "top", "bottom", "left", "right", "left top", "right top", "left bottom", "right bottom"]} onChange={(value) => update("background_position", value)} />
            <Select label="Tamanho" value={draft.background_size} options={["cover", "contain", "auto"]} onChange={(value) => update("background_size", value)} />
            <Select label="Repetição" value={draft.background_repeat} options={["no-repeat", "repeat", "repeat-x", "repeat-y"]} onChange={(value) => update("background_repeat", value)} />
            <Toggle label="Fundo fixo" checked={draft.background_fixed} onChange={(value) => update("background_fixed", value)} />
            {draft.background_image_url && <button className="secondary-button text-red-700 sm:col-span-2" onClick={() => { update("background_image_url", null); update("background_type", "solid"); }}><Trash2 size={16} />Remover imagem e usar cor sólida</button>}
          </>}
          <Color label="Cor do overlay" value={draft.overlay_color} onChange={(value) => update("overlay_color", value)} />
          <Range label="Opacidade do overlay" value={draft.overlay_opacity} min={0} max={1} step={0.05} onChange={(value) => update("overlay_opacity", value)} />
        </div>
      </Panel>

      <Panel title="Botões">
        <div className="grid gap-5 sm:grid-cols-2">
          <Color label="Cor padrão" value={draft.button_color} onChange={(value) => update("button_color", value)} />
          <label className="admin-label">Gradiente opcional<input aria-invalid={!!draft.button_gradient && !isSafeGradient(draft.button_gradient)} className="admin-field font-mono text-xs" placeholder="linear-gradient(…)" value={draft.button_gradient ?? ""} onChange={(event) => update("button_gradient", event.target.value || null)} /></label>
          <Color label="Cor do texto" value={draft.button_text_color} onChange={(value) => update("button_text_color", value)} />
          <Color label="Cor da borda" value={draft.button_border_color} onChange={(value) => update("button_border_color", value)} />
          <Range label="Espessura da borda" suffix="px" value={draft.button_border_width} min={0} max={10} step={1} onChange={(value) => update("button_border_width", value)} />
          <Range label="Arredondamento" suffix="px" value={draft.button_radius} min={0} max={80} step={1} onChange={(value) => update("button_radius", value)} />
          <Select label="Sombra" value={draft.button_shadow} options={["none", "0 4px 14px rgba(0,0,0,.08)", "0 8px 30px rgba(54,43,61,.09)", "0 14px 40px rgba(0,0,0,.18)"]} onChange={(value) => update("button_shadow", value)} />
          <Range label="Opacidade" value={draft.button_opacity} min={0.2} max={1} step={0.05} onChange={(value) => update("button_opacity", value)} />
          <Range label="Altura mínima" suffix="px" value={draft.button_height} min={40} max={160} step={2} onChange={(value) => update("button_height", value)} />
          <Range label="Espaçamento" suffix="px" value={draft.button_spacing} min={0} max={60} step={1} onChange={(value) => update("button_spacing", value)} />
          <Select label="Efeito ao passar o mouse" value={draft.button_hover_effect} options={["none", "lift", "scale", "glow"]} onChange={(value) => update("button_hover_effect", value)} />
        </div>
      </Panel>

      <Panel title="Tipografia">
        <div className="grid gap-5 sm:grid-cols-2">
          <Select label="Fonte" value={draft.font_family} options={["Inter", "Playfair Display", "System"]} onChange={(value) => update("font_family", value)} />
          <Select label="Alinhamento" value={draft.text_alignment} options={["left", "center", "right"]} onChange={(value) => update("text_alignment", value as Appearance["text_alignment"])} />
          <Color label="Cor do título" value={draft.title_color} onChange={(value) => update("title_color", value)} />
          <Color label="Cor da biografia" value={draft.bio_color} onChange={(value) => update("bio_color", value)} />
          <Color label="Cor dos textos gerais" value={draft.text_color} onChange={(value) => update("text_color", value)} />
          <Range label="Tamanho do título" suffix="px" value={draft.title_size} min={16} max={72} step={1} onChange={(value) => update("title_size", value)} />
          <Range label="Peso do título" value={draft.title_weight} min={300} max={900} step={100} onChange={(value) => update("title_weight", value)} />
        </div>
      </Panel>

      <Panel title="Avatar">
        <div className="grid gap-5 sm:grid-cols-2">
          <Select label="Formato" value={draft.avatar_shape} options={["circle", "rounded", "square"]} onChange={(value) => update("avatar_shape", value as Appearance["avatar_shape"])} />
          <Range label="Tamanho" suffix="px" value={draft.avatar_size} min={48} max={240} step={2} onChange={(value) => update("avatar_size", value)} />
          <Color label="Cor da borda" value={draft.avatar_border_color} onChange={(value) => update("avatar_border_color", value)} />
          <Range label="Espessura da borda" suffix="px" value={draft.avatar_border_width} min={0} max={16} step={1} onChange={(value) => update("avatar_border_width", value)} />
        </div>
      </Panel>

      <Panel title="Banner">
        <div className="grid gap-5 sm:grid-cols-2">
          <Toggle label="Exibir banner" checked={draft.banner_enabled} onChange={(value) => update("banner_enabled", value)} />
          <Range label="Altura" suffix="px" value={draft.banner_height} min={80} max={360} step={5} onChange={(value) => update("banner_height", value)} />
          <Range label="Arredondamento" suffix="px" value={draft.banner_radius} min={0} max={80} step={1} onChange={(value) => update("banner_radius", value)} />
          <Select label="Ajuste da imagem" value={draft.banner_object_fit} options={["cover", "contain"]} onChange={(value) => update("banner_object_fit", value as Appearance["banner_object_fit"])} />
          <Select label="Posição" value={draft.banner_position} options={["center", "top", "bottom", "left", "right"]} onChange={(value) => update("banner_position", value)} />
          <p className="text-xs text-neutral-500 sm:col-span-2">A imagem é gerenciada em “Imagens” e o link do banner em “Perfil”. Sem imagem, esta seção não reserva espaço.</p>
        </div>
      </Panel>

      <div className="sticky bottom-3 z-20 flex flex-wrap gap-3 rounded-2xl border bg-white/95 p-4 shadow-lg backdrop-blur">
        <button disabled={!profile || saving} className="primary-button disabled:opacity-50" onClick={save}><Save size={17} />{saving ? "Salvando…" : "Salvar alterações"}</button>
        <button className="secondary-button" onClick={() => setDraft(initial)}>Descartar alterações</button>
        <button className="secondary-button text-red-700" onClick={reset}><RotateCcw size={17} />Restaurar padrão</button>
      </div>
    </section>

    {profile && <aside className="xl:sticky xl:top-8 xl:self-start">
      <p className="mb-3 text-center text-xs font-semibold uppercase tracking-widest text-neutral-400">Pré-visualização ao vivo</p>
      <div className="mx-auto h-[720px] max-w-[360px] overflow-hidden rounded-[42px] border-[10px] border-[#272329] bg-white shadow-2xl"><div className="h-full overflow-y-auto"><PublicProfile preview data={{ profile, appearance: draft, links }} /></div></div>
    </aside>}
  </div>;
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) { return <fieldset className="rounded-2xl border bg-white p-5 sm:p-6"><legend className="px-1 font-semibold">{title}</legend>{children}</fieldset>; }
function Color({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) { return <label className="admin-label">{label}<span className="flex gap-2"><input aria-label={`${label} seletor`} type="color" value={value} onChange={(event) => onChange(event.target.value)} className="h-11 w-14 rounded-lg" /><input aria-label={`${label} hexadecimal`} pattern="#[0-9a-fA-F]{6}" className="admin-field" value={value} onChange={(event) => onChange(event.target.value)} /></span></label>; }
function Range({ label, value, min, max, step, suffix = "", onChange }: { label: string; value: number; min: number; max: number; step: number; suffix?: string; onChange: (value: number) => void }) { return <label className="admin-label">{label}: {value}{suffix}<input type="range" value={value} min={min} max={max} step={step} onChange={(event) => onChange(Number(event.target.value))} /></label>; }
function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) { return <label className="admin-label">{label}<select className="admin-field" value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>; }
function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) { return <label className="flex items-center gap-3 self-end rounded-xl border p-3 text-sm font-medium"><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />{label}</label>; }
