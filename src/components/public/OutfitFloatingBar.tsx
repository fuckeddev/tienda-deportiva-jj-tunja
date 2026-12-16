"use client";

import { ChevronRight, Layers } from "lucide-react";
import { formatCOP } from "@/lib/format";
import type { OutfitSummary } from "@/lib/outfit";

interface OutfitFloatingBarProps {
  summary: OutfitSummary;
  hidden: boolean;
  onOpen: () => void;
}

export default function OutfitFloatingBar({
  summary,
  hidden,
  onOpen,
}: OutfitFloatingBarProps) {
  if (hidden || summary.totalUnits === 0) return null;

  const unitLabel = summary.totalUnits === 1 ? "prenda" : "prendas";

  return (
    <div className="fixed bottom-5 left-4 right-24 sm:right-auto sm:left-6 z-40">
      <button
        type="button"
        onClick={onOpen}
        aria-label="Abrir cotización de outfit"
        className="w-full sm:w-auto sm:min-w-[310px] bg-black hover:bg-neutral-900 text-white shadow-xl border border-white/15 px-4 py-3 flex items-center justify-between gap-4 transition text-left"
      >
        <div className="flex items-start gap-3 min-w-0">
          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
            <Layers className="w-4 h-4" />
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold tracking-tight text-white">
                Mi outfit · {summary.totalUnits} {unitLabel}
              </span>
              {summary.discountUnlocked ? (
                <span className="inline-flex items-center rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  Precio especial ✓
                </span>
              ) : (
                <span className="text-[10px] text-white/70">
                  {summary.remainingForDiscount === 1
                    ? "Falta 1 para precio especial"
                    : `Faltan ${summary.remainingForDiscount} para precio especial`}
                </span>
              )}
            </div>

            <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
              <span className="text-sm font-bold text-white">
                {formatCOP(summary.finalTotal)}
              </span>
              {summary.activeSavings > 0 && (
                <span className="text-[11px] font-medium text-emerald-300">
                  Ahorras {formatCOP(summary.activeSavings)}
                </span>
              )}
            </div>
          </div>
        </div>

        <span className="shrink-0 inline-flex items-center gap-1 bg-white text-black px-2.5 py-1.5 text-[11px] font-semibold">
          Ver pedido
          <ChevronRight className="w-3.5 h-3.5" />
        </span>
      </button>
    </div>
  );
}
