import type { Product } from "./types";

export function formatCOP(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  const formatted = new Intl.NumberFormat("es-CO", {
    maximumFractionDigits: 0,
  }).format(safe);
  return `$${formatted} COP`;
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export function normalizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits || "573100000000";
}

export function buildWhatsAppProductUrl(
  whatsappNumber: string,
  product: Pick<Product, "name" | "regular_price" | "sale_price">
): string {
  const digits = normalizeWhatsAppDigits(whatsappNumber);
  const effectivePrice =
    product.sale_price !== null && product.sale_price < product.regular_price
      ? product.sale_price
      : product.regular_price;

  const priceText = formatCOP(effectivePrice);
  const offerNote =
    product.sale_price !== null && product.sale_price < product.regular_price
      ? ` (precio oferta, antes ${formatCOP(product.regular_price)})`
      : "";

  const message = `Hola Tienda Deportiva JJ Tunja, me interesa la prenda "${product.name}" con precio ${priceText}${offerNote}. ¿Qué tallas tienen disponibles?`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppStoreUrl(
  whatsappNumber: string,
  defaultMessage?: string
): string {
  const digits = normalizeWhatsAppDigits(whatsappNumber);
  const text =
    defaultMessage?.trim() ||
    "Hola Tienda Deportiva JJ Tunja, quiero consultar por prendas del catálogo.";
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
