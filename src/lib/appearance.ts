import { defaultAppearance } from "@/lib/defaults";
import type { Appearance, LayoutType, LinkItem } from "@/types";

const gradientPattern = /^(linear|radial)-gradient\([\w\s#.,%()+-]+\)$/i;
const dangerousCssPattern = /(?:url|var|expression|javascript|data:|@import|[;{}<>\\])/i;
const imagePositions = new Set(["center", "top", "bottom", "left", "right", "left top", "right top", "left bottom", "right bottom"]);
const imageSizes = new Set(["cover", "contain", "auto"]);
const imageRepeats = new Set(["no-repeat", "repeat", "repeat-x", "repeat-y"]);
const hoverEffects = new Set(["none", "lift", "scale", "glow"]);
const layouts = new Set(["classic", "cards", "grid", "featured", "minimal"]);
const fontFamilies: Record<string, string> = {
  Inter: "var(--font-inter), sans-serif",
  "Playfair Display": "var(--font-playfair), serif",
  System: "system-ui, sans-serif",
};

export function isSafeGradient(value: unknown): value is string {
  if (typeof value !== "string" || value.length < 20 || value.length > 300 || dangerousCssPattern.test(value)) return false;
  if (!gradientPattern.test(value.trim())) return false;
  const colors = value.match(/#[0-9a-f]{3,8}\b|(?:rgb|hsl)a?\([^)]*\)/gi);
  return (colors?.length ?? 0) >= 2;
}

export function isSafeHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}

export function isSafeBackgroundImage(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function resolveBackgroundStyle(appearance: Appearance): React.CSSProperties {
  const color = isSafeHexColor(appearance.background_color) ? appearance.background_color : defaultAppearance.background_color;
  const common: React.CSSProperties = { backgroundColor: color };
  if (appearance.background_type === "gradient") {
    return { ...common, backgroundImage: isSafeGradient(appearance.background_gradient) ? appearance.background_gradient : defaultAppearance.background_gradient ?? "none" };
  }
  if (appearance.background_type === "image" && isSafeBackgroundImage(appearance.background_image_url)) {
    return {
      ...common,
      backgroundImage: `url(${JSON.stringify(appearance.background_image_url)})`,
      backgroundPosition: imagePositions.has(appearance.background_position) ? appearance.background_position : defaultAppearance.background_position,
      backgroundSize: imageSizes.has(appearance.background_size) ? appearance.background_size : defaultAppearance.background_size,
      backgroundRepeat: imageRepeats.has(appearance.background_repeat) ? appearance.background_repeat : defaultAppearance.background_repeat,
      backgroundAttachment: appearance.background_fixed ? "fixed" : "scroll",
    };
  }
  return common;
}

export function resolveOverlayStyle(appearance: Appearance): React.CSSProperties {
  return {
    backgroundColor: isSafeHexColor(appearance.overlay_color) ? appearance.overlay_color : defaultAppearance.overlay_color,
    opacity: clampNumber(appearance.overlay_opacity, 0, 1, defaultAppearance.overlay_opacity),
  };
}

export function resolveFontFamily(value: string) {
  return fontFamilies[value] ?? fontFamilies.Inter;
}

export function resolveButtonStyle(link: LinkItem, appearance: Appearance): React.CSSProperties {
  const individualColor = isSafeHexColor(link.button_color) ? link.button_color : null;
  const generalGradient = isSafeGradient(appearance.button_gradient) ? appearance.button_gradient : null;
  return {
    backgroundColor: individualColor ?? (generalGradient ? "transparent" : safeColor(appearance.button_color, defaultAppearance.button_color)),
    backgroundImage: individualColor ? "none" : generalGradient ?? "none",
    color: safeColor(link.text_color, safeColor(appearance.button_text_color, defaultAppearance.button_text_color)),
    borderColor: safeColor(link.border_color, safeColor(appearance.button_border_color, defaultAppearance.button_border_color)),
    borderWidth: clampNumber(link.border_width, 0, 10, clampNumber(appearance.button_border_width, 0, 10, defaultAppearance.button_border_width)),
    borderRadius: clampNumber(link.border_radius, 0, 80, clampNumber(appearance.button_radius, 0, 80, defaultAppearance.button_radius)),
    minHeight: clampNumber(appearance.button_height, 40, 160, defaultAppearance.button_height),
    boxShadow: safeShadow(appearance.button_shadow),
    opacity: clampNumber(appearance.button_opacity, 0, 1, defaultAppearance.button_opacity),
  };
}

export function getHoverClass(effect: string) {
  const safe = hoverEffects.has(effect) ? effect : defaultAppearance.button_hover_effect;
  if (safe === "none") return "";
  if (safe === "scale") return "hover:scale-[1.02]";
  if (safe === "glow") return "hover:brightness-105 hover:shadow-2xl";
  return "hover:-translate-y-1 hover:shadow-xl";
}

export function getLayoutConfig(layout: LayoutType) {
  const configs: Record<LayoutType, { section: string; variant: "classic" | "cards" | "grid" | "featured" | "minimal" }> = {
    classic: { section: "flex flex-col", variant: "classic" },
    cards: { section: "flex flex-col", variant: "cards" },
    grid: { section: "grid grid-cols-2", variant: "grid" },
    featured: { section: "flex flex-col", variant: "featured" },
    minimal: { section: "mx-auto flex w-full max-w-lg flex-col", variant: "minimal" },
  };
  return configs[layout] ?? configs.classic;
}

export function sortLinksForLayout(links: LinkItem[], layout: LayoutType) {
  if (layout !== "featured") return links;
  return [...links].sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.position - b.position);
}

export function validateAppearanceForSave(appearance: Appearance) {
  const colorKeys: (keyof Appearance)[] = ["background_color", "overlay_color", "title_color", "bio_color", "text_color", "button_color", "button_text_color", "button_border_color", "avatar_border_color"];
  if (colorKeys.some((key) => !isSafeHexColor(appearance[key]))) throw new Error("Todas as cores devem usar o formato hexadecimal #RRGGBB.");
  if (appearance.background_type === "gradient" && !isSafeGradient(appearance.background_gradient)) throw new Error("Informe um gradiente linear ou radial válido, com pelo menos duas cores.");
  if (appearance.background_type === "image" && appearance.background_image_url && !isSafeBackgroundImage(appearance.background_image_url)) throw new Error("Informe uma URL HTTP ou HTTPS válida para a imagem de fundo.");
  if (appearance.button_gradient && !isSafeGradient(appearance.button_gradient)) throw new Error("O gradiente dos botões é inválido.");
  return appearance;
}

export function normalizeAppearance(value: Appearance | null): Appearance {
  const result = { ...defaultAppearance };
  if (value) for (const key of Object.keys(defaultAppearance) as (keyof Appearance)[]) {
    if (value[key] !== undefined) Object.assign(result, { [key]: value[key] });
  }
  const numericRules: Array<[keyof Appearance, number, number]> = [
    ["overlay_opacity", 0, 1], ["title_size", 16, 72], ["title_weight", 300, 900],
    ["button_border_width", 0, 10], ["button_radius", 0, 80], ["button_opacity", 0, 1],
    ["button_height", 40, 160], ["button_spacing", 0, 60], ["avatar_size", 48, 240],
    ["avatar_border_width", 0, 16], ["banner_height", 80, 360], ["banner_radius", 0, 80],
  ];
  for (const [key, min, max] of numericRules) Object.assign(result, { [key]: clampNumber(result[key], min, max, Number(defaultAppearance[key])) });
  const colorKeys: (keyof Appearance)[] = ["background_color", "overlay_color", "title_color", "bio_color", "text_color", "button_color", "button_text_color", "button_border_color", "avatar_border_color"];
  for (const key of colorKeys) if (!isSafeHexColor(result[key])) Object.assign(result, { [key]: defaultAppearance[key] });
  if (!isSafeGradient(result.background_gradient)) result.background_gradient = defaultAppearance.background_gradient;
  if (result.button_gradient && !isSafeGradient(result.button_gradient)) result.button_gradient = null;
  if (result.background_image_url && !isSafeBackgroundImage(result.background_image_url)) result.background_image_url = null;
  if (!layouts.has(result.layout_type)) result.layout_type = defaultAppearance.layout_type;
  if (!["solid", "gradient", "image"].includes(result.background_type)) result.background_type = defaultAppearance.background_type;
  if (!imagePositions.has(result.background_position)) result.background_position = defaultAppearance.background_position;
  if (!imageSizes.has(result.background_size)) result.background_size = defaultAppearance.background_size;
  if (!imageRepeats.has(result.background_repeat)) result.background_repeat = defaultAppearance.background_repeat;
  if (!hoverEffects.has(result.button_hover_effect)) result.button_hover_effect = defaultAppearance.button_hover_effect;
  if (!fontFamilies[result.font_family]) result.font_family = defaultAppearance.font_family;
  if (!["left", "center", "right"].includes(result.text_alignment)) result.text_alignment = defaultAppearance.text_alignment;
  if (!["circle", "rounded", "square"].includes(result.avatar_shape)) result.avatar_shape = defaultAppearance.avatar_shape;
  if (!["cover", "contain"].includes(result.banner_object_fit)) result.banner_object_fit = defaultAppearance.banner_object_fit;
  if (!imagePositions.has(result.banner_position)) result.banner_position = defaultAppearance.banner_position;
  return result;
}

function safeColor(value: unknown, fallback: string) {
  return isSafeHexColor(value) ? value : fallback;
}

function safeShadow(value: unknown) {
  const allowed = new Set(["none", "0 4px 14px rgba(0,0,0,.08)", "0 8px 30px rgba(54,43,61,.09)", "0 14px 40px rgba(0,0,0,.18)"]);
  return typeof value === "string" && allowed.has(value) ? value : defaultAppearance.button_shadow;
}

function clampNumber(value: unknown, min: number, max: number, fallback: number) {
  const numeric = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numeric) ? Math.min(max, Math.max(min, numeric)) : fallback;
}
