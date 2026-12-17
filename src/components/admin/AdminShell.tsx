"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ADMIN_DEVICE_STORAGE_KEY } from "@/components/public/StoreAnalytics";
import {
  BarChart3,
  ExternalLink,
  FolderTree,
  Image as ImageIcon,
  LogOut,
  Mail,
  Package,
  Settings,
} from "lucide-react";
import type { AdminOverviewPayload, AdminSessionUser } from "@/lib/types";
import AnalyticsManager from "./AnalyticsManager";
import CategoriesManager from "./CategoriesManager";
import HeroManager from "./HeroManager";
import MessagesInbox from "./MessagesInbox";
import ProductsManager from "./ProductsManager";
import StoreAndFaqsManager from "./StoreAndFaqsManager";

interface AdminShellProps {
  adminUser: AdminSessionUser;
  initialData: AdminOverviewPayload;
}

type TabKey =
  | "products"
  | "categories"
  | "hero"
  | "settings"
  | "messages"
  | "analytics";

export default function AdminShell({ adminUser, initialData }: AdminShellProps) {
  const router = useRouter();
  const [data, setData] = useState<AdminOverviewPayload>(initialData);
  const [tab, setTab] = useState<TabKey>("products");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(ADMIN_DEVICE_STORAGE_KEY, "1");
    } catch {
      // Ignorar si el almacenamiento local está bloqueado
    }
  }, []);

  const unreadCount = data.contactMessages.filter((m) => !m.is_read).length;

  const notify = useCallback((msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 4000);
  }, []);

  const fail = useCallback((msg: string) => {
    setStatusMsg(null);
    setErrorMsg(msg);
  }, []);

  const refreshOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview", { cache: "no-store" });
    if (res.status === 401) {
      router.push("/acceso");
      return;
    }
    if (!res.ok) {
      throw new Error("No se pudieron recargar los datos del panel.");
    }
    const next = (await res.json()) as AdminOverviewPayload;
    setData(next);
  }, [router]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/acceso");
    router.refresh();
  }

  const tabs: Array<{ id: TabKey; label: string; icon: typeof Package }> = [
    { id: "products", label: `Prendas (${data.products.length})`, icon: Package },
    {
      id: "categories",
      label: `Categorías (${data.categories.length})`,
      icon: FolderTree,
    },
    { id: "hero", label: `Hero Banner (${data.heroSlides.length})`, icon: ImageIcon },
    { id: "settings", label: "Tienda & FAQ", icon: Settings },
    {
      id: "messages",
      label: unreadCount > 0 ? `Mensajes (${unreadCount} nuevos)` : `Mensajes (${data.contactMessages.length})`,
      icon: Mail,
    },
    {
      id: "analytics",
      label: "Estadísticas",
      icon: BarChart3,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-black">
      {/* Admin Header */}
      <header className="bg-black text-white border-b border-white/15">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
              Acceso Privado · {adminUser.email}
            </p>
            <h1 className="text-lg font-extrabold tracking-tight">
              {data.storeSettings.store_name} — {data.storeSettings.city}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-white/25 hover:border-white px-3.5 py-2 text-xs font-medium text-white rounded transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Ver catálogo
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 bg-white text-black hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold rounded transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-5">
        {/* Tabs */}
        <nav className="flex flex-wrap gap-2">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium border rounded-md transition ${
                tab === id
                  ? "bg-black text-white border-black"
                  : "bg-white text-neutral-700 border-neutral-200 hover:border-black"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </nav>

        {/* Notifications */}
        {statusMsg && (
          <div className="rounded-md bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-900">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="rounded-md bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700">
            {errorMsg}
          </div>
        )}

        {/* Tab Views */}
        {tab === "products" && (
          <ProductsManager
            products={data.products}
            categories={data.categories}
            onRefresh={refreshOverview}
            onNotify={notify}
            onError={fail}
          />
        )}

        {tab === "categories" && (
          <CategoriesManager
            categories={data.categories}
            onRefresh={refreshOverview}
            onNotify={notify}
            onError={fail}
          />
        )}

        {tab === "hero" && (
          <HeroManager
            slides={data.heroSlides}
            onRefresh={refreshOverview}
            onNotify={notify}
            onError={fail}
          />
        )}

        {tab === "settings" && (
          <StoreAndFaqsManager
            settings={data.storeSettings}
            faqs={data.faqs}
            onRefresh={refreshOverview}
            onNotify={notify}
            onError={fail}
          />
        )}

        {tab === "messages" && (
          <MessagesInbox
            messages={data.contactMessages}
            onRefresh={refreshOverview}
            onNotify={notify}
            onError={fail}
          />
        )}

        {tab === "analytics" && (
          <AnalyticsManager onNotify={notify} onError={fail} />
        )}
      </div>
    </div>
  );
}

