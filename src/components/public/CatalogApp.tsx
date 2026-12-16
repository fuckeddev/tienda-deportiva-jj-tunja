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
import StickyHeader from "./StickyHeader";
import StoreFooter from "./StoreFooter";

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

        <FaqAccordion faqs={faqs} />

        <ContactSection socialLinks={settings.social_links ?? []} />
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

