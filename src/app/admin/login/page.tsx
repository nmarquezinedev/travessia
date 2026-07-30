"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Logo } from "@/components/ui/logo";
import { createClient } from "@/lib/supabase/client";

const schema = z.object({ email: z.email("Informe um e-mail válido"), password: z.string().min(6, "A senha deve ter ao menos 6 caracteres") });
type Form = z.infer<typeof schema>;
export default function Login() {
  const router = useRouter(); const [show, setShow] = useState(false); const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({ resolver: zodResolver(schema) });
  async function submit(values: Form) {
    try {
      const { error } = await createClient().auth.signInWithPassword(values);
      if (error) {
        if (error.code === "invalid_credentials") {
          toast.error("E-mail ou senha incorretos.");
          return;
        }
        toast.error(error.message || "Não foi possível entrar agora.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Não foi possível conectar ao serviço de autenticação.";
      toast.error(message);
    }
  }
  return <main className="fixed inset-0 z-50 grid min-h-dvh place-items-center bg-[linear-gradient(145deg,#fffaf7,#eee7f0)] p-5"><div className="w-full max-w-md rounded-3xl border border-white bg-white/90 p-7 shadow-2xl shadow-[#806a87]/10 sm:p-9"><Logo /><h1 className="mt-8 font-[var(--font-playfair)] text-3xl font-bold">Bem-vinda</h1><p className="mt-2 text-sm text-neutral-500">Entre para continuar.</p>
    <form method="post" className="mt-7 grid gap-4" onSubmit={handleSubmit(submit)}><label className="admin-label">E-mail<input className="admin-field" type="email" autoComplete="email" {...register("email")} aria-invalid={!!errors.email} />{errors.email && <span className="text-xs text-red-600">{errors.email.message}</span>}</label>
    <label className="admin-label">Senha<span className="relative"><input className="admin-field pr-11" type={show ? "text" : "password"} autoComplete="current-password" {...register("password")} aria-invalid={!!errors.password} /><button type="button" className="absolute top-1/2 right-3 -translate-y-1/2" onClick={()=>setShow(!show)} aria-label={show ? "Ocultar senha" : "Exibir senha"}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></span>{errors.password && <span className="text-xs text-red-600">{errors.password.message}</span>}</label>
    <button disabled={isSubmitting} className="primary-button mt-2">{isSubmitting&&<Loader2 className="animate-spin" size={18}/>} Entrar</button></form></div></main>;
}
