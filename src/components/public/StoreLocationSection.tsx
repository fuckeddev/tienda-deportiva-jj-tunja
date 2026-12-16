import { ExternalLink, MapPin } from "lucide-react";
import { resolveMapDirectUrl, resolveMapEmbedUrl } from "@/lib/maps";
import type { StoreSettings } from "@/lib/types";

interface StoreLocationSectionProps {
  settings: StoreSettings;
}

export default function StoreLocationSection({
  settings,
}: StoreLocationSectionProps) {
  const embedUrl = resolveMapEmbedUrl(settings);
  const directUrl = resolveMapDirectUrl(settings);

  if (!embedUrl || !directUrl) {
    return null;
  }

  return (
    <section
      id="ubicacion"
      className="py-12 sm:py-16 bg-white border-t border-neutral-100"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
        <div className="text-center space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">
            Ubicación
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-black">
            Visítanos en nuestra tienda
          </h2>
          <p className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm text-neutral-600">
            <MapPin className="w-4 h-4 shrink-0 text-black" />
            <span>
              {settings.store_address} · {settings.city}
            </span>
          </p>
        </div>

        <div className="relative w-full aspect-[4/3] sm:aspect-[16/8] bg-[#EAEAEA] border border-neutral-200 overflow-hidden rounded-sm">
          <iframe
            src={embedUrl}
            title={`Mapa de ubicación de ${settings.store_name}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="h-full w-full border-0"
          />

          <a
            href={directUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 bg-white/95 hover:bg-black text-black hover:text-white border border-neutral-300 px-3 py-1.5 text-[11px] font-semibold shadow-sm rounded-sm transition"
          >
            <span>Abrir en Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="flex justify-center">
          <a
            href={directUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-black hover:bg-neutral-800 text-white px-6 py-3 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 rounded-sm transition"
          >
            <MapPin className="w-4 h-4" />
            <span>Cómo llegar en Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
