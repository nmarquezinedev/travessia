"use client";

import { BarChart3, Eye, ImageIcon, LayoutDashboard, Link2, LogOut, Menu, Palette, Settings, Share2, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/ui/logo";

const items = [
  ["/admin", "Visão geral", LayoutDashboard],
  ["/admin/links", "Links", Link2],
  ["/admin/perfil", "Perfil", UserRound],
  ["/admin/aparencia", "Aparência", Palette],
  ["/admin/redes-sociais", "Redes sociais", Share2],
  ["/admin/imagens", "Imagens", ImageIcon],
  ["/admin/analytics", "Analytics", BarChart3],
  ["/admin/configuracoes", "Configurações", Settings],
] as const;

export function Sidebar() {
  const pathname = usePathname(); const router = useRouter(); const [open, setOpen] = useState(false);
  async function logout() { try { await createClient().auth.signOut(); } finally { router.push("/admin/login"); router.refresh(); } }
  const content = <><div className="flex items-center justify-between"><Logo /><button className="md:hidden" onClick={() => setOpen(false)} aria-label="Fechar menu"><X /></button></div>
    <nav className="mt-8 grid gap-1">{items.map(([href, label, Icon]) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${pathname === href ? "bg-[#eee7ef] text-[#5f4e66]" : "text-neutral-600 hover:bg-neutral-100"}`}><Icon size={18} />{label}</Link>)}</nav>
    <div className="mt-auto grid gap-2"><Link href="/" target="_blank" className="secondary-button text-sm"><Eye size={17} /> Ver página</Link><button onClick={logout} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-700 hover:bg-red-50"><LogOut size={18} /> Sair</button></div></>;
  return <><button onClick={() => setOpen(true)} className="fixed top-4 left-4 z-30 grid size-11 place-items-center rounded-xl bg-white shadow md:hidden" aria-label="Abrir menu"><Menu /></button>
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-neutral-200 bg-white p-5 md:flex">{content}</aside>
    {open && <div className="fixed inset-0 z-40 bg-black/35 md:hidden" onClick={() => setOpen(false)}><aside className="flex h-full w-72 flex-col bg-white p-5" onClick={(e) => e.stopPropagation()}>{content}</aside></div>}</>;
}
