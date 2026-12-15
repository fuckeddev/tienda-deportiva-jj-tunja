"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from "lucide-react";
import type { Category } from "@/lib/types";

interface CategoriesManagerProps {
  categories: Category[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}

export default function CategoriesManager({
  categories,
  onRefresh,
  onNotify,
  onError,
}: CategoriesManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [badgeText, setBadgeText] = useState("DISPONIBLE EN TIENDA");
  const [showBadge, setShowBadge] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingId(null);
    setName("");
    setBadgeText("DISPONIBLE EN TIENDA");
    setShowBadge(false);
    setIsActive(true);
  }

  function startEdit(cat: Category) {
    setEditingId(cat.id);
    setName(cat.name);
    setBadgeText(cat.badge_text ?? "");
    setShowBadge(cat.show_badge);
    setIsActive(cat.is_active);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId
        ? `/api/admin/categories/${editingId}`
        : "/api/admin/categories";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          name,
          badge_text: badgeText.trim() || null,
          show_badge: showBadge,
          is_active: isActive,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Error guardando categoría.");
      resetForm();
      await onRefresh();
      onNotify(editingId ? "Categoría actualizada." : "Categoría creada.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error guardando categoría.");
    } finally {
      setSaving(false);
    }
  }

  async function handleReorder(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= categories.length) return;
    const ordered = [...categories];
    const [moved] = ordered.splice(idx, 1);
    ordered.splice(target, 0, moved);

    try {
      const res = await fetch("/api/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: ordered.map((c) => c.id) }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudo reordenar.");
      await onRefresh();
      onNotify("Orden de categorías actualizado.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error reordenando.");
    }
  }

  async function handleDelete(cat: Category) {
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudo eliminar.");
      await onRefresh();
      onNotify(`Categoría "${cat.name}" eliminada.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error eliminando.");
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-neutral-200 p-5 space-y-4 h-fit"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-black">
            {editingId ? "Editar categoría" : "Nueva categoría"}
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

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
            Nombre
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Camisetas, Hoodies, New Arrivals"
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
          />
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-neutral-800">
          <input
            type="checkbox"
            checked={showBadge}
            onChange={(e) => setShowBadge(e.target.checked)}
            className="h-4 w-4 accent-black"
          />
          Mostrar píldora verde junto al título
        </label>

        {showBadge && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
              Texto de la píldora
            </label>
            <input
              type="text"
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              placeholder="DISPONIBLE EN TIENDA"
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
            />
          </div>
        )}

        <label className="flex items-center gap-2 text-xs font-medium text-neutral-800">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 accent-black"
          />
          Categoría activa en el catálogo
        </label>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-black hover:bg-neutral-800 text-white py-2.5 px-4 text-sm font-medium rounded-md inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          {saving
            ? "Guardando..."
            : editingId
              ? "Guardar cambios"
              : "Crear categoría"}
        </button>
      </form>

      <div className="bg-white border border-neutral-200 divide-y divide-neutral-200 h-fit">
        {categories.map((cat, idx) => (
          <div
            key={cat.id}
            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-black">{cat.name}</span>
                {cat.show_badge && cat.badge_text && (
                  <span className="rounded-full bg-emerald-200 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-900">
                    {cat.badge_text}
                  </span>
                )}
                {!cat.is_active && (
                  <span className="rounded-full bg-neutral-900 text-white px-2 py-0.5 text-[10px] font-semibold">
                    Oculta
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-500">Slug: {cat.slug}</p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => handleReorder(idx, -1)}
                className="p-2 border border-neutral-200 rounded disabled:opacity-30"
                title="Subir"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === categories.length - 1}
                onClick={() => handleReorder(idx, 1)}
                className="p-2 border border-neutral-200 rounded disabled:opacity-30"
                title="Bajar"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => startEdit(cat)}
                className="p-2 border border-neutral-200 rounded hover:border-black"
                title="Editar"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(cat)}
                className="p-2 border border-red-200 text-red-600 rounded hover:bg-red-50"
                title="Eliminar"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
