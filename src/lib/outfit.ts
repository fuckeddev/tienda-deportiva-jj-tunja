import { formatCOP, normalizeWhatsAppDigits } from "./format";
import type { Product } from "./types";

export const OUTFIT_MIN_ITEMS = 3;
export const OUTFIT_STORAGE_KEY = "jj_tunja_outfit_quote_v1";
export const MAX_QTY_PER_LINE = 20;
export const MAX_TOTAL_OUTFIT_UNITS = 30;

export interface StoredOutfitEntry {
  productId: string;
  size: string | null;
  quantity: number;
}

export interface OutfitLineItem {
  key: string;
  product: Product;
  size: string | null;
  quantity: number;
  hasSpecialPrice: boolean;
  unitRegularPrice: number;
  unitOutfitPrice: number;
  appliedUnitPrice: number;
  lineRegularTotal: number;
  lineOutfitTotal: number;
  lineAppliedTotal: number;
}

export interface OutfitSummary {
  lines: OutfitLineItem[];
  totalUnits: number;
  discountUnlocked: boolean;
  remainingForDiscount: number;
  regularTotal: number;
  potentialOutfitTotal: number;
  finalTotal: number;
  potentialSavings: number;
  activeSavings: number;
}

export function makeOutfitKey(productId: string, size: string | null): string {
  return `${productId}::${size ?? ""}`;
}

export function hasOutfitPrice(
  product: Pick<Product, "regular_price" | "sale_price">
): boolean {
  return (
    product.sale_price !== null &&
    Number.isFinite(product.sale_price) &&
    product.sale_price < product.regular_price
  );
}

export function calculateOutfitSummary(
  entries: StoredOutfitEntry[],
  allProducts: Product[]
): OutfitSummary {
  const productMap = new Map<string, Product>();
  for (const product of allProducts) {
    productMap.set(product.id, product);
  }

  const rawLines: Array<{
    key: string;
    product: Product;
    size: string | null;
    quantity: number;
    hasSpecialPrice: boolean;
    unitRegularPrice: number;
    unitOutfitPrice: number;
  }> = [];

  let totalUnits = 0;

  for (const entry of entries) {
    if (!entry || typeof entry.productId !== "string") continue;
    const product = productMap.get(entry.productId);
    if (!product || product.availability_status === "sold_out") continue;

    const rawQty = Number.isFinite(entry.quantity) ? Math.floor(entry.quantity) : 0;
    if (rawQty <= 0) continue;

    const quantity = Math.min(MAX_QTY_PER_LINE, Math.max(1, rawQty));
    const size =
      typeof entry.size === "string" && entry.size.trim().length > 0
        ? entry.size.trim()
        : null;

    const special = hasOutfitPrice(product);
    const unitRegularPrice = product.regular_price;
    const unitOutfitPrice = special
      ? (product.sale_price as number)
      : product.regular_price;

    totalUnits += quantity;
    rawLines.push({
      key: makeOutfitKey(product.id, size),
      product,
      size,
      quantity,
      hasSpecialPrice: special,
      unitRegularPrice,
      unitOutfitPrice,
    });
  }

  const discountUnlocked = totalUnits >= OUTFIT_MIN_ITEMS;
  const remainingForDiscount = Math.max(0, OUTFIT_MIN_ITEMS - totalUnits);

  let regularTotal = 0;
  let potentialOutfitTotal = 0;

  const lines: OutfitLineItem[] = rawLines.map((item) => {
    const appliedUnitPrice = discountUnlocked
      ? item.unitOutfitPrice
      : item.unitRegularPrice;
    const lineRegularTotal = item.unitRegularPrice * item.quantity;
    const lineOutfitTotal = item.unitOutfitPrice * item.quantity;
    const lineAppliedTotal = appliedUnitPrice * item.quantity;

    regularTotal += lineRegularTotal;
    potentialOutfitTotal += lineOutfitTotal;

    return {
      key: item.key,
      product: item.product,
      size: item.size,
      quantity: item.quantity,
      hasSpecialPrice: item.hasSpecialPrice,
      unitRegularPrice: item.unitRegularPrice,
      unitOutfitPrice: item.unitOutfitPrice,
      appliedUnitPrice,
      lineRegularTotal,
      lineOutfitTotal,
      lineAppliedTotal,
    };
  });

  const finalTotal = discountUnlocked ? potentialOutfitTotal : regularTotal;
  const potentialSavings = Math.max(0, regularTotal - potentialOutfitTotal);
  const activeSavings = discountUnlocked ? potentialSavings : 0;

  return {
    lines,
    totalUnits,
    discountUnlocked,
    remainingForDiscount,
    regularTotal,
    potentialOutfitTotal,
    finalTotal,
    potentialSavings,
    activeSavings,
  };
}

export function buildWhatsAppOutfitUrl(
  whatsappNumber: string,
  summary: OutfitSummary
): string {
  const digits = normalizeWhatsAppDigits(whatsappNumber);

  if (summary.lines.length === 0) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(
      "Hola Tienda Deportiva JJ Tunja, quiero consultar para armar un outfit de 3 o más prendas."
    )}`;
  }

  const itemsText = summary.lines
    .map((line, index) => {
      const sizeLabel = line.size ? ` (Talla ${line.size})` : "";
      const qtyLabel = `x${line.quantity}`;
      const priceLabel = formatCOP(line.lineAppliedTotal);
      return `${index + 1}. ${line.product.name}${sizeLabel} ${qtyLabel} — ${priceLabel}`;
    })
    .join("\n");

  const summaryLines = [
    `Hola Tienda Deportiva JJ Tunja, armé esta cotización de ${summary.totalUnits} ${
      summary.totalUnits === 1 ? "prenda" : "prendas"
    } desde el catálogo:`,
    "",
    itemsText,
    "",
    `Subtotal regular: ${formatCOP(summary.regularTotal)}`,
  ];

  if (summary.discountUnlocked && summary.activeSavings > 0) {
    summaryLines.push(
      `Precio especial 3+ prendas / outfit: ${formatCOP(summary.finalTotal)}`
    );
    summaryLines.push(`Ahorro estimado: ${formatCOP(summary.activeSavings)}`);
  } else {
    summaryLines.push(`Total estimado: ${formatCOP(summary.finalTotal)}`);
  }

  summaryLines.push(
    "",
    "¿Me confirman disponibilidad y tallas en tienda?"
  );

  return `https://wa.me/${digits}?text=${encodeURIComponent(
    summaryLines.join("\n")
  )}`;
}
