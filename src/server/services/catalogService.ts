import type {
  CatalogPayload,
  Category,
  FaqItem,
  HeroSlide,
  Product,
  ProductImage,
  StoreSettings,
} from "@/lib/types";
import { callBackendRpc, createPublicSupabaseClient } from "@/server/db/supabaseServer";

const DEFAULT_SETTINGS: StoreSettings = {
  id: 1,
  store_name: "Tienda Deportiva JJ",
  city: "Tunja, Boyacá",
  store_address: "Tunja, Boyacá — Atención presencial y domicilios",
  announcement_bar_text:
    "TIENDA FÍSICA EN TUNJA • ROPA DEPORTIVA & URBAN OVERSIZE • CONSULTA POR WHATSAPP",
  whatsapp_number: "573100000000",
  whatsapp_default_message:
    "Hola Tienda Deportiva JJ Tunja, quiero consultar por prendas del catálogo.",
  social_links: [],
  maps_url: "",
  maps_embed_url: "",
  updated_at: new Date().toISOString(),
};

export async function getPublicCatalog(): Promise<CatalogPayload> {
  const supabase = createPublicSupabaseClient();

  const [
    settingsRes,
    slidesRes,
    categoriesRes,
    productsRes,
    imagesRes,
    faqsRes,
  ] = await Promise.all([
    supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
    supabase
      .from("hero_slides")
      .select("*")
      .eq("is_active", true)
      .is("deleted_at", null)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .is("deleted_at", null)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .is("deleted_at", null)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("product_images")
      .select("*")
      .is("deleted_at", null)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("faqs")
      .select("*")
      .eq("is_active", true)
      .is("deleted_at", null)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);

  const rawSettings = settingsRes.data as StoreSettings | null;
  const settings: StoreSettings = rawSettings
    ? {
        ...rawSettings,
        social_links: Array.isArray(rawSettings.social_links)
          ? rawSettings.social_links
          : [],
        maps_url: rawSettings.maps_url ?? "",
        maps_embed_url: rawSettings.maps_embed_url ?? "",
      }
    : DEFAULT_SETTINGS;
  const heroSlides = (slidesRes.data as HeroSlide[] | null) ?? [];
  const categories = (categoriesRes.data as Category[] | null) ?? [];
  const rawProducts = (productsRes.data as Omit<Product, "images">[] | null) ?? [];
  const rawImages = (imagesRes.data as ProductImage[] | null) ?? [];
  const faqs = (faqsRes.data as FaqItem[] | null) ?? [];

  const imagesByProduct = new Map<string, ProductImage[]>();
  for (const img of rawImages) {
    const bucket = imagesByProduct.get(img.product_id);
    if (bucket) {
      bucket.push(img);
    } else {
      imagesByProduct.set(img.product_id, [img]);
    }
  }

  const allProducts: Product[] = rawProducts.map((product) => ({
    ...product,
    images: imagesByProduct.get(product.id) ?? [],
  }));

  const productsByCategory = new Map<string, Product[]>();
  for (const product of allProducts) {
    const bucket = productsByCategory.get(product.category_id);
    if (bucket) {
      bucket.push(product);
    } else {
      productsByCategory.set(product.category_id, [product]);
    }
  }

  const sections = categories
    .map((category) => ({
      category,
      products: productsByCategory.get(category.id) ?? [],
    }))
    .filter((section) => section.products.length > 0);

  return {
    settings,
    heroSlides,
    categories,
    sections,
    allProducts,
    faqs,
  };
}

export async function createContactMessage(input: {
  name: string;
  email: string;
  phone: string;
  comment: string;
}) {
  return callBackendRpc("srv_create_contact_message", {
    p_name: input.name,
    p_email: input.email,
    p_phone: input.phone,
    p_comment: input.comment,
  });
}

