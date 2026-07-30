import type { Metadata } from "next";
import { PublicProfile } from "@/components/public/public-profile";
import { getPublicPage } from "@/services/public-page";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPublicPage();
  if (!data) return {};
  const { profile } = data;
  return {
    title: profile.seo_title ?? profile.display_name,
    description: profile.seo_description ?? profile.bio,
    openGraph: { title: profile.seo_title ?? profile.display_name, description: profile.seo_description ?? profile.bio ?? undefined, images: profile.share_image_url ? [profile.share_image_url] : [] },
    twitter: { card: "summary_large_image", title: profile.seo_title ?? profile.display_name, description: profile.seo_description ?? profile.bio ?? undefined, images: profile.share_image_url ? [profile.share_image_url] : [] },
  };
}

export default async function Home() {
  const data = await getPublicPage();
  if (!data) notFound();
  return <PublicProfile data={data} />;
}
