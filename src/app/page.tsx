import type { Metadata } from "next";
import { PublicProfile } from "@/components/public/public-profile";
import { getPublicPage } from "@/services/public-page";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublicPage();
  return {
    title: profile.seo_title ?? profile.display_name,
    description: profile.seo_description ?? profile.bio,
    openGraph: { title: profile.seo_title ?? profile.display_name, description: profile.seo_description ?? profile.bio ?? undefined, images: profile.share_image_url ? [profile.share_image_url] : [] },
  };
}

export default async function Home() {
  const data = await getPublicPage();
  return <PublicProfile data={data} />;
}
