import { z } from "zod";
import { isSafeUrl, normalizeUrl } from "@/lib/utils";

export const safeUrlSchema = z.string().trim().min(1, "Informe uma URL").transform(normalizeUrl).refine(isSafeUrl, "Informe uma URL segura (http, https, e-mail ou telefone)");

export const linkSchema = z.object({
  title: z.string().trim().min(2, "Informe um título").max(80),
  description: z.string().trim().max(160).optional(),
  url: safeUrlSchema,
  is_active: z.boolean(),
  is_featured: z.boolean(),
  open_new_tab: z.boolean(),
  publish_at: z.string().optional(),
  expires_at: z.string().optional(),
});

export const importSchema = z.object({
  version: z.literal(1),
  profile: z.object({
    display_name: z.string().min(1).max(80),
    username: z.string().regex(/^[a-z0-9_-]{3,40}$/),
    bio: z.string().max(300).nullable().optional(),
    footer_text: z.string().max(160).nullable().optional(),
    seo_title: z.string().max(70).nullable().optional(),
    seo_description: z.string().max(160).nullable().optional(),
    analytics_enabled: z.boolean(),
    qr_code_enabled: z.boolean(),
  }).strict(),
  appearance: z.record(z.string(), z.unknown()),
  links: z.array(linkSchema.extend({ position: z.number().int().nonnegative() })),
  socialLinks: z.array(z.object({ platform: z.string().min(1).max(40), url: safeUrlSchema, is_active: z.boolean(), position: z.number().int().nonnegative() })),
}).strict();

export type LinkFormData = z.input<typeof linkSchema>;
