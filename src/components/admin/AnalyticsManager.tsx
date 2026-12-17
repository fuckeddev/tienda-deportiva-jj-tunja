"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Clock,
  Eye,
  Globe,
  MessageCircle,
  Monitor,
  RefreshCw,
  RotateCcw,
  Share2,
  ShoppingBag,
  Smartphone,
  Tablet,
  Users,
} from "lucide-react";
import type {
  AnalyticsBreakdownRow,
  AnalyticsDashboardPayload,
  AnalyticsEventType,
  AnalyticsRange,
  AnalyticsSeriesPoint,
} from "@/lib/types";

interface AnalyticsManagerProps {
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}

type ChartMetric = "visitors" | "pageviews" | "whatsapp_clicks";

const RANGE_OPTIONS: Array<{ id: AnalyticsRange; label: string }> = [
  { id: "since_reset", label: "Desde reinicio" },
  { id: "today", label: "Hoy" },
  { id: "7d", label: "7 días" },
  { id: "30d", label: "30 días" },
];

const COUNTRY_NAMES: Record<string, string> = {
  CO: "Colombia",
  US: "Estados Unidos",
  VE: "Venezuela",
  EC: "Ecuador",
  MX: "México",
  ES: "España",
  PE: "Perú",
  CL: "Chile",
  AR: "Argentina",
  PA: "Panamá",
  BR: "Brasil",
  CA: "Canadá",
};

const DEVICE_LABELS: Record<string, string> = {
  mobile: "Celular",
  desktop: "Computador",
  tablet: "Tablet",
};

const EVENT_LABELS: Record<
  AnalyticsEventType,
  { text: string; badgeClass: string }
> = {
  pageview: {
    text: "Visita al catálogo",
    badgeClass: "bg-neutral-100 text-neutral-800 border-neutral-200",
  },
  product_view: {
    text: "Abrió prenda",
    badgeClass: "bg-neutral-900 text-white border-neutral-900",
  },
  whatsapp_product: {
    text: "WhatsApp · Prenda",
    badgeClass: "bg-emerald-100 text-emerald-950 border-emerald-300",
  },
  whatsapp_outfit: {
    text: "WhatsApp · Outfit",
    badgeClass: "bg-emerald-600 text-white border-emerald-700",
  },
  whatsapp_floating: {
    text: "WhatsApp · General",
    badgeClass: "bg-emerald-50 text-emerald-900 border-emerald-200",
  },
};

function formatBogotaDateTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    return new Intl.DateTimeFormat("es-CO", {
      timeZone: "America/Bogota",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(d);
  } catch {
    return isoString;
  }
}

function formatBogotaShortTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    return new Intl.DateTimeFormat("es-CO", {
      timeZone: "America/Bogota",
      day: "2-digit",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(d);
  } catch {
    return isoString;
  }
}

function parseLocalBucket(bucketIso: string): {
  shortAxis: string;
  fullLabel: string;
} {
  // bucketIso comes already truncated in America/Bogota local time: YYYY-MM-DDTHH:MM:SS
  const [datePart, timePart = "00:00:00"] = bucketIso.split("T");
  const [, monthStr = "01", dayStr = "01"] = (datePart || "").split("-");
  const [hourStr = "00"] = timePart.split(":");

  const months = [
    "ene",
    "feb",
    "mar",
    "abr",
    "may",
    "jun",
    "jul",
    "ago",
    "sep",
    "oct",
    "nov",
    "dic",
  ];
  const monthIdx = Math.max(0, Math.min(11, Number(monthStr) - 1));
  const dayNum = Number(dayStr) || 1;
  const hour24 = Number(hourStr) || 0;
  const suffix = hour24 >= 12 ? "p. m." : "a. m.";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;

  return {
    shortAxis: `${hour12}${hour24 >= 12 ? "p" : "a"}`,
    fullLabel: `${dayNum} ${months[monthIdx]}, ${hour12}:00 ${suffix}`,
  };
}

function parseDailyBucket(bucketIso: string): {
  shortAxis: string;
  fullLabel: string;
} {
  const [datePart] = bucketIso.split("T");
  const [, monthStr = "01", dayStr = "01"] = (datePart || "").split("-");
  const months = [
    "ene",
    "feb",
    "mar",
    "abr",
    "may",
    "jun",
    "jul",
    "ago",
    "sep",
    "oct",
    "nov",
    "dic",
  ];
  const monthIdx = Math.max(0, Math.min(11, Number(monthStr) - 1));
  const dayNum = Number(dayStr) || 1;
  return {
    shortAxis: `${dayNum} ${months[monthIdx]}`,
    fullLabel: `${dayNum} de ${months[monthIdx]}`,
  };
}

function BreakdownList({
  rows,
  totalVisitors,
  emptyText,
  formatLabel,
}: {
  rows: AnalyticsBreakdownRow[];
  totalVisitors: number;
  emptyText: string;
  formatLabel?: (raw: string) => string;
}) {
  if (rows.length === 0) {
    return <p className="text-xs text-neutral-500 py-4">{emptyText}</p>;
  }

  const denom = Math.max(
    1,
    totalVisitors,
    ...rows.map((item) => item.visitors)
  );

  return (
    <div className="space-y-3">
      {rows.map((row) => {
        const pct = Math.min(100, Math.round((row.visitors / denom) * 100));
        const display = formatLabel ? formatLabel(row.label) : row.label;
        return (
          <div key={row.label} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-neutral-900 truncate">
                {display}
              </span>
              <span className="shrink-0 text-neutral-600 tabular-nums">
                <strong className="text-black">{row.visitors}</strong> visit. ·{" "}
                {row.pageviews} {row.pageviews === 1 ? "vista" : "vistas"} (
                {pct}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-neutral-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-black transition-all duration-300"
                style={{ width: `${Math.max(pct, row.visitors > 0 ? 6 : 0)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function AnalyticsManager({
  onNotify,
  onError,
}: AnalyticsManagerProps) {
  const [range, setRange] = useState<AnalyticsRange>("since_reset");
  const [metric, setMetric] = useState<ChartMetric>("pageviews");
  const [dashboard, setDashboard] = useState<AnalyticsDashboardPayload | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [activeBarIdx, setActiveBarIdx] = useState<number | null>(null);

  const loadDashboard = useCallback(
    async (selectedRange: AnalyticsRange, showSpinner = true) => {
      if (showSpinner) setLoading(true);
      try {
        const res = await fetch(
          `/api/admin/analytics?range=${encodeURIComponent(selectedRange)}`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          const payload = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(
            payload.error || "No se pudieron cargar las estadísticas."
          );
        }
        const next = (await res.json()) as AnalyticsDashboardPayload;
        setDashboard(next);
        setActiveBarIdx(null);
      } catch (err) {
        onError(
          err instanceof Error
            ? err.message
            : "Error cargando estadísticas."
        );
      } finally {
        setLoading(false);
      }
    },
    [onError]
  );

  useEffect(() => {
    void loadDashboard(range, true);
  }, [range, loadDashboard]);

  async function handleResetConfirm() {
    setResetting(true);
    try {
      const res = await fetch("/api/admin/analytics/reset", {
        method: "POST",
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(
          payload.error || "No se pudieron reiniciar las estadísticas."
        );
      }
      setConfirmReset(false);
      onNotify("Estadísticas reiniciadas a 0 desde este momento.");
      await loadDashboard(range, true);
    } catch (err) {
      onError(
        err instanceof Error
          ? err.message
          : "Error al reiniciar las estadísticas."
      );
    } finally {
      setResetting(false);
    }
  }

  const series = dashboard?.series ?? [];
  const granularity = dashboard?.granularity ?? "hour";

  const maxChartValue = useMemo(() => {
    if (series.length === 0) return 1;
    const peak = Math.max(...series.map((pt) => pt[metric] ?? 0));
    return Math.max(1, peak);
  }, [series, metric]);

  const highlightedIndex = useMemo(() => {
    if (series.length === 0) return -1;
    if (activeBarIdx !== null && activeBarIdx >= 0 && activeBarIdx < series.length) {
      return activeBarIdx;
    }
    for (let i = series.length - 1; i >= 0; i -= 1) {
      if (
        series[i].pageviews > 0 ||
        series[i].visitors > 0 ||
        series[i].whatsapp_clicks > 0
      ) {
        return i;
      }
    }
    return series.length - 1;
  }, [series, activeBarIdx]);

  const activePoint: AnalyticsSeriesPoint | null =
    highlightedIndex >= 0 ? series[highlightedIndex] ?? null : null;

  const summary = dashboard?.summary ?? {
    visitors: 0,
    pageviews: 0,
    product_views: 0,
    whatsapp_clicks: 0,
    whatsapp_product_clicks: 0,
    whatsapp_outfit_clicks: 0,
    whatsapp_floating_clicks: 0,
  };

  const viewsPerVisitor =
    summary.visitors > 0
      ? (summary.pageviews / summary.visitors).toFixed(1)
      : "0.0";

  return (
    <div className="space-y-5">
      {/* Top Bar: Period Filter, Refresh & Reset */}
      <div className="bg-white border border-neutral-200 rounded-lg p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-black">
                Estadísticas del Negocio
              </h2>
              <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-900">
                Filtro admin activo
              </span>
            </div>
            <p className="text-xs text-neutral-600">
              {dashboard?.reset_at ? (
                <>
                  Contando desde último reinicio:{" "}
                  <strong className="text-neutral-900">
                    {formatBogotaDateTime(dashboard.reset_at)}
                  </strong>{" "}
                  (hora Colombia)
                </>
              ) : (
                "Cargando corte de estadísticas..."
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-md border border-neutral-200 bg-neutral-50 p-0.5">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRange(opt.id)}
                  className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded transition ${
                    range === opt.id
                      ? "bg-black text-white"
                      : "text-neutral-700 hover:text-black"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void loadDashboard(range, true)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 border border-neutral-300 hover:border-black bg-white px-3 py-2 text-xs font-semibold text-black rounded-md transition disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Actualizar
            </button>

            <button
              type="button"
              onClick={() => setConfirmReset((prev) => !prev)}
              disabled={resetting}
              className="inline-flex items-center gap-1.5 border border-red-200 hover:border-red-600 bg-red-50 hover:bg-red-600 text-red-700 hover:text-white px-3 py-2 text-xs font-semibold rounded-md transition disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar a 0
            </button>
          </div>
        </div>

        {confirmReset && (
          <div className="rounded-md border border-red-200 bg-red-50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-red-950">
                ¿Reiniciar todas las estadísticas a 0 desde este momento?
              </p>
              <p className="text-[11px] text-red-800">
                Todas las gráficas y contadores del panel empezarán a contar desde cero a partir de ahora.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                disabled={resetting}
                className="px-3 py-1.5 text-xs font-semibold border border-neutral-300 bg-white text-neutral-800 hover:border-black rounded transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleResetConfirm}
                disabled={resetting}
                className="px-3.5 py-1.5 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded transition disabled:opacity-50"
              >
                {resetting ? "Reiniciando..." : "Sí, reiniciar ahora"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-neutral-200 rounded-lg p-4 space-y-1.5">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              Visitantes únicos
            </span>
            <Users className="w-4 h-4 text-black" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-black tabular-nums">
            {summary.visitors}
          </p>
          <p className="text-[11px] text-neutral-500">
            Personas reales (sin contarte)
          </p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-4 space-y-1.5">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              Vistas de página
            </span>
            <Eye className="w-4 h-4 text-black" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-black tabular-nums">
            {summary.pageviews}
          </p>
          <p className="text-[11px] text-neutral-500">
            Promedio {viewsPerVisitor} vistas / visitante
          </p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-4 space-y-1.5">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              Prendas abiertas
            </span>
            <ShoppingBag className="w-4 h-4 text-black" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-black tabular-nums">
            {summary.product_views}
          </p>
          <p className="text-[11px] text-neutral-500">
            Vistas ampliadas en catálogo
          </p>
        </div>

        <div className="bg-white border border-emerald-200 rounded-lg p-4 space-y-1.5">
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              Clics a WhatsApp
            </span>
            <MessageCircle className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-emerald-950 tabular-nums">
            {summary.whatsapp_clicks}
          </p>
          <p className="text-[11px] text-neutral-600">
            Prenda: {summary.whatsapp_product_clicks} · Outfit:{" "}
            {summary.whatsapp_outfit_clicks} · Flotante:{" "}
            {summary.whatsapp_floating_clicks}
          </p>
        </div>
      </div>

      {/* Main Interactive Bar Chart */}
      <div className="bg-white border border-neutral-200 rounded-lg p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-black" />
              <h3 className="text-sm font-bold text-black">
                Evolución de tráfico (
                {granularity === "hour" ? "por hora" : "por día"} · Hora
                Colombia)
              </h3>
            </div>
            {activePoint && (
              <p className="text-xs text-neutral-600 mt-1">
                <strong className="text-black">
                  {granularity === "hour"
                    ? parseLocalBucket(activePoint.bucket_iso).fullLabel
                    : parseDailyBucket(activePoint.bucket_iso).fullLabel}
                  :
                </strong>{" "}
                {activePoint.visitors}{" "}
                {activePoint.visitors === 1 ? "visitante" : "visitantes"} ·{" "}
                {activePoint.pageviews}{" "}
                {activePoint.pageviews === 1 ? "vista" : "vistas"} ·{" "}
                {activePoint.whatsapp_clicks} clics WhatsApp
              </p>
            )}
          </div>

          <div className="inline-flex rounded-md border border-neutral-200 bg-neutral-50 p-0.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setMetric("pageviews")}
              className={`px-2.5 py-1 text-xs font-semibold rounded transition ${
                metric === "pageviews"
                  ? "bg-black text-white"
                  : "text-neutral-700 hover:text-black"
              }`}
            >
              Vistas
            </button>
            <button
              type="button"
              onClick={() => setMetric("visitors")}
              className={`px-2.5 py-1 text-xs font-semibold rounded transition ${
                metric === "visitors"
                  ? "bg-black text-white"
                  : "text-neutral-700 hover:text-black"
              }`}
            >
              Visitantes
            </button>
            <button
              type="button"
              onClick={() => setMetric("whatsapp_clicks")}
              className={`px-2.5 py-1 text-xs font-semibold rounded transition ${
                metric === "whatsapp_clicks"
                  ? "bg-emerald-700 text-white"
                  : "text-neutral-700 hover:text-black"
              }`}
            >
              WhatsApp
            </button>
          </div>
        </div>

        {series.length === 0 ? (
          <div className="h-44 flex items-center justify-center text-xs text-neutral-500">
            {loading
              ? "Cargando gráfica..."
              : "Aún no hay actividad registrada en este periodo."}
          </div>
        ) : (
          <div className="overflow-x-auto pb-1">
            <div
              className="relative h-52 flex items-end gap-1.5 sm:gap-2 pt-7 px-1 border-b border-neutral-200"
              style={{
                minWidth:
                  series.length > 14 ? `${series.length * 34}px` : "100%",
              }}
            >
              {/* Horizontal reference lines */}
              <div className="pointer-events-none absolute inset-x-0 top-7 bottom-0 flex flex-col justify-between">
                <div className="border-t border-dashed border-neutral-200 flex justify-end">
                  <span className="-mt-4 text-[10px] font-medium text-neutral-400 bg-white px-1">
                    {maxChartValue}
                  </span>
                </div>
                <div className="border-t border-dashed border-neutral-100" />
                <div />
              </div>

              {series.map((pt, idx) => {
                const val = pt[metric] ?? 0;
                const heightPct =
                  val > 0 ? Math.max(10, Math.round((val / maxChartValue) * 100)) : 3;
                const isSelected = idx === highlightedIndex;
                const parsed =
                  granularity === "hour"
                    ? parseLocalBucket(pt.bucket_iso)
                    : parseDailyBucket(pt.bucket_iso);
                const showTick =
                  series.length <= 14 ||
                  idx === 0 ||
                  idx === series.length - 1 ||
                  idx % 2 === 0;

                const barColor =
                  val === 0
                    ? "bg-neutral-200"
                    : metric === "whatsapp_clicks"
                    ? isSelected
                      ? "bg-emerald-700"
                      : "bg-emerald-500 hover:bg-emerald-600"
                    : isSelected
                    ? "bg-black"
                    : "bg-neutral-800 hover:bg-black";

                return (
                  <button
                    key={pt.bucket_iso}
                    type="button"
                    onMouseEnter={() => setActiveBarIdx(idx)}
                    onFocus={() => setActiveBarIdx(idx)}
                    onClick={() => setActiveBarIdx(idx)}
                    title={`${parsed.fullLabel}: ${pt.visitors} visitantes · ${pt.pageviews} vistas · ${pt.whatsapp_clicks} WhatsApp`}
                    className="group relative z-10 flex-1 h-full flex flex-col items-center justify-end focus:outline-none"
                  >
                    {val > 0 && (
                      <span
                        className={`mb-1 text-[10px] font-bold tabular-nums ${
                          isSelected ? "text-black" : "text-neutral-500"
                        }`}
                      >
                        {val}
                      </span>
                    )}
                    <div
                      className={`w-full max-w-[34px] rounded-t-sm transition-all duration-200 ${barColor} ${
                        isSelected ? "ring-2 ring-black/15" : ""
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span
                      className={`mt-1.5 text-[10px] tabular-nums whitespace-nowrap ${
                        isSelected
                          ? "font-bold text-black"
                          : "text-neutral-500"
                      }`}
                    >
                      {showTick ? parsed.shortAxis : "·"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Traffic Sources & Referrers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-neutral-200 rounded-lg p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-black" />
            <h3 className="text-sm font-bold text-black">
              ¿De dónde llegan los clientes? (Canales)
            </h3>
          </div>
          <BreakdownList
            rows={dashboard?.channels ?? []}
            totalVisitors={summary.visitors}
            emptyText="Sin visitas registradas desde el último reinicio."
          />
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-black" />
            <h3 className="text-sm font-bold text-black">
              Dominios de referencia exactos
            </h3>
          </div>
          <BreakdownList
            rows={dashboard?.referrers ?? []}
            totalVisitors={summary.visitors}
            emptyText="Sin referencias registradas aún."
          />
        </div>
      </div>

      {/* Devices, OS, Browsers & Locations */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 rounded-lg p-4 space-y-3.5">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-black" />
            <h3 className="text-sm font-bold text-black">Dispositivos</h3>
          </div>
          <BreakdownList
            rows={dashboard?.devices ?? []}
            totalVisitors={summary.visitors}
            emptyText="Sin datos de dispositivos."
            formatLabel={(raw) => DEVICE_LABELS[raw] || raw}
          />
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-4 space-y-3.5">
          <div className="flex items-center gap-2">
            <Monitor className="w-4 h-4 text-black" />
            <h3 className="text-sm font-bold text-black">Sistema operativo</h3>
          </div>
          <BreakdownList
            rows={dashboard?.operating_systems ?? []}
            totalVisitors={summary.visitors}
            emptyText="Sin datos de sistema operativo."
          />
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-4 space-y-3.5">
          <div className="flex items-center gap-2">
            <Tablet className="w-4 h-4 text-black" />
            <h3 className="text-sm font-bold text-black">Navegador / App</h3>
          </div>
          <BreakdownList
            rows={dashboard?.browsers ?? []}
            totalVisitors={summary.visitors}
            emptyText="Sin datos de navegadores."
          />
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-4 space-y-3.5">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-black" />
            <h3 className="text-sm font-bold text-black">País y ciudad</h3>
          </div>
          <BreakdownList
            rows={(dashboard?.locations ?? []).map((loc) => ({
              label: loc.city
                ? `${loc.city}, ${COUNTRY_NAMES[loc.country] || loc.country}`
                : COUNTRY_NAMES[loc.country] || loc.country,
              visitors: loc.visitors,
              pageviews: loc.pageviews,
            }))}
            totalVisitors={summary.visitors}
            emptyText="Sin ubicaciones registradas."
          />
        </div>
      </div>

      {/* Top Products & Real-Time Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-neutral-200 rounded-lg p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-black" />
              <h3 className="text-sm font-bold text-black">
                Prendas más consultadas
              </h3>
            </div>
            <span className="text-[11px] text-neutral-500">
              Aperturas + WhatsApp
            </span>
          </div>

          {(dashboard?.top_products ?? []).length === 0 ? (
            <p className="text-xs text-neutral-500 py-4">
              Aquí aparecerá el ranking apenas los clientes abran prendas del catálogo o consulten por WhatsApp.
            </p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {(dashboard?.top_products ?? []).map((item, idx) => (
                <div
                  key={`${item.product_name}-${idx}`}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-neutral-100 text-neutral-800 font-bold text-[11px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="font-semibold text-black truncate">
                      {item.product_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    <span className="text-neutral-600">
                      {item.views} {item.views === 1 ? "vista" : "vistas"}
                    </span>
                    {item.whatsapp_clicks > 0 && (
                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-950">
                        {item.whatsapp_clicks} WA
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-black" />
              <h3 className="text-sm font-bold text-black">
                Actividad reciente de clientes
              </h3>
            </div>
            <span className="text-[11px] text-neutral-500">
              Últimos 15 eventos
            </span>
          </div>

          {(dashboard?.recent_events ?? []).length === 0 ? (
            <p className="text-xs text-neutral-500 py-4">
              Sin eventos recientes desde el último reinicio.
            </p>
          ) : (
            <div className="divide-y divide-neutral-100 max-h-80 overflow-y-auto pr-1">
              {(dashboard?.recent_events ?? []).map((ev) => {
                const meta = EVENT_LABELS[ev.event_type] ?? EVENT_LABELS.pageview;
                const locLabel = ev.city
                  ? `${ev.city}, ${ev.country}`
                  : COUNTRY_NAMES[ev.country] || ev.country;
                return (
                  <div
                    key={ev.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center border rounded px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
                        >
                          {meta.text}
                        </span>
                        <span className="font-semibold text-neutral-900">
                          {ev.channel}
                        </span>
                        {ev.product_name && (
                          <span className="text-neutral-600 truncate">
                            · {ev.product_name}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-neutral-500">
                        {DEVICE_LABELS[ev.device_type] || ev.device_type} ·{" "}
                        {ev.os_name} · {ev.browser_name} · {locLabel}
                      </p>
                    </div>
                    <span className="text-[11px] text-neutral-500 shrink-0 tabular-nums">
                      {formatBogotaShortTime(ev.created_at)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
