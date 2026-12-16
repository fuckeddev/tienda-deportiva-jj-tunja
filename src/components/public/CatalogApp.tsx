"use client";

import { useState } from "react";
import type { CatalogPayload, Product } from "@/lib/types";
import AnnouncementBar from "./AnnouncementBar";
import CategorySection from "./CategorySection";
import ContactSection from "./ContactSection";
import FaqAccordion from "./FaqAccordion";
import FloatingWhatsApp from "./FloatingWhatsApp";
import HeroCarousel from "./HeroCarousel";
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

  const { settings, heroSlides, categories, sections, allProducts, faqs } =
    initialData;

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
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}

