import crypto from "node:crypto";
import { slugify } from "@/lib/format";
import type {
  AdminOverviewPayload,
  Category,
  ContactMessage,
  FaqItem,
  HeroSlide,
  Product,
  StoreSettings,
} from "@/lib/types";
import { callBackendRpc } from "@/server/db/supabaseServer";

interface RawAdminSnapshot {
  categories: Category[];
  products: Product[];
  hero_slides: HeroSlide[];
  faqs: FaqItem[];
  store_settings: StoreSettings;
  contact_messages: ContactMessage[];
}

function buildUniqueSlug(baseName: string, providedSlug?: string | null, isEdit = false): string {
  const raw = providedSlug?.trim() ? slugify(providedSlug) : slugify(baseName);
  const safeBase = raw || "item";
  if (isEdit || providedSlug?.trim()) {
    return safeBase;
  }
  return `${safeBase}-${crypto.randomBytes(3).toString("hex")}`;
}

export async function getAdminOverview(): Promise<AdminOverviewPayload> {
  const snapshot = await callBackendRpc<RawAdminSnapshot>("srv_get_admin_snapshot");
  return {
    categories: snapshot.categories ?? [],
    products: snapshot.products ?? [],
    heroSlides: snapshot.hero_slides ?? [],
    faqs: snapshot.faqs ?? [],
    storeSettings: snapshot.store_settings,
    contactMessages: snapshot.contact_messages ?? [],
  };
}

export async function upsertCategory(input: {
  id?: string | null;
  name: string;
  slug?: string;
  badge_text?: string | null;
  show_badge: boolean;
  sort_order?: number;
  is_active: boolean;
}): Promise<Category> {
  const payload = {
    ...input,
    slug: buildUniqueSlug(input.name, input.slug, Boolean(input.id)),
  };
  return callBackendRpc<Category>("srv_upsert_category", { p_payload: payload });
}

export async function deleteCategory(id: string): Promise<void> {
  await callBackendRpc("srv_delete_category", { p_id: id });
}

export async function reorderItems(
  table: "categories" | "products" | "hero_slides" | "faqs",
  ids: string[]
): Promise<void> {
  await callBackendRpc("srv_reorder_items", {
    p_table: table,
    p_ids: ids,
  });
}

export async function upsertProduct(input: {
  id?: string | null;
  category_id: string;
  name: string;
  slug?: string;
  description?: string;
  regular_price: number;
  sale_price?: number | null;
  sizes: string[];
  availability_status: "available" | "sold_out";
  is_active: boolean;
  sort_order?: number;
  images: Array<{ image_url: string; alt_text?: string; sort_order?: number }>;
}): Promise<Product> {
  const payload = {
    ...input,
    slug: buildUniqueSlug(input.name, input.slug, Boolean(input.id)),
    images: input.images.map((img, idx) => ({
      image_url: img.image_url,
      alt_text: img.alt_text?.trim() || input.name,
      sort_order: img.sort_order ?? idx,
    })),
  };
  return callBackendRpc<Product>("srv_upsert_product", { p_payload: payload });
}

export async function setProductActive(
  id: string,
  isActive: boolean
): Promise<Product> {
  return callBackendRpc<Product>("srv_set_product_active", {
    p_id: id,
    p_is_active: isActive,
  });
}

export async function deleteProduct(id: string): Promise<void> {
  await callBackendRpc("srv_delete_product", { p_id: id });
}

export async function upsertHeroSlide(input: {
  id?: string | null;
  title?: string;
  subtitle?: string;
  cta_text?: string;
  cta_href?: string;
  image_url: string;
  sort_order?: number;
  is_active: boolean;
}): Promise<HeroSlide> {
  return callBackendRpc<HeroSlide>("srv_upsert_hero_slide", { p_payload: input });
}

export async function deleteHeroSlide(id: string): Promise<void> {
  await callBackendRpc("srv_delete_hero_slide", { p_id: id });
}

export async function upsertFaq(input: {
  id?: string | null;
  question: string;
  answer: string;
  sort_order?: number;
  is_active: boolean;
}): Promise<FaqItem> {
  return callBackendRpc<FaqItem>("srv_upsert_faq", { p_payload: input });
}

export async function deleteFaq(id: string): Promise<void> {
  await callBackendRpc("srv_delete_faq", { p_id: id });
}

export async function updateStoreSettings(
  input: Omit<StoreSettings, "id" | "updated_at" | "analytics_reset_at">
): Promise<StoreSettings> {
  return callBackendRpc<StoreSettings>("srv_update_store_settings", {
    p_payload: input,
  });
}

export async function setContactMessageRead(
  id: string,
  isRead: boolean
): Promise<ContactMessage> {
  return callBackendRpc<ContactMessage>("srv_update_contact_message", {
    p_id: id,
    p_is_read: isRead,
  });
}

export async function deleteContactMessage(id: string): Promise<void> {
  await callBackendRpc("srv_delete_contact_message", { p_id: id });
}

