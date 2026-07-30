import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Nicole — Links oficiais", template: "%s | Nicole" },
  description: "Meus links e contatos oficiais.",
  alternates: { canonical: "/" },
  openGraph: { title: "Nicole — Links oficiais", description: "Meus links e contatos oficiais.", url: "/", type: "website", locale: "pt_BR" },
  twitter: { card: "summary_large_image", title: "Nicole — Links oficiais", description: "Meus links e contatos oficiais." },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-[var(--font-inter)] antialiased">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
