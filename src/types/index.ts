export type LayoutType = "classic" | "cards" | "grid" | "featured" | "minimal";

export interface LinkItem {
  id: string;
  profile_id: string;
  title: string;
  description?: string | null;
  url: string;
  icon?: string | null;
  image_url?: string | null;
  button_color?: string | null;
  text_color?: string | null;
  border_color?: string | null;
  border_width?: number | null;
  border_radius?: number | null;
  is_featured: boolean;
  is_active: boolean;
  open_new_tab: boolean;
  position: number;
  publish_at?: string | null;
  expires_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface SocialLink {
  id: string;
  profile_id: string;
  platform: string;
  url: string;
  icon?: string | null;
  is_active: boolean;
  position: number;
}

export interface Profile {
  id: string;
  owner_id: string;
  display_name: string;
  username: string;
  bio?: string | null;
  avatar_url?: string | null;
  banner_url?: string | null;
  banner_link?: string | null;
  footer_text?: string | null;
  contact_email?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  share_image_url?: string | null;
  analytics_enabled: boolean;
  qr_code_enabled: boolean;
}

export interface Appearance {
  layout_type: LayoutType;
  background_type: "solid" | "gradient" | "image";
  background_color: string;
  background_gradient?: string | null;
  background_image_url?: string | null;
  background_position: string;
  background_size: string;
  background_repeat: string;
  background_fixed: boolean;
  overlay_color: string;
  overlay_opacity: number;
  title_color: string;
  bio_color: string;
  text_color: string;
  font_family: string;
  title_size: number;
  title_weight: number;
  text_alignment: "left" | "center" | "right";
  button_color: string;
  button_gradient?: string | null;
  button_text_color: string;
  button_border_color: string;
  button_border_width: number;
  button_radius: number;
  button_shadow: string;
  button_opacity: number;
  button_height: number;
  button_spacing: number;
  button_hover_effect: string;
  avatar_shape: "circle" | "square" | "rounded";
  avatar_size: number;
  avatar_border_color: string;
  avatar_border_width: number;
  banner_enabled: boolean;
  banner_height: number;
  banner_radius: number;
  banner_object_fit: "cover" | "contain";
  banner_position: string;
}

export interface PublicPageData {
  profile: Profile;
  appearance: Appearance;
  links: LinkItem[];
  socialLinks: SocialLink[];
}
