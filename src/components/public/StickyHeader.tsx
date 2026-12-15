"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import type { Category } from "@/lib/types";

interface StickyHeaderProps {
  storeName: string;
  city: string;
  categories: Category[];
  onOpenSearch: () => void;
}

export default function StickyHeader({
  storeName,
  city,
  categories,
  onOpenSearch,
}: StickyHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-black text-white border-b border-white/15">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        {/* Left: Mobile drawer trigger + Desktop clean nav */}
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center p-2 -ml-2 text-white hover:opacity-75 transition"
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-center gap-5 text-[13px] font-medium text-white/85"
          >
            <a href="#inicio" className="hover:text-white transition whitespace-nowrap">
              Inicio
            </a>
            {categories.slice(0, 5).map((cat) => (
              <a
                key={cat.id}
                href={`#categoria-${cat.slug}`}
                className="hover:text-white transition whitespace-nowrap"
              >
                {cat.name}
              </a>
            ))}
            <a href="#contacto" className="hover:text-white transition whitespace-nowrap">
              Contacto
            </a>
          </nav>
        </div>

        {/* Center: Brand Logo */}
        <a
          href="#inicio"
          className="text-center flex flex-col items-center justify-center leading-none group"
        >
          <span className="text-sm sm:text-base font-extrabold tracking-[0.14em] uppercase text-white">
            {storeName}
          </span>
          <span className="text-[9px] font-medium tracking-[0.26em] uppercase text-white/60 mt-1">
            {city}
          </span>
        </a>

        {/* Right: Search & Discreet Private Access icon (no cart icon) */}
        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center justify-center p-2 text-white hover:opacity-75 transition"
            aria-label="Buscar prendas"
            title="Buscar en el catálogo"
          >
            <Search className="w-5 h-5 stroke-[1.75]" />
          </button>

          <Link
            href="/acceso"
            className="inline-flex items-center justify-center p-2 -mr-2 text-white/40 hover:text-white/75 transition"
            aria-label="Acceso privado"
          >
            <span
              aria-hidden="true"
              className="inline-flex flex-col items-center justify-center gap-[3px] w-5 h-5 rounded-[3px] border border-current"
            >
              <span className="w-2.5 h-[1.5px] bg-current rounded-full" />
              <span className="w-2.5 h-[1.5px] bg-current rounded-full" />
              <span className="w-2.5 h-[1.5px] bg-current rounded-full" />
            </span>
          </Link>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/15 bg-black px-5 py-4 space-y-2">
          <a
            href="#inicio"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-medium text-white/90 hover:text-white border-b border-white/10"
          >
            Inicio
          </a>
          {categories.map((cat) => (
            <a
              key={cat.id}
              href={`#categoria-${cat.slug}`}
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between py-2 text-sm font-medium text-white/90 hover:text-white border-b border-white/10"
            >
              <span>{cat.name}</span>
              {cat.show_badge && cat.badge_text && (
                <span className="rounded-full bg-emerald-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-900">
                  {cat.badge_text}
                </span>
              )}
            </a>
          ))}
          <a
            href="#preguntas-frecuentes"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-medium text-white/90 hover:text-white border-b border-white/10"
          >
            Preguntas frecuentes
          </a>
          <a
            href="#contacto"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-medium text-white/90 hover:text-white"
          >
            Contacto
          </a>
        </div>
      )}
    </header>
  );
}

