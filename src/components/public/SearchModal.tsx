"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { formatCOP } from "@/lib/format";
import type { Category, Product } from "@/lib/types";

interface SearchModalProps {
  open: boolean;
  products: Product[];
  categories: Category[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export default function SearchModal({
  open,
  products,
  categories,
  onClose,
  onSelectProduct,
}: SearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) map.set(c.id, c.name);
    return map;
  }, [categories]);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return products.slice(0, 8);
    return products.filter((p) => {
      const catName = (categoryNameById.get(p.category_id) ?? "").toLowerCase();
      return (
        p.name.toLowerCase().includes(normalized) ||
        p.description.toLowerCase().includes(normalized) ||
        catName.includes(normalized)
      );
    });
  }, [query, products, categoryNameById]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-start justify-center pt-16 sm:pt-20 px-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Buscar en catálogo"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-white border border-neutral-200 shadow-2xl overflow-hidden max-h-[80dvh] flex flex-col"
      >
        <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-neutral-200">
          <Search className="w-5 h-5 text-neutral-500 shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar camisetas, hoodies, joggers, conjuntos..."
            className="flex-1 text-base sm:text-sm text-black placeholder:text-neutral-400 focus:outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar buscador"
            className="p-2 text-neutral-500 hover:text-black transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-5">
          {results.length === 0 ? (
            <p className="py-10 text-center text-sm text-neutral-500">
              No encontramos prendas que coincidan con “{query}”.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {results.map((product) => {
                const thumb = product.images[0]?.image_url;
                const hasPromo =
                  product.sale_price !== null &&
                  product.sale_price < product.regular_price;

                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct(product);
                    }}
                    className="text-left group"
                  >
                    <div className="aspect-[4/5] w-full bg-[#EAEAEA] overflow-hidden">
                      {thumb && (
                        <img
                          src={thumb}
                          alt={product.name}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                    </div>
                    <p className="mt-2 text-xs font-medium text-neutral-900 line-clamp-1">
                      {product.name}
                    </p>
                    <p className="text-xs font-semibold text-black">
                      {formatCOP(product.regular_price)}
                    </p>
                    {hasPromo && product.sale_price !== null && (
                      <p className="text-[11px] font-medium text-emerald-800">
                        {formatCOP(product.sale_price)} · 3+ / outfit
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

