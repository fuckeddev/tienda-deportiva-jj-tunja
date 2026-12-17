import { z } from "zod";

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(2, "Ingresa tu correo o usuario.")
    .max(120),
  password: z
    .string()
    .min(4, "Ingresa tu contraseña.")
    .max(128),
});

export const categorySchema = z.object({
  id: z.string().uuid().optional().nullable(),
  name: z.string().trim().min(2, "El nombre de la categoría es obligatorio.").max(80),
  slug: z.string().trim().max(90).optional(),
  badge_text: z.string().trim().max(40).optional().nullable(),
  show_badge: z.boolean().default(false),
  sort_order: z.number().int().min(0).max(9999).optional(),
  is_active: z.boolean().default(true),
});

export const productImageInputSchema = z.object({
  image_url: z
    .string()
    .trim()
    .min(1, "La URL de la imagen no puede estar vacía.")
    .max(2048),
  alt_text: z.string().trim().max(180).optional().default(""),
  sort_order: z.number().int().min(0).optional(),
});

export const productSchema = z
  .object({
    id: z.string().uuid().optional().nullable(),
    category_id: z.string().uuid("Selecciona una categoría válida."),
    name: z.string().trim().min(2, "El nombre de la prenda es obligatorio.").max(140),
    slug: z.string().trim().max(160).optional(),
    description: z.string().trim().max(2500).optional().default(""),
    regular_price: z.coerce
      .number()
      .int("El precio regular debe ser un entero en pesos COP.")
      .min(1000, "Ingresa un precio válido en COP (mínimo $1.000)."),
    sale_price: z
      .union([
        z.coerce.number().int().min(500),
        z.null(),
        z.literal(""),
      ])
      .optional()
      .transform((v) => (v === "" || v === undefined ? null : v)),
    sizes: z
      .array(z.string().trim().min(1).max(24))
      .min(1, "Agrega al menos una talla disponible.")
      .max(16),
    availability_status: z.enum(["available", "sold_out"]).default("available"),
    is_active: z.boolean().default(true),
    sort_order: z.number().int().min(0).max(9999).optional(),
    images: z
      .array(productImageInputSchema)
      .min(1, "Sube o agrega al menos una imagen de la prenda.")
      .max(10),
  })
  .refine(
    (data) => data.sale_price === null || data.sale_price < data.regular_price,
    {
      message: "El precio después de 3 prendas u outfit completo debe ser menor al precio regular.",
      path: ["sale_price"],
    }
  );

export const productToggleSchema = z.object({
  is_active: z.boolean(),
});

export const reorderSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, "Se requiere al menos un identificador."),
});

export const heroSlideSchema = z.object({
  id: z.string().uuid().optional().nullable(),
  title: z.string().trim().max(120).optional().default(""),
  subtitle: z.string().trim().max(240).optional().default(""),
  cta_text: z.string().trim().max(60).optional().default(""),
  cta_href: z.string().trim().max(240).optional().default(""),
  image_url: z.string().trim().min(1, "La imagen del banner es obligatoria.").max(2048),
  sort_order: z.number().int().min(0).max(9999).optional(),
  is_active: z.boolean().default(true),
});

export const faqSchema = z.object({
  id: z.string().uuid().optional().nullable(),
  question: z.string().trim().min(5, "Escribe la pregunta frecuente.").max(250),
  answer: z.string().trim().min(5, "Escribe la respuesta.").max(2000),
  sort_order: z.number().int().min(0).max(9999).optional(),
  is_active: z.boolean().default(true),
});

export const socialLinkSchema = z.object({
  platform: z.enum([
    "instagram",
    "tiktok",
    "facebook",
    "youtube",
    "x",
    "threads",
    "other",
  ]),
  label: z
    .string()
    .trim()
    .min(1, "Agrega un nombre o usuario para la red social.")
    .max(60),
  url: z
    .string()
    .trim()
    .max(500)
    .refine((val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    }, "Ingresa una URL válida que empiece por https:// o http://."),
});

export const storeSettingsSchema = z.object({
  store_name: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(120),
  store_address: z.string().trim().min(3).max(240),
  announcement_bar_text: z.string().trim().min(3).max(240),
  whatsapp_number: z
    .string()
    .trim()
    .min(7, "Ingresa un número de WhatsApp válido (incluye código de país, ej. 57310...).")
    .max(24),
  whatsapp_default_message: z.string().trim().min(5).max(500),
  social_links: z.array(socialLinkSchema).max(12).optional().default([]),
  maps_url: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .default("")
    .refine((val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    }, "Ingresa un enlace válido de Google Maps que empiece por https://."),
  maps_embed_url: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .default("")
    .refine((val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        const host = u.hostname.toLowerCase();
        return (
          u.protocol === "https:" &&
          (host === "google.com" || host.endsWith(".google.com")) &&
          u.pathname.startsWith("/maps")
        );
      } catch {
        return false;
      }
    }, "Ingresa una URL de inserción válida de Google Maps (https://www.google.com/maps/embed...)."),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Ingresa tu nombre.").max(100),
  email: z.string().trim().email("Ingresa un correo electrónico válido.").max(140),
  phone: z.string().trim().max(40).optional().default(""),
  comment: z
    .string()
    .trim()
    .min(4, "Cuéntanos brevemente qué necesitas.")
    .max(2000),
});

export const messagePatchSchema = z.object({
  is_read: z.boolean(),
});

export const analyticsTrackSchema = z.object({
  visitor_id: z.string().trim().min(6).max(80),
  event_type: z.enum([
    "pageview",
    "product_view",
    "whatsapp_product",
    "whatsapp_outfit",
    "whatsapp_floating",
  ]),
  path: z.string().trim().max(200).optional().default("/"),
  referrer: z.string().trim().max(1000).optional().default(""),
  utm_source: z.string().trim().max(120).optional().default(""),
  product_id: z.string().trim().max(80).optional().nullable(),
  product_name: z.string().trim().max(160).optional().default(""),
});

