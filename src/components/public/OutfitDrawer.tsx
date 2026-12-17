"use client";

import { useEffect, useMemo } from "react";
import { Layers, MessageCircle, Minus, Plus, Trash2, X } from "lucide-react";
import { trackStoreEvent } from "@/lib/analyticsClient";
import { formatCOP } from "@/lib/format";
import {
  buildWhatsAppOutfitUrl,
  hasOutfitPrice,
  OUTFIT_MIN_ITEMS,
  type OutfitSummary,
} from "@/lib/outfit";
import type { Product } from "@/lib/types";

interface OutfitDrawerProps {
  open: boolean;
  summary: OutfitSummary;
  allProducts: Product[];
  whatsappNumber: string;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveLine: (key: string) => void;
  onClear: () => void;
  onQuickAdd: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

export default function OutfitDrawer({
  open,
  summary,
  allProducts,
  whatsappNumber,
  onClose,
  onUpdateQty,
  onRemoveLine,
  onClear,
  onQuickAdd,
  onSelectProduct,
}: OutfitDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const suggestions = useMemo(() => {
    if (summary.totalUnits === 0 || summary.discountUnlocked) return [];
    const selectedIds = new Set(summary.lines.map((line) => line.product.id));
    return allProducts
      .filter(
        (p) =>
          p.availability_status !== "sold_out" &&
          hasOutfitPrice(p) &&
          !selectedIds.has(p.id)
      )
      .slice(0, 3);
  }, [allProducts, summary.discountUnlocked, summary.lines, summary.totalUnits]);

  if (!open) return null;

  const progressPct = Math.min(
    100,
    Math.round((summary.totalUnits / OUTFIT_MIN_ITEMS) * 100)
  );
  const whatsappUrl = buildWhatsAppOutfitUrl(whatsappNumber, summary);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Cotizador de outfit"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full sm:max-w-md h-full bg-white flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-neutral-200 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-black" />
              <h2 className="text-base font-bold tracking-tight text-black">
                Tu cotización de outfit
              </h2>
            </div>
            <p className="text-[11px] text-neutral-500 mt-0.5">
              Simulador informativo — no es compra en línea
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar cotizador de outfit"
            className="h-9 w-9 rounded-full border border-neutral-200 hover:bg-black hover:text-white flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress / Discount Banner */}
        <div className="px-5 py-3.5 border-b border-neutral-200 bg-neutral-50 space-y-2.5">
          <div className="h-1.5 w-full bg-neutral-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                summary.discountUnlocked ? "bg-emerald-600" : "bg-black"
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {!summary.discountUnlocked ? (
            <div className="space-y-1">
              <p className="text-xs font-medium text-neutral-900">
                {summary.remainingForDiscount === 1
                  ? "Te falta 1 prenda para activar el precio especial (3+ prendas u outfit completo)."
                  : `Te faltan ${summary.remainingForDiscount} prendas para activar el precio especial (3+ prendas u outfit completo).`}
              </p>
              {summary.potentialSavings > 0 && (
                <p className="text-[11px] font-medium text-emerald-800">
                  Con 3+ prendas estas piezas bajarían a{" "}
                  <span className="font-bold">
                    {formatCOP(summary.potentialOutfitTotal)}
                  </span>{" "}
                  (ahorras {formatCOP(summary.potentialSavings)}).
                </p>
              )}
            </div>
          ) : (
            <div className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 space-y-0.5">
              <p className="text-xs font-bold text-emerald-950">
                ¡Precio especial 3+ prendas / outfit activado!
              </p>
              {summary.activeSavings > 0 && (
                <p className="text-[11px] font-medium text-emerald-900">
                  Estás ahorrando {formatCOP(summary.activeSavings)} en tu pedido.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {summary.lines.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-medium text-neutral-800">
                Aún no has sumado prendas a tu outfit.
              </p>
              <p className="text-xs text-neutral-500">
                Abre cualquier prenda con precio de outfit y súmala para calcular cuánto te sale el conjunto.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-200">
              {summary.lines.map((line) => {
                const thumb = line.product.images[0]?.image_url;
                const showDiscounted =
                  summary.discountUnlocked && line.hasSpecialPrice;

                return (
                  <div
                    key={line.key}
                    className="py-3.5 first:pt-0 flex items-start gap-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProduct(line.product)}
                      className="w-16 h-20 bg-[#EAEAEA] shrink-0 overflow-hidden"
                      aria-label={`Ver ${line.product.name}`}
                    >
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={line.product.name}
                          className="w-full h-full object-cover object-center"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-neutral-400 uppercase">
                          Foto
                        </div>
                      )}
                    </button>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(line.product)}
                        className="text-left text-sm font-semibold text-black hover:underline line-clamp-2"
                      >
                        {line.product.name}
                      </button>

                      {line.size && (
                        <span className="inline-flex items-center border border-neutral-300 bg-neutral-50 px-2 py-0.5 text-[10px] font-medium text-neutral-800">
                          Talla: {line.size}
                        </span>
                      )}

                      <div>
                        {showDiscounted ? (
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="text-sm font-bold text-emerald-900">
                              {formatCOP(line.unitOutfitPrice)}
                            </span>
                            <span className="text-xs text-neutral-400 line-through">
                              {formatCOP(line.unitRegularPrice)}
                            </span>
                          </div>
                        ) : (
                          <div className="space-y-0.5">
                            <span className="block text-sm font-bold text-black">
                              {formatCOP(line.unitRegularPrice)}
                            </span>
                            {line.hasSpecialPrice && (
                              <span className="block text-[11px] font-medium text-emerald-800">
                                En 3+: {formatCOP(line.unitOutfitPrice)}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="pt-1 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-neutral-300">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(line.key, -1)}
                            aria-label={`Quitar una unidad de ${line.product.name}`}
                            className="h-7 w-7 flex items-center justify-center hover:bg-neutral-100 text-black transition"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold text-black">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(line.key, 1)}
                            aria-label={`Sumar una unidad de ${line.product.name}`}
                            className="h-7 w-7 flex items-center justify-center hover:bg-neutral-100 text-black transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveLine(line.key)}
                          aria-label={`Eliminar ${line.product.name} de la cotización`}
                          className="p-1.5 text-neutral-400 hover:text-red-600 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Suggestions */}
          {suggestions.length > 0 && (
            <div className="pt-4 border-t border-neutral-200 space-y-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-black">
                  Completa tu outfit
                </h3>
                <p className="text-[11px] text-neutral-500">
                  Suma otras referencias con descuento por 3+ prendas:
                </p>
              </div>

              <div className="space-y-2.5">
                {suggestions.map((item) => {
                  const thumb = item.images[0]?.image_url;
                  return (
                    <div
                      key={item.id}
                      className="border border-neutral-200 p-2.5 flex items-center gap-3 bg-neutral-50/70"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectProduct(item)}
                        className="w-12 h-14 bg-[#EAEAEA] shrink-0 overflow-hidden"
                        aria-label={`Ver ${item.name}`}
                      >
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={item.name}
                            className="w-full h-full object-cover object-center"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[9px] text-neutral-400 uppercase">
                            Foto
                          </div>
                        )}
                      </button>

                      <div className="flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(item)}
                          className="text-left text-xs font-semibold text-black hover:underline line-clamp-1"
                        >
                          {item.name}
                        </button>
                        <div className="mt-0.5 flex flex-wrap items-baseline gap-1.5 text-[11px]">
                          <span className="text-neutral-500">
                            {formatCOP(item.regular_price)}
                          </span>
                          {item.sale_price !== null && (
                            <span className="font-semibold text-emerald-800">
                              · 3+: {formatCOP(item.sale_price)}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onQuickAdd(item)}
                        className="shrink-0 bg-black hover:bg-neutral-800 text-white px-2.5 py-1.5 text-[11px] font-semibold inline-flex items-center gap-1 transition"
                      >
                        <Plus className="w-3 h-3" />
                        Sumar
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="px-5 py-4 border-t border-neutral-200 bg-white space-y-3">
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-neutral-600">
              <span>Subtotal regular</span>
              <span>{formatCOP(summary.regularTotal)}</span>
            </div>

            {summary.discountUnlocked && summary.activeSavings > 0 && (
              <div className="flex items-center justify-between font-medium text-emerald-800">
                <span>Descuento 3+ prendas / outfit</span>
                <span>-{formatCOP(summary.activeSavings)}</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-1.5 border-t border-neutral-100 text-sm font-bold text-black">
              <span>Total estimado del pedido</span>
              <span>{formatCOP(summary.finalTotal)}</span>
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (summary.lines.length > 0) {
                const summaryLabel = summary.lines
                  .map((l) => `${l.quantity}x ${l.product.name}`)
                  .join(", ")
                  .slice(0, 150);
                trackStoreEvent("whatsapp_outfit", {
                  productName: summaryLabel,
                });
              }
            }}
            className={`w-full min-h-[46px] px-5 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition ${
              summary.lines.length > 0
                ? "bg-black hover:bg-neutral-800 text-white"
                : "bg-neutral-200 text-neutral-500 pointer-events-none"
            }`}
            aria-disabled={summary.lines.length === 0}
          >
            <MessageCircle className="w-4 h-4" />
            Consultar este pedido por WhatsApp
          </a>

          <div className="flex items-center justify-between text-xs pt-0.5">
            <button
              type="button"
              onClick={onClose}
              className="text-neutral-600 hover:text-black font-medium transition"
            >
              Seguir viendo catálogo
            </button>
            {summary.lines.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="text-neutral-500 hover:text-red-600 font-medium transition"
              >
                Limpiar lista
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
