"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { HeroSlide } from "@/lib/types";

interface HeroCarouselProps {
  slides: HeroSlide[];
}

export default function HeroCarousel({ slides }: HeroCarouselProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = slides.length;
  const safeIndex = count > 0 ? index % count : 0;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 6500);
    return () => clearInterval(timer);
  }, [count, paused]);

  if (count === 0) {
    return (
      <section
        id="inicio"
        className="w-full h-[55vh] sm:h-[68vh] lg:h-[75vh] bg-[#EAEAEA] flex flex-col items-center justify-center px-6 text-center"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-neutral-500 mb-3">
          TUNJA, BOYACÁ
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-black">
          TIENDA DEPORTIVA JJ
        </h1>
        <p className="mt-3 text-sm sm:text-base text-neutral-600 max-w-md">
          Ropa deportiva y urbana seleccionada. Consulta tallas y disponibilidad directa por WhatsApp.
        </p>
      </section>
    );
  }

  const current = slides[safeIndex];

  function prev() {
    setIndex((currentIdx) => (currentIdx === 0 ? count - 1 : currentIdx - 1));
  }

  function next() {
    setIndex((currentIdx) => (currentIdx + 1) % count);
  }

  return (
    <section
      id="inicio"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full h-[50vh] sm:h-[65vh] lg:h-[76vh] min-h-[320px] max-h-[780px] bg-[#EAEAEA] overflow-hidden select-none"
    >
      {/* Slide Image */}
      <img
        key={current.id}
        src={current.image_url}
        alt={current.title || "Banner Tienda Deportiva JJ"}
        className="h-full w-full object-cover object-center transition-opacity duration-500"
      />

      {/* Subtle bottom CTA overlay when configured by Admin */}
      {(current.cta_text && current.cta_href) && (
        <div className="absolute bottom-14 left-6 sm:left-12 z-10 max-w-lg">
          {current.subtitle && (
            <p className="hidden sm:block text-xs font-medium tracking-wide text-black/80 bg-white/85 backdrop-blur-sm inline-block px-3 py-1 mb-2">
              {current.subtitle}
            </p>
          )}
          <div>
            <a
              href={current.cta_href}
              className="inline-flex items-center bg-black text-white px-5 py-2.5 text-xs sm:text-sm font-semibold uppercase tracking-widest hover:bg-neutral-800 transition"
            >
              {current.cta_text}
            </a>
          </div>
        </div>
      )}

      {/* Minimalist Left / Right Arrows */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Banner anterior"
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-white/80 hover:bg-white text-black flex items-center justify-center transition shadow-sm"
          >
            <ChevronLeft className="w-5 h-5 stroke-[1.75]" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Siguiente banner"
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-white/80 hover:bg-white text-black flex items-center justify-center transition shadow-sm"
          >
            <ChevronRight className="w-5 h-5 stroke-[1.75]" />
          </button>

          {/* Centered Bottom Pagination Dots */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={`Ir al banner ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === safeIndex
                    ? "w-6 bg-black"
                    : "w-2 bg-black/30 hover:bg-black/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
