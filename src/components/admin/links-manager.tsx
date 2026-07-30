"use client";

import { DndContext, type DragEndEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { zodResolver } from "@hookform/resolvers/zod";
import { Copy, GripVertical, Pencil, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { linkSchema, type LinkFormData } from "@/lib/validations";
import { linkFormToWrite, linkRecordToForm } from "@/lib/admin-mappers";
import type { LinkItem } from "@/types";

const emptyForm: LinkFormData = { title: "", description: "", url: "", is_active: true, is_featured: false, open_new_tab: true };
const message = (error: unknown) => error instanceof Error ? error.message : "Erro inesperado.";

export function LinksManager({ profileId, initialLinks }: { profileId: string | null; initialLinks: LinkItem[] }) {
  const [links, setLinks] = useState(initialLinks);
  const [editing, setEditing] = useState<LinkItem | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const router = useRouter();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const form = useForm<LinkFormData>({ resolver: zodResolver(linkSchema), defaultValues: emptyForm });

  function show(item?: LinkItem) {
    setEditing(item ?? null);
    form.reset(item ? linkRecordToForm(item) : emptyForm);
    setOpen(true);
  }

  async function save(values: LinkFormData) {
    if (!profileId) return toast.error("Crie e salve o perfil antes de adicionar links.");
    setBusy("save");
    try {
      const payload = linkFormToWrite(values);
      const query = editing
        ? createClient().from("links").update(payload).eq("id", editing.id).eq("profile_id", profileId)
        : createClient().from("links").insert({ ...payload, profile_id: profileId, position: links.length });
      const { data, error } = await query.select("*").single();
      if (error) throw error;
      setLinks(editing ? links.map((item) => item.id === editing.id ? data as LinkItem : item) : [...links, data as LinkItem]);
      setOpen(false);
      toast.success(editing ? "Link atualizado." : "Link criado.");
      router.refresh();
    } catch (error) {
      toast.error(`Não foi possível salvar o link: ${message(error)}`);
    } finally {
      setBusy(null);
    }
  }

  async function remove(item: LinkItem) {
    if (!confirm(`Excluir “${item.title}”? Esta ação não pode ser desfeita.`)) return;
    setBusy(item.id);
    try {
      const { data, error } = await createClient().from("links").delete().eq("id", item.id).eq("profile_id", item.profile_id).select("id").single();
      if (error || !data) throw error ?? new Error("O banco não confirmou a exclusão.");
      const remaining = links.filter((x) => x.id !== item.id);
      setLinks(remaining);
      await persistOrder(remaining);
      toast.success("Link excluído.");
      router.refresh();
    } catch (error) {
      toast.error(`Não foi possível excluir o link: ${message(error)}`);
    } finally {
      setBusy(null);
    }
  }

  async function toggle(item: LinkItem) {
    setBusy(item.id);
    try {
      const { data, error } = await createClient().from("links").update({ is_active: !item.is_active }).eq("id", item.id).eq("profile_id", item.profile_id).select("*").single();
      if (error) throw error;
      setLinks(links.map((x) => x.id === item.id ? data as LinkItem : x));
      toast.success(data.is_active ? "Link ativado." : "Link desativado.");
      router.refresh();
    } catch (error) {
      toast.error(`Não foi possível alterar o link: ${message(error)}`);
    } finally {
      setBusy(null);
    }
  }

  async function duplicate(item: LinkItem) {
    if (!profileId) return;
    setBusy(item.id);
    try {
      const copy = {
        profile_id: item.profile_id, title: item.title, description: item.description, url: item.url,
        icon: item.icon, image_url: item.image_url, button_color: item.button_color, text_color: item.text_color,
        border_color: item.border_color, border_width: item.border_width, border_radius: item.border_radius,
        is_featured: item.is_featured, is_active: item.is_active, open_new_tab: item.open_new_tab,
        publish_at: item.publish_at, expires_at: item.expires_at,
      };
      const { data, error } = await createClient().from("links").insert({ ...copy, title: `${item.title} (cópia)`, position: links.length }).select("*").single();
      if (error) throw error;
      setLinks([...links, data as LinkItem]);
      toast.success("Link duplicado.");
      router.refresh();
    } catch (error) {
      toast.error(`Não foi possível duplicar o link: ${message(error)}`);
    } finally {
      setBusy(null);
    }
  }

  async function persistOrder(items: LinkItem[]) {
    const db = createClient();
    const temporaryBase = Math.max(-1, ...items.map((item) => item.position)) + items.length + 1;
    for (let index = 0; index < items.length; index++) {
      const { error } = await db.from("links").update({ position: temporaryBase + index }).eq("id", items[index].id);
      if (error) throw error;
    }
    for (let index = 0; index < items.length; index++) {
      const { error } = await db.from("links").update({ position: index }).eq("id", items[index].id);
      if (error) throw error;
    }
  }

  async function reorder(event: DragEndEvent) {
    if (!event.over || event.active.id === event.over.id) return;
    const previous = links;
    const from = links.findIndex((x) => x.id === event.active.id);
    const to = links.findIndex((x) => x.id === event.over?.id);
    const next = arrayMove(links, from, to).map((x, position) => ({ ...x, position }));
    setLinks(next);
    setBusy("order");
    try {
      await persistOrder(next);
      toast.success("Ordem salva.");
      router.refresh();
    } catch (error) {
      setLinks(previous);
      toast.error(`Não foi possível salvar a ordem: ${message(error)}`);
    } finally {
      setBusy(null);
    }
  }

  return <>
    {!profileId && <p role="alert" className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Salve o perfil primeiro para habilitar os links.</p>}
    <div className="mb-5 flex justify-end"><button disabled={!profileId || !!busy} className="primary-button disabled:opacity-50" onClick={() => show()}><Plus size={18} /> Adicionar link</button></div>
    <DndContext sensors={sensors} onDragEnd={reorder}><SortableContext items={links} strategy={verticalListSortingStrategy}><div className="grid gap-3">{links.map((item) =>
      <SortableRow key={item.id} item={item} disabled={!!busy} onEdit={() => show(item)} onDelete={() => remove(item)} onDuplicate={() => duplicate(item)} onToggle={() => toggle(item)} />
    )}</div></SortableContext></DndContext>
    {open && <div className="fixed inset-0 z-50 flex justify-end bg-black/35" onMouseDown={() => !busy && setOpen(false)}><div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl" onMouseDown={(e) => e.stopPropagation()}>
      <div className="flex justify-between"><div><h2 className="text-xl font-bold">{editing ? "Editar link" : "Novo link"}</h2><p className="text-sm text-neutral-500">Configure conteúdo, publicação e comportamento.</p></div><button onClick={() => setOpen(false)} aria-label="Fechar"><X /></button></div>
      <form onSubmit={form.handleSubmit(save)} className="mt-7 grid gap-4">
        <Field label="Título" error={form.formState.errors.title?.message}><input className="admin-field" {...form.register("title")} /></Field>
        <Field label="Descrição" error={form.formState.errors.description?.message}><input className="admin-field" {...form.register("description")} /></Field>
        <Field label="URL" error={form.formState.errors.url?.message}><input className="admin-field" placeholder="https://..." {...form.register("url")} /></Field>
        <div className="grid gap-4 sm:grid-cols-2"><Field label="Publicar em"><input className="admin-field" type="datetime-local" {...form.register("publish_at")} /></Field><Field label="Expirar em"><input className="admin-field" type="datetime-local" {...form.register("expires_at")} /></Field></div>
        {[["is_active", "Link ativo"], ["is_featured", "Destacar link"], ["open_new_tab", "Abrir em nova aba"]].map(([name, label]) => <label key={name} className="flex items-center gap-3 text-sm"><input type="checkbox" {...form.register(name as keyof LinkFormData)} />{label}</label>)}
        <button disabled={busy === "save"} className="primary-button mt-3 disabled:opacity-50">{busy === "save" ? "Salvando…" : "Salvar link"}</button>
      </form>
    </div></div>}
  </>;
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) { return <label className="admin-label">{label}{children}{error && <span className="text-xs text-red-600">{error}</span>}</label>; }
function SortableRow({ item, disabled, onEdit, onDelete, onDuplicate, onToggle }: { item: LinkItem; disabled: boolean; onEdit: () => void; onDelete: () => void; onDuplicate: () => void; onToggle: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id, disabled });
  return <article ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className="flex items-center gap-2 rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm sm:gap-3 sm:p-4">
    <button {...attributes} {...listeners} className="cursor-grab touch-none p-1 text-neutral-400" aria-label={`Mover ${item.title}`}><GripVertical /></button>
    <div className="min-w-0 flex-1"><h3 className="truncate font-semibold">{item.title}</h3><p className="truncate text-xs text-neutral-500">{item.url}</p></div>
    <button disabled={disabled} onClick={onToggle} className={`h-6 w-11 shrink-0 rounded-full p-1 ${item.is_active ? "bg-emerald-500" : "bg-neutral-300"}`} aria-label={item.is_active ? "Desativar" : "Ativar"}><span className={`block size-4 rounded-full bg-white transition ${item.is_active ? "translate-x-5" : ""}`} /></button>
    <button disabled={disabled} onClick={onDuplicate} aria-label="Duplicar" className="hidden sm:block"><Copy size={17} /></button>
    <button disabled={disabled} onClick={onEdit} aria-label="Editar"><Pencil size={17} /></button>
    <button disabled={disabled} onClick={onDelete} aria-label="Excluir" className="text-red-600"><Trash2 size={17} /></button>
  </article>;
}
