"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, MapPin, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import type { FaqItem, SocialLink, SocialPlatform, StoreSettings } from "@/lib/types";
import { extractGoogleMapsEmbedSrc, resolveMapEmbedUrl } from "@/lib/maps";
import { SOCIAL_PLATFORM_LABELS } from "@/components/public/SocialIcons";

interface StoreAndFaqsManagerProps {
  settings: StoreSettings;
  faqs: FaqItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}

export default function StoreAndFaqsManager({
  settings,
  faqs,
  onRefresh,
  onNotify,
  onError,
}: StoreAndFaqsManagerProps) {
  const [storeName, setStoreName] = useState(settings.store_name);
  const [city, setCity] = useState(settings.city);
  const [storeAddress, setStoreAddress] = useState(settings.store_address);
  const [announcementText, setAnnouncementText] = useState(
    settings.announcement_bar_text
  );
  const [whatsappNumber, setWhatsappNumber] = useState(settings.whatsapp_number);
  const [whatsappMessage, setWhatsappMessage] = useState(
    settings.whatsapp_default_message
  );
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(
    Array.isArray(settings.social_links) ? settings.social_links : []
  );
  const [mapsUrl, setMapsUrl] = useState(settings.maps_url ?? "");
  const [mapsEmbedUrl, setMapsEmbedUrl] = useState(settings.maps_embed_url ?? "");
  const [savingSettings, setSavingSettings] = useState(false);

  const previewEmbedUrl = resolveMapEmbedUrl({
    maps_url: mapsUrl,
    maps_embed_url: mapsEmbedUrl,
    store_address: storeAddress,
    city,
  });

  const [faqId, setFaqId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [faqActive, setFaqActive] = useState(true);
  const [savingFaq, setSavingFaq] = useState(false);

  function addSocialLink() {
    if (socialLinks.length >= 12) return;
    setSocialLinks((prev) => [
      ...prev,
      { platform: "instagram", label: "Instagram", url: "" },
    ]);
  }

  function updateSocialPlatform(idx: number, nextPlatform: SocialPlatform) {
    setSocialLinks((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const prevDefault = SOCIAL_PLATFORM_LABELS[item.platform];
        const nextLabel =
          !item.label.trim() || item.label === prevDefault
            ? SOCIAL_PLATFORM_LABELS[nextPlatform]
            : item.label;
        return { ...item, platform: nextPlatform, label: nextLabel };
      })
    );
  }

  function updateSocialField(idx: number, field: "label" | "url", value: string) {
    setSocialLinks((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  }

  function moveSocialLink(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= socialLinks.length) return;
    setSocialLinks((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  }

  function removeSocialLink(idx: number) {
    setSocialLinks((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const cleanedSocialLinks = socialLinks
        .filter((item) => item.url.trim() || (item.label.trim() && item.label !== SOCIAL_PLATFORM_LABELS[item.platform]))
        .map((item) => {
          const rawUrl = item.url.trim();
          const normalizedUrl =
            rawUrl && !/^https?:\/\//i.test(rawUrl)
              ? `https://${rawUrl}`
              : rawUrl;
          return {
            platform: item.platform,
            label: item.label.trim() || SOCIAL_PLATFORM_LABELS[item.platform],
            url: normalizedUrl,
          };
        });

      const rawMapsUrl = mapsUrl.trim();
      const normalizedMapsUrl =
        rawMapsUrl && !/^https?:\/\//i.test(rawMapsUrl)
          ? `https://${rawMapsUrl}`
          : rawMapsUrl;
      const normalizedMapsEmbedUrl = extractGoogleMapsEmbedSrc(mapsEmbedUrl);

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store_name: storeName,
          city,
          store_address: storeAddress,
          announcement_bar_text: announcementText,
          whatsapp_number: whatsappNumber,
          whatsapp_default_message: whatsappMessage,
          social_links: cleanedSocialLinks,
          maps_url: normalizedMapsUrl,
          maps_embed_url: normalizedMapsEmbedUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudo guardar.");
      setSocialLinks(
        Array.isArray(json.settings?.social_links)
          ? json.settings.social_links
          : cleanedSocialLinks
      );
      setMapsUrl(json.settings?.maps_url ?? normalizedMapsUrl);
      setMapsEmbedUrl(json.settings?.maps_embed_url ?? normalizedMapsEmbedUrl);
      await onRefresh();
      onNotify("Configuración de tienda guardada.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error guardando ajustes.");
    } finally {
      setSavingSettings(false);
    }
  }

  function resetFaq() {
    setFaqId(null);
    setQuestion("");
    setAnswer("");
    setFaqActive(true);
  }

  async function handleSaveFaq(e: FormEvent) {
    e.preventDefault();
    setSavingFaq(true);
    try {
      const url = faqId ? `/api/admin/faqs/${faqId}` : "/api/admin/faqs";
      const method = faqId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: faqId,
          question,
          answer,
          is_active: faqActive,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Error guardando FAQ.");
      resetFaq();
      await onRefresh();
      onNotify(faqId ? "Pregunta frecuente actualizada." : "Pregunta frecuente agregada.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error guardando FAQ.");
    } finally {
      setSavingFaq(false);
    }
  }

  async function handleReorderFaq(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= faqs.length) return;
    const copy = [...faqs];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    try {
      const res = await fetch("/api/admin/faqs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: copy.map((f) => f.id) }),
      });
      if (!res.ok) throw new Error("No se pudo reordenar FAQs.");
      await onRefresh();
      onNotify("Orden de preguntas actualizado.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error reordenando.");
    }
  }

  async function handleDeleteFaq(id: string) {
    try {
      const res = await fetch(`/api/admin/faqs/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("No se pudo eliminar FAQ.");
      await onRefresh();
      onNotify("Pregunta frecuente eliminada.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error eliminando FAQ.");
    }
  }

  return (
    <div className="space-y-8">
      {/* Store Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white border border-neutral-200 p-5 sm:p-6 space-y-4"
      >
        <h2 className="text-base font-bold text-black">
          Configuración general y WhatsApp de Tienda Deportiva JJ
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
              Nombre de tienda
            </label>
            <input
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
              Ciudad
            </label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
            Texto Barra Superior de Anuncios (Announcement Bar)
          </label>
          <input
            type="text"
            required
            value={announcementText}
            onChange={(e) => setAnnouncementText(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
              Número de WhatsApp (con código país, ej. 57310...)
            </label>
            <input
              type="text"
              required
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
              Dirección / Ubicación física
            </label>
            <input
              type="text"
              required
              value={storeAddress}
              onChange={(e) => setStoreAddress(e.target.value)}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
            Mensaje predeterminado botón flotante WhatsApp
          </label>
          <input
            type="text"
            required
            value={whatsappMessage}
            onChange={(e) => setWhatsappMessage(e.target.value)}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
          />
        </div>

        {/* Redes sociales */}
        <div className="border-t border-neutral-200 pt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-black">Redes sociales</h3>
              <p className="text-xs text-neutral-500">
                Agrega Instagram, TikTok, Facebook u otras redes. Se mostrarán en el pie de página y en la sección de contacto.
              </p>
            </div>
            <button
              type="button"
              disabled={socialLinks.length >= 12}
              onClick={addSocialLink}
              className="inline-flex items-center gap-1.5 border border-neutral-300 hover:border-black bg-white px-3 py-1.5 text-xs font-semibold text-black rounded-md disabled:opacity-40 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Agregar red social
            </button>
          </div>

          {socialLinks.length === 0 ? (
            <div className="border border-dashed border-neutral-300 rounded-md p-4 text-center text-xs text-neutral-500">
              Aún no has agregado redes sociales.
            </div>
          ) : (
            <div className="space-y-2.5">
              {socialLinks.map((item, idx) => (
                <div
                  key={`${item.platform}-${idx}`}
                  className="bg-neutral-50 border border-neutral-200 p-3 rounded-md grid grid-cols-1 sm:grid-cols-[150px_1fr_1.4fr_auto] gap-2.5 items-end"
                >
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                      Red
                    </label>
                    <select
                      value={item.platform}
                      onChange={(e) =>
                        updateSocialPlatform(idx, e.target.value as SocialPlatform)
                      }
                      className="w-full rounded-md border border-neutral-300 bg-white px-2.5 py-2 text-xs focus:border-black focus:outline-none"
                    >
                      {(Object.keys(SOCIAL_PLATFORM_LABELS) as SocialPlatform[]).map(
                        (plat) => (
                          <option key={plat} value={plat}>
                            {SOCIAL_PLATFORM_LABELS[plat]}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                      Nombre o @usuario
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={item.label}
                      onChange={(e) => updateSocialField(idx, "label", e.target.value)}
                      placeholder="@tiendajjtunja"
                      className="w-full rounded-md border border-neutral-300 bg-white px-2.5 py-2 text-xs focus:border-black focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                      Enlace (URL)
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={500}
                      value={item.url}
                      onChange={(e) => updateSocialField(idx, "url", e.target.value)}
                      placeholder="https://instagram.com/tiendajjtunja"
                      className="w-full rounded-md border border-neutral-300 bg-white px-2.5 py-2 text-xs focus:border-black focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-1 justify-end">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSocialLink(idx, -1)}
                      aria-label="Subir red social"
                      className="p-1.5 border border-neutral-200 bg-white rounded disabled:opacity-30 hover:border-black"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === socialLinks.length - 1}
                      onClick={() => moveSocialLink(idx, 1)}
                      aria-label="Bajar red social"
                      className="p-1.5 border border-neutral-200 bg-white rounded disabled:opacity-30 hover:border-black"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSocialLink(idx)}
                      aria-label="Eliminar red social"
                      className="p-1.5 border border-red-200 bg-white text-red-600 rounded hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ubicación en Google Maps */}
        <div className="border-t border-neutral-200 pt-4 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-black flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              Ubicación en Google Maps
            </h3>
            <p className="text-xs text-neutral-500">
              Agrega el enlace de tu local para mostrar un mapa interactivo en la página y llevar directo a Google Maps al hacer clic.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                Enlace directo de Google Maps
              </label>
              <input
                type="text"
                maxLength={1000}
                value={mapsUrl}
                onChange={(e) => setMapsUrl(e.target.value)}
                placeholder="https://maps.app.goo.gl/... o https://www.google.com/maps/..."
                className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-neutral-500">
                Pega el enlace de Compartir de Google Maps. Al hacer clic en el mapa o el botón, abrirá tu ubicación exacta.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                Mapa embebido de Google Maps (opcional)
              </label>
              <input
                type="text"
                maxLength={2000}
                value={mapsEmbedUrl}
                onChange={(e) =>
                  setMapsEmbedUrl(extractGoogleMapsEmbedSrc(e.target.value))
                }
                placeholder='Pega el código <iframe ...> de "Insertar un mapa" o la URL https://www.google.com/maps/embed?...'
                className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-neutral-500">
                Si lo dejas vacío, generamos el mapa dinámico automáticamente con tu enlace o dirección.
              </p>
            </div>
          </div>

          {previewEmbedUrl && (
            <div className="border border-neutral-200 rounded-md overflow-hidden bg-[#EAEAEA]">
              <iframe
                src={previewEmbedUrl}
                title="Vista previa del mapa"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-48 border-0"
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={savingSettings}
          className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white px-5 py-2.5 text-sm font-medium rounded-md disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {savingSettings ? "Guardando..." : "Guardar configuración"}
        </button>
      </form>

      {/* FAQs CRUD */}
      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5">
        <form
          onSubmit={handleSaveFaq}
          className="bg-white border border-neutral-200 p-5 space-y-4 h-fit"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-black">
              {faqId ? "Editar FAQ" : "Nueva pregunta frecuente"}
            </h3>
            {faqId && (
              <button
                type="button"
                onClick={resetFaq}
                className="text-xs text-neutral-500 hover:text-black inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" /> Cancelar
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
              Pregunta
            </label>
            <input
              type="text"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ej. ¿Tienen tienda física en Tunja?"
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
              Respuesta
            </label>
            <textarea
              rows={4}
              required
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={faqActive}
              onChange={(e) => setFaqActive(e.target.checked)}
              className="h-4 w-4 accent-black"
            />
            Visible en el catálogo
          </label>

          <button
            type="submit"
            disabled={savingFaq}
            className="w-full bg-black hover:bg-neutral-800 text-white py-2.5 px-4 text-sm font-medium rounded-md inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {savingFaq ? "Guardando..." : faqId ? "Actualizar FAQ" : "Agregar FAQ"}
          </button>
        </form>

        <div className="bg-white border border-neutral-200 divide-y divide-neutral-200 h-fit">
          {faqs.map((f, idx) => (
            <div key={f.id} className="p-4 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-sm font-bold text-black">{f.question}</p>
                <p className="text-xs text-neutral-600 leading-relaxed">{f.answer}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleReorderFaq(idx, -1)}
                  className="p-1.5 border border-neutral-200 rounded disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === faqs.length - 1}
                  onClick={() => handleReorderFaq(idx, 1)}
                  className="p-1.5 border border-neutral-200 rounded disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFaqId(f.id);
                    setQuestion(f.question);
                    setAnswer(f.answer);
                    setFaqActive(f.is_active);
                  }}
                  className="p-1.5 border border-neutral-200 rounded hover:border-black"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteFaq(f.id)}
                  className="p-1.5 border border-red-200 text-red-600 rounded hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

