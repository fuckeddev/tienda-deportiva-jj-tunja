import Link from "next/link";
import type { Category, StoreSettings } from "@/lib/types";
import { SocialIcon } from "./SocialIcons";

interface StoreFooterProps {
  settings: StoreSettings;
  categories: Category[];
}

export default function StoreFooter({ settings, categories }: StoreFooterProps) {
  return (
    <footer className="bg-black text-white border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-3 gap-8">
        <div>
          <p className="text-sm font-extrabold tracking-[0.16em] uppercase">
            {settings.store_name}
          </p>
          <p className="mt-2 text-xs text-white/65 leading-relaxed">
            {settings.store_address}
          </p>
          <p className="mt-1 text-xs text-white/65">{settings.city}</p>

          {(settings.social_links ?? []).length > 0 && (
            <div className="mt-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50 mb-2.5">
                Síguenos
              </p>
              <div className="flex flex-wrap gap-2">
                {settings.social_links.map((item, idx) => (
                  <a
                    key={`${item.platform}-${idx}`}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-white/25 hover:border-white hover:bg-white hover:text-black px-2.5 py-1.5 text-xs text-white/85 transition"
                  >
                    <SocialIcon platform={item.platform} className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50 mb-3">
            Categorías
          </p>
          <ul className="space-y-1.5 text-xs text-white/80">
            {categories.map((cat) => (
              <li key={cat.id}>
                <a
                  href={`#categoria-${cat.slug}`}
                  className="hover:text-white transition"
                >
                  {cat.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50 mb-3">
            Atención e información
          </p>
          <ul className="space-y-1.5 text-xs text-white/80">
            <li>
              <a href="#preguntas-frecuentes" className="hover:text-white transition">
                Preguntas frecuentes
              </a>
            </li>
            <li>
              <a href="#contacto" className="hover:text-white transition">
                Contáctanos
              </a>
            </li>
            <li>
              <Link href="/acceso" className="text-white/40 hover:text-white/75 transition">
                Acceso privado
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 px-4 text-center text-[11px] text-white/50">
        © {new Date().getFullYear()} {settings.store_name} — {settings.city}. Catálogo digital informativo.
      </div>
    </footer>
  );
}

