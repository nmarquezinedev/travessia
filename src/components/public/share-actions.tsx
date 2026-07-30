"use client";

import { Check, Copy, QrCode, Share2, X } from "lucide-react";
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
  return (
    <>
      <div className="fixed top-4 right-4 z-20 flex gap-2">
        <button onClick={share} aria-label="Compartilhar página" className="glass grid size-11 place-items-center rounded-full"><Share2 size={18} /></button>
        <button onClick={copy} aria-label="Copiar endereço da página" className="glass grid size-11 place-items-center rounded-full">{copied ? <Check size={18} /> : <Copy size={18} />}</button>
        {showQr && <button onClick={() => setQr(true)} aria-label="Exibir QR Code" className="glass grid size-11 place-items-center rounded-full"><QrCode size={18} /></button>}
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
