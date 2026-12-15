import type { PublicCategorySection, Product } from "@/lib/types";
import ProductCard from "./ProductCard";

interface CategorySectionProps {
  section: PublicCategorySection;
  onSelectProduct: (product: Product) => void;
}

export default function CategorySection({
  section,
  onSelectProduct,
}: CategorySectionProps) {
  const { category, products } = section;

  return (
    <section
      id={`categoria-${category.slug}`}
      className="py-10 sm:py-14 border-b border-neutral-100 last:border-b-0"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-3 mb-7">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-black">
            {category.name}
          </h2>
          {category.show_badge && category.badge_text && (
            <span className="inline-flex items-center rounded-full bg-emerald-200 px-3 py-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-emerald-900">
              {category.badge_text}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
