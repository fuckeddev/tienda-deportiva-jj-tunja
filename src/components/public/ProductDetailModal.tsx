"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, MessageCircle, X } from "lucide-react";
import { buildWhatsAppProductUrl, formatCOP } from "@/lib/format";
import type { Product } from "@/lib/types";

interface ProductDetailModalProps {
  product: Product | null;
  whatsappNumber: string;
  onClose: () => void;
}

export default function ProductDetailModal({
  product,
  whatsappNumber,
  onClose,
}: ProductDetailModalProps) {
  const [imageIdx, setImageIdx] = useState(0);

  useEffect(() => {
    setImageIdx(0);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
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
  }, [product, onClose]);

  if (!product) return null;

  const images = product.images ?? [];
  const total = images.length;
  const safeIdx = total > 0 ? imageIdx % total : 0;
  const currentImg = images[safeIdx];

  const hasOffer =
    product.sale_price !== null && product.sale_price < product.regular_price;
  const isSoldOut = product.availability_status === "sold_out";
  const whatsappUrl = buildWhatsAppProductUrl(whatsappNumber, product);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full h-full sm:h-auto sm:max-h-[90dvh] sm:max-w-4xl bg-white overflow-y-auto grid grid-cols-1 md:grid-cols-2 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar vista de prenda"
          className="absolute right-3 top-3 z-20 h-10 w-10 rounded-full bg-white/95 hover:bg-black text-black hover:text-white flex items-center justify-center border border-neutral-200 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Photo Gallery */}
        <div className="bg-[#EAEAEA] flex flex-col justify-between">
          <div className="relative aspect-[4/5] w-full overflow-hidden">
            {currentImg ? (
              <img
                src={currentImg.image_url}
                alt={currentImg.alt_text || product.name}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-xs uppercase tracking-widest text-neutral-400">
                Sin fotografía
              </div>
            )}

            {hasOffer && (
              <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1 text-xs font-medium text-black shadow-sm">
                3+ prendas / Outfit
              </span>
            )}

            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setImageIdx((p) => (p === 0 ? total - 1 : p - 1))
                  }
                  aria-label="Imagen anterior"
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 hover:bg-white text-black flex items-center justify-center shadow-sm transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setImageIdx((p) => (p + 1) % total)}
                  aria-label="Imagen siguiente"
                  className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 hover:bg-white text-black flex items-center justify-center shadow-sm transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {total > 1 && (
            <div className="flex items-center gap-2 p-3 bg-white border-t border-neutral-100 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setImageIdx(idx)}
                  className={`h-16 w-14 shrink-0 overflow-hidden bg-[#EAEAEA] border transition ${
                    idx === safeIdx ? "border-black" : "border-transparent opacity-65 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img.image_url}
                    alt={img.alt_text || `${product.name} ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info & Direct WhatsApp Action */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                  isSoldOut
                    ? "bg-neutral-200 text-neutral-700"
                    : "bg-emerald-100 text-emerald-900"
                }`}
              >
                {isSoldOut ? "Agotado temporalmente" : "Disponible en tienda"}
              </span>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-black">
                {product.name}
              </h2>

              <div className="mt-2.5 space-y-2">
                <p className="text-xl font-bold text-black">
                  {formatCOP(product.regular_price)}
                </p>
                {hasOffer && product.sale_price !== null && (
                  <div className="rounded border border-emerald-200 bg-emerald-50/70 px-3 py-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-900">
                      Precio después de 3 prendas u outfit completo
                    </p>
                    <p className="text-base font-bold text-emerald-950 mt-0.5">
                      {formatCOP(product.sale_price)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Informative Sizes */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                  Tallas de referencia (informativo)
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <span
                      key={size}
                      className="inline-flex items-center justify-center border border-neutral-300 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-900"
                    >
                      {size}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            {product.description && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                  Detalle de la prenda
                </p>
                <p className="text-sm text-neutral-700 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-neutral-100 space-y-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] bg-black hover:bg-neutral-800 text-white px-6 py-3.5 text-sm font-semibold flex items-center justify-center gap-2.5 transition"
            >
              <MessageCircle className="w-4 h-4" />
              Preguntar por WhatsApp
            </a>
            <p className="text-[11px] text-neutral-500 text-center">
              Catálogo informativo — confirma talla y existencias físicas en Tunja por WhatsApp.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

