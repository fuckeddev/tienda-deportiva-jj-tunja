"use client";

import { useState, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { formatCOP } from "@/lib/format";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export default function ProductCard({ product, onSelect }: ProductCardProps) {
  const [imageIndex, setImageIndex] = useState(0);
  const images = product.images ?? [];
  const totalImages = images.length;
  const safeIdx = totalImages > 0 ? imageIndex % totalImages : 0;
  const activeImage = images[safeIdx];

  const hasOffer =
    product.sale_price !== null && product.sale_price < product.regular_price;
  const isSoldOut = product.availability_status === "sold_out";

  function handlePrevImage(e: MouseEvent) {
    e.stopPropagation();
    if (totalImages <= 1) return;
    setImageIndex((prev) => (prev === 0 ? totalImages - 1 : prev - 1));
  }

  function handleNextImage(e: MouseEvent) {
    e.stopPropagation();
    if (totalImages <= 1) return;
    setImageIndex((prev) => (prev + 1) % totalImages);
  }

  function handleQuickView(e: MouseEvent) {
    e.stopPropagation();
    onSelect(product);
  }

  return (
    <article
      onClick={() => onSelect(product)}
      className="group cursor-pointer flex flex-col"
    >
      {/* Vertical Studio Photo Container (#EAEAEA, no heavy border/shadow) */}
      <div className="relative w-full aspect-[4/5] bg-[#EAEAEA] overflow-hidden">
        {activeImage ? (
          <img
            src={activeImage.image_url}
            alt={activeImage.alt_text || product.name}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-xs font-medium uppercase tracking-widest text-neutral-400">
            Sin foto
          </div>
        )}

        {/* Sold out pill (subtle top-left) */}
        {isSoldOut && (
          <span className="absolute top-3 left-3 z-10 bg-black text-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider">
            Agotado
          </span>
        )}

        {/* Floating white "Oferta" pill (top-right) */}
        {hasOffer && (
          <span className="absolute top-3 right-3 z-10 rounded-full bg-white px-3 py-1 text-[11px] font-medium text-black shadow-sm">
            Oferta
          </span>
        )}

        {/* Hover left/right photo switcher arrows (front <-> back without leaving grid) */}
        {totalImages > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevImage}
              aria-label={`Foto anterior de ${product.name}`}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full bg-white/90 hover:bg-white text-black flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 shadow-sm"
            >
              <ChevronLeft className="w-4 h-4 stroke-[1.75]" />
            </button>
            <button
              type="button"
              onClick={handleNextImage}
              aria-label={`Siguiente foto de ${product.name}`}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full bg-white/90 hover:bg-white text-black flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 shadow-sm"
            >
              <ChevronRight className="w-4 h-4 stroke-[1.75]" />
            </button>

            {/* Subtle photo dots indicator */}
            <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              {images.map((img, idx) => (
                <span
                  key={img.id}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === safeIdx ? "w-4 bg-black" : "w-1.5 bg-black/30"
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {/* Quick View circular white magnifying glass button (bottom-right) */}
        <button
          type="button"
          onClick={handleQuickView}
          aria-label={`Ver detalle de ${product.name}`}
          className="absolute bottom-3 right-3 z-10 h-9 w-9 rounded-full bg-white hover:bg-black text-black hover:text-white flex items-center justify-center shadow-sm opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200"
        >
          <Search className="w-4 h-4 stroke-[1.75]" />
        </button>
      </div>

      {/* Product Info (left-aligned below image) */}
      <div className="mt-3 text-left">
        <h3 className="text-sm font-normal text-neutral-900 leading-snug line-clamp-2">
          {product.name}
        </h3>

        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          {hasOffer && product.sale_price !== null ? (
            <>
              <span className="text-sm font-semibold text-black">
                {formatCOP(product.sale_price)}
              </span>
              <span className="text-xs font-normal text-neutral-400 line-through">
                {formatCOP(product.regular_price)}
              </span>
            </>
          ) : (
            <span className="text-sm font-semibold text-black">
              {formatCOP(product.regular_price)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
