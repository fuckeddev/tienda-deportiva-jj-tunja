"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import type { HeroSlide } from "@/lib/types";

interface HeroManagerProps {
  slides: HeroSlide[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}

export default function HeroManager({
  slides,
  onRefresh,
  onNotify,
  onError,
}: HeroManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [ctaText, setCtaText] = useState("");
  const [ctaHref, setCtaHref] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setSubtitle("");
    setCtaText("");
    setCtaHref("");
    setImageUrl("");
    setIsActive(true);
  }

  function startEdit(slide: HeroSlide) {
    setEditingId(slide.id);
    setTitle(slide.title);
    setSubtitle(slide.subtitle);
    setCtaText(slide.cta_text);
    setCtaHref(slide.cta_href);
    setImageUrl(slide.image_url);
    setIsActive(slide.is_active);
  }

  async function handleUploadFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "hero");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudo subir imagen.");
      setImageUrl(json.url);
      onNotify("Imagen del banner subida.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error subiendo banner.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/admin/hero/${editingId}` : "/api/admin/hero";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          title,
          subtitle,
          cta_text: ctaText,
          cta_href: ctaHref,
          image_url: imageUrl,
          is_active: isActive,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudo guardar slide.");
      resetForm();
      await onRefresh();
      onNotify(editingId ? "Slide actualizado." : "Slide agregado al Hero Banner.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error guardando slide.");
    } finally {
      setSaving(false);
    }
  }

  async function handleReorder(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= slides.length) return;
    const copy = [...slides];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);

    try {
      const res = await fetch("/api/admin/hero", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: copy.map((s) => s.id) }),
      });
      if (!res.ok) throw new Error("No se pudo reordenar.");
      await onRefresh();
      onNotify("Orden del Hero Banner actualizado.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error reordenando slides.");
    }
  }

  async function handleDelete(slide: HeroSlide) {
    try {
      const res = await fetch(`/api/admin/hero/${slide.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("No se pudo eliminar slide.");
      await onRefresh();
      onNotify("Slide eliminado.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error eliminando slide.");
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-5">
      <form
        onSubmit={handleSave}
        className="bg-white border border-neutral-200 p-5 space-y-4 h-fit"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-black">
            {editingId ? "Editar slide" : "Nuevo slide Hero"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-neutral-500 hover:text-black inline-flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Cancelar
            </button>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700">
            Imagen del Banner
          </label>
          {imageUrl && (
            <div className="aspect-video bg-[#EAEAEA] overflow-hidden border border-neutral-200">
              <img
                src={imageUrl}
                alt="Preview hero"
                className="h-full w-full object-cover"
              />
            </div>
          )}
          <label className="w-full cursor-pointer inline-flex items-center justify-center gap-2 border border-black bg-neutral-50 hover:bg-black hover:text-white px-3 py-2 text-xs font-medium rounded transition">
            <Upload className="w-3.5 h-3.5" />
            {uploading ? "Subiendo imagen..." : "Subir imagen (16:9 recomendado)"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                void handleUploadFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          <input
            type="text"
            required
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="URL de imagen o /placeholders/hero/..."
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-xs focus:border-black focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
            Título (alt / referencia)
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. URBAN OVERSIZE"
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
            Subtítulo opcional
          </label>
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Ej. Nueva colección disponible en Tunja"
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
              Texto botón CTA
            </label>
            <input
              type="text"
              value={ctaText}
              onChange={(e) => setCtaText(e.target.value)}
              placeholder="Ver Camisetas"
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-xs focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
              Ancla / Enlace CTA
            </label>
            <input
              type="text"
              value={ctaHref}
              onChange={(e) => setCtaHref(e.target.value)}
              placeholder="#categoria-camisetas"
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-xs focus:border-black focus:outline-none"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 accent-black"
          />
          Slide activo en portada
        </label>

        <button
          type="submit"
          disabled={saving || uploading}
          className="w-full bg-black hover:bg-neutral-800 text-white py-2.5 px-4 text-sm font-medium rounded-md inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          {saving ? "Guardando..." : editingId ? "Actualizar slide" : "Agregar slide"}
        </button>
      </form>

      <div className="space-y-4">
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`bg-white border border-neutral-200 p-4 flex flex-col sm:flex-row gap-4 ${
              slide.is_active ? "" : "opacity-60"
            }`}
          >
            <div className="w-full sm:w-52 aspect-video bg-[#EAEAEA] shrink-0 overflow-hidden">
              <img
                src={slide.image_url}
                alt={slide.title || "Hero Slide"}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-black">
                    {slide.title || `Slide #${idx + 1}`}
                  </span>
                  {!slide.is_active && (
                    <span className="rounded-full bg-neutral-900 text-white px-2 py-0.5 text-[10px]">
                      Oculto
                    </span>
                  )}
                </div>
                {slide.subtitle && (
                  <p className="text-xs text-neutral-600 mt-1">{slide.subtitle}</p>
                )}
                {slide.cta_text && (
                  <p className="text-[11px] text-neutral-400 mt-1">
                    CTA: {slide.cta_text} ({slide.cta_href})
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleReorder(idx, -1)}
                  className="p-2 border border-neutral-200 rounded disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === slides.length - 1}
                  onClick={() => handleReorder(idx, 1)}
                  className="p-2 border border-neutral-200 rounded disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(slide)}
                  className="p-2 border border-neutral-200 rounded hover:border-black"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(slide)}
                  className="p-2 border border-red-200 text-red-600 rounded hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
