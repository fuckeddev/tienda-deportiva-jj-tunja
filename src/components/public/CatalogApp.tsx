"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  calculateOutfitSummary,
  makeOutfitKey,
  MAX_QTY_PER_LINE,
  MAX_TOTAL_OUTFIT_UNITS,
  OUTFIT_STORAGE_KEY,
  type StoredOutfitEntry,
} from "@/lib/outfit";
import type { CatalogPayload, Product } from "@/lib/types";
import AnnouncementBar from "./AnnouncementBar";
import CategorySection from "./CategorySection";
import ContactSection from "./ContactSection";
import FaqAccordion from "./FaqAccordion";
import FloatingWhatsApp from "./FloatingWhatsApp";
import HeroCarousel from "./HeroCarousel";
import OutfitDrawer from "./OutfitDrawer";
import OutfitFloatingBar from "./OutfitFloatingBar";
import ProductDetailModal from "./ProductDetailModal";
import SearchModal from "./SearchModal";
import { SocialIcon } from "./SocialIcons";
import StickyHeader from "./StickyHeader";
import StoreFooter from "./StoreFooter";
import StoreLocationSection from "./StoreLocationSection";

interface CatalogAppProps {
  initialData: CatalogPayload;
}

export default function CatalogApp({ initialData }: CatalogAppProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [outfitEntries, setOutfitEntries] = useState<StoredOutfitEntry[]>([]);
  const [outfitHydrated, setOutfitHydrated] = useState(false);
  const [outfitOpen, setOutfitOpen] = useState(false);

  const { settings, heroSlides, categories, sections, allProducts, faqs } =
    initialData;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(OUTFIT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (item): item is StoredOutfitEntry =>
              Boolean(item) &&
              typeof item.productId === "string" &&
              (item.size === null || typeof item.size === "string") &&
              typeof item.quantity === "number" &&
              item.quantity > 0
          );
          setOutfitEntries(valid);
        }
      }
    } catch {
      // Ignore invalid localStorage state
    } finally {
      setOutfitHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!outfitHydrated) return;
    try {
      window.localStorage.setItem(
        OUTFIT_STORAGE_KEY,
        JSON.stringify(outfitEntries)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [outfitEntries, outfitHydrated]);

  const outfitSummary = useMemo(
    () => calculateOutfitSummary(outfitEntries, allProducts),
    [outfitEntries, allProducts]
  );

  const handleAddToOutfit = useCallback(
    (product: Product, size: string | null) => {
      if (product.availability_status === "sold_out") return;
      setOutfitEntries((prev) => {
        const currentTotal = prev.reduce((acc, e) => acc + e.quantity, 0);
        if (currentTotal >= MAX_TOTAL_OUTFIT_UNITS) return prev;
        const normalizedSize = size && size.trim() ? size.trim() : null;
        const idx = prev.findIndex(
          (e) => e.productId === product.id && (e.size ?? null) === normalizedSize
        );
        if (idx >= 0) {
          if (prev[idx].quantity >= MAX_QTY_PER_LINE) return prev;
          return prev.map((entry, i) =>
            i === idx ? { ...entry, quantity: entry.quantity + 1 } : entry
          );
        }
        return [
          ...prev,
          { productId: product.id, size: normalizedSize, quantity: 1 },
        ];
      });
    },
    []
  );

  const handleUpdateOutfitQty = useCallback((key: string, delta: number) => {
    setOutfitEntries((prev) => {
      const currentTotal = prev.reduce((acc, e) => acc + e.quantity, 0);
      if (delta > 0 && currentTotal + delta > MAX_TOTAL_OUTFIT_UNITS) {
        return prev;
      }
      const next: StoredOutfitEntry[] = [];
      for (const entry of prev) {
        if (makeOutfitKey(entry.productId, entry.size ?? null) === key) {
          const updatedQty = Math.min(MAX_QTY_PER_LINE, entry.quantity + delta);
          if (updatedQty > 0) {
            next.push({ ...entry, quantity: updatedQty });
          }
        } else {
          next.push(entry);
        }
      }
      return next;
    });
  }, []);

  const handleRemoveOutfitLine = useCallback((key: string) => {
    setOutfitEntries((prev) =>
      prev.filter(
        (entry) => makeOutfitKey(entry.productId, entry.size ?? null) !== key
      )
    );
  }, []);

  const handleClearOutfit = useCallback(() => {
    setOutfitEntries([]);
    setOutfitOpen(false);
  }, []);

  const handleOpenOutfitFromModal = useCallback(() => {
    setSelectedProduct(null);
    setOutfitOpen(true);
  }, []);

  const handleSelectProductFromDrawer = useCallback((product: Product) => {
    setOutfitOpen(false);
    setSelectedProduct(product);
  }, []);

  return (
    <div className="min-h-screen bg-white text-black flex flex-col">
      <AnnouncementBar text={settings.announcement_bar_text} />

      <StickyHeader
        storeName={settings.store_name}
        city={settings.city}
        categories={categories}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main className="flex-1">
        <HeroCarousel slides={heroSlides} />

        {sections.length > 0 ? (
          sections.map((section) => (
            <CategorySection
              key={section.category.id}
              section={section}
              onSelectProduct={setSelectedProduct}
            />
          ))
        ) : (
          <section className="py-20 px-4 text-center">
            <p className="text-sm text-neutral-500">
              Pronto publicaremos nuestras nuevas referencias deportivas y urbanas en Tunja.
            </p>
          </section>
        )}

        {(settings.social_links ?? []).length > 0 && (
          <section className="py-12 sm:py-14 bg-white border-t border-neutral-100">
            <div className="mx-auto max-w-2xl px-4 sm:px-6 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500 mb-4">
                Síguenos en redes
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {settings.social_links.map((item, idx) => (
                  <a
                    key={`${item.platform}-${idx}`}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-neutral-300 hover:border-black hover:bg-black hover:text-white px-4 py-2 text-xs font-medium text-neutral-900 rounded-sm transition"
                  >
                    <SocialIcon platform={item.platform} className="w-4 h-4" />
                    <span>{item.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}

        <StoreLocationSection settings={settings} />

        <FaqAccordion faqs={faqs} />

        <ContactSection />
      </main>

      <StoreFooter settings={settings} categories={categories} />

      <FloatingWhatsApp
        phoneNumber={settings.whatsapp_number}
        defaultMessage={settings.whatsapp_default_message}
      />

      <OutfitFloatingBar
        summary={outfitSummary}
        hidden={outfitOpen || selectedProduct !== null || searchOpen}
        onOpen={() => setOutfitOpen(true)}
      />

      <SearchModal
        open={searchOpen}
        products={allProducts}
        categories={categories}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={setSelectedProduct}
      />

      <ProductDetailModal
        product={selectedProduct}
        whatsappNumber={settings.whatsapp_number}
        outfitSummary={outfitSummary}
        onAddToOutfit={handleAddToOutfit}
        onUpdateOutfitQty={handleUpdateOutfitQty}
        onOpenOutfitDrawer={handleOpenOutfitFromModal}
        onClose={() => setSelectedProduct(null)}
      />

      <OutfitDrawer
        open={outfitOpen}
        summary={outfitSummary}
        allProducts={allProducts}
        whatsappNumber={settings.whatsapp_number}
        onClose={() => setOutfitOpen(false)}
        onUpdateQty={handleUpdateOutfitQty}
        onRemoveLine={handleRemoveOutfitLine}
        onClear={handleClearOutfit}
        onQuickAdd={(product) => handleAddToOutfit(product, null)}
        onSelectProduct={handleSelectProductFromDrawer}
      />
    </div>
  );
}

