"use client";

import React from "react";
import { Check, Copy, LogIn, QrCode, Share2, X } from "lucide-react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";

export function ShareActions({ showQr }: { showQr: boolean }) {
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState(false);
  const url = typeof window === "undefined" ? "" : window.location.href;
  async function share() {
    if (navigator.share) await navigator.share({ title: "Links da Nicole", url });
    else await copy();
  }
  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }
  const actionClass = "glass grid size-10 shrink-0 place-items-center rounded-full transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#806a87] focus-visible:ring-offset-2 sm:size-11";
  return (
    <>
      <div className="relative z-20 flex min-h-10 max-w-full items-center justify-end gap-1.5 sm:min-h-11 sm:gap-2" aria-label="Ações da página">
        <button type="button" onClick={share} aria-label="Compartilhar página" className={actionClass}><Share2 size={18} /></button>
        <button type="button" onClick={copy} aria-label="Copiar endereço da página" className={actionClass}>{copied ? <Check size={18} /> : <Copy size={18} />}</button>
        {showQr && <button type="button" onClick={() => setQr(true)} aria-label="Exibir QR Code" className={actionClass}><QrCode size={18} /></button>}
        <Link href="/admin/login" aria-label="Entrar" className={actionClass}><LogIn size={18} /></Link>
      </div>
      {qr && <div role="dialog" aria-modal="true" aria-label="QR Code da página" className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4" onClick={() => setQr(false)}>
        <div className="relative rounded-3xl bg-white p-8 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
          <button onClick={() => setQr(false)} className="absolute top-3 right-3 p-2" aria-label="Fechar"><X size={19} /></button>
          <QRCodeSVG value={url} size={210} />
          <p className="mt-4 text-sm text-neutral-600">Aponte a câmera para acessar</p>
        </div>
      </div>}
    </>
  );
}
