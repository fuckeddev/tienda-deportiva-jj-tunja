export type AvailabilityStatus = "available" | "sold_out";
export type AdminRole = "ADMIN";

export interface AdminSessionUser {
  id: string;
  email: string;
  username: string;
  fullName: string;
  role: AdminRole;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  badge_text: string | null;
  show_badge: boolean;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  alt_text: string;
  sort_order: number;
  created_at: string;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  regular_price: number;
  sale_price: number | null;
  sizes: string[];
  availability_status: AvailabilityStatus;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  images: ProductImage[];
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  cta_text: string;
  cta_href: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  comment: string;
  is_read: boolean;
  created_at: string;
}

export type SocialPlatform =
  | "instagram"
  | "tiktok"
  | "facebook"
  | "youtube"
  | "x"
  | "threads"
  | "other";

export interface SocialLink {
  platform: SocialPlatform;
  label: string;
  url: string;
}

export interface StoreSettings {
  id: number;
  store_name: string;
  city: string;
  store_address: string;
  announcement_bar_text: string;
  whatsapp_number: string;
  whatsapp_default_message: string;
  social_links: SocialLink[];
  maps_url: string;
  maps_embed_url: string;
  analytics_reset_at?: string;
  updated_at: string;
}

export interface PublicCategorySection {
  category: Category;
  products: Product[];
}

export interface CatalogPayload {
  settings: StoreSettings;
  heroSlides: HeroSlide[];
  categories: Category[];
  sections: PublicCategorySection[];
  allProducts: Product[];
  faqs: FaqItem[];
}

export interface AdminOverviewPayload {
  categories: Category[];
  products: Product[];
  heroSlides: HeroSlide[];
  faqs: FaqItem[];
  storeSettings: StoreSettings;
  contactMessages: ContactMessage[];
}

export type AnalyticsRange = "since_reset" | "today" | "7d" | "30d";

export type AnalyticsEventType =
  | "pageview"
  | "product_view"
  | "whatsapp_product"
  | "whatsapp_outfit"
  | "whatsapp_floating";

export interface AnalyticsSummary {
  visitors: number;
  pageviews: number;
  product_views: number;
  whatsapp_clicks: number;
  whatsapp_product_clicks: number;
  whatsapp_outfit_clicks: number;
  whatsapp_floating_clicks: number;
}

export interface AnalyticsSeriesPoint {
  bucket_iso: string;
  visitors: number;
  pageviews: number;
  whatsapp_clicks: number;
}

export interface AnalyticsBreakdownRow {
  label: string;
  visitors: number;
  pageviews: number;
}

export interface AnalyticsLocationRow {
  country: string;
  city: string;
  visitors: number;
  pageviews: number;
}

export interface AnalyticsTopProductRow {
  product_name: string;
  views: number;
  whatsapp_clicks: number;
}

export interface AnalyticsRecentEvent {
  id: string;
  event_type: AnalyticsEventType;
  channel: string;
  device_type: "mobile" | "tablet" | "desktop";
  os_name: string;
  browser_name: string;
  country: string;
  city: string;
  product_name: string;
  created_at: string;
}

export interface AnalyticsDashboardPayload {
  range: AnalyticsRange;
  reset_at: string;
  window_start: string;
  generated_at: string;
  granularity: "hour" | "day";
  summary: AnalyticsSummary;
  series: AnalyticsSeriesPoint[];
  channels: AnalyticsBreakdownRow[];
  referrers: AnalyticsBreakdownRow[];
  devices: AnalyticsBreakdownRow[];
  operating_systems: AnalyticsBreakdownRow[];
  browsers: AnalyticsBreakdownRow[];
  locations: AnalyticsLocationRow[];
  top_products: AnalyticsTopProductRow[];
  recent_events: AnalyticsRecentEvent[];
}

