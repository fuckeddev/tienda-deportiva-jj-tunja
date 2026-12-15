"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { formatCOP } from "@/lib/format";
import type { AvailabilityStatus, Category, Product } from "@/lib/types";

interface ProductsManagerProps {
  products: Product[];
  categories: Category[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}

interface EditableImage {
  image_url: string;
  alt_text: string;
}

const PRESET_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Oversize", "28", "30", "32", "34", "36"];

export default function ProductsManager({
  products,
  categories,
  onRefresh,
  onNotify,
  onError,
}: ProductsManagerProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [regularPrice, setRegularPrice] = useState("");
  const [hasPromoPrice, setHasPromoPrice] = useState(false);
  const [salePrice, setSalePrice] = useState("");
  const [sizes, setSizes] = useState<string[]>(["S", "M", "L", "XL"]);
  const [customSize, setCustomSize] = useState("");
  const [availabilityStatus, setAvailabilityStatus] =
    useState<AvailabilityStatus>("available");
  const [isActive, setIsActive] = useState(true);
  const [images, setImages] = useState<EditableImage[]>([]);
  const [manualImageUrl, setManualImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  const filtered = products.filter((p) => {
    const matchesCat =
      categoryFilter === "all" || p.category_id === categoryFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  function openCreateModal() {
    setEditingId(null);
    setName("");
    setCategoryId(categories[0]?.id ?? "");
    setDescription("");
    setRegularPrice("");
    setHasPromoPrice(false);
    setSalePrice("");
    setSizes(["S", "M", "L", "XL"]);
    setCustomSize("");
    setAvailabilityStatus("available");
    setIsActive(true);
    setImages([]);
    setManualImageUrl("");
    setModalOpen(true);
  }

  function openEditModal(product: Product) {
    setEditingId(product.id);
    setName(product.name);
    setCategoryId(product.category_id);
    setDescription(product.description);
    setRegularPrice(String(product.regular_price));
    const activePromo = product.sale_price !== null;
    setHasPromoPrice(activePromo);
    setSalePrice(activePromo ? String(product.sale_price) : "");
    setSizes(product.sizes ?? []);
    setCustomSize("");
    setAvailabilityStatus(product.availability_status);
    setIsActive(product.is_active);
    setImages(
      (product.images ?? []).map((img) => ({
        image_url: img.image_url,
        alt_text: img.alt_text,
      }))
    );
    setManualImageUrl("");
    setModalOpen(true);
  }

  function toggleSize(size: string) {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  }

  function addCustomSize() {
    const clean = customSize.trim();
    if (!clean) return;
    if (!sizes.includes(clean)) {
      setSizes((prev) => [...prev, clean]);
    }
    setCustomSize("");
  }

  async function handleFileUpload(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    try {
      const uploadedList: EditableImage[] = [];
      for (const file of Array.from(fileList)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", "products");
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Error subiendo imagen.");
        }
        uploadedList.push({
          image_url: data.url,
          alt_text: name.trim() || "Prenda Tienda Deportiva JJ",
        });
      }
      setImages((prev) => [...prev, ...uploadedList]);
      onNotify(`${uploadedList.length} imagen(es) subida(s).`);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error subiendo archivos.");
    } finally {
      setUploading(false);
    }
  }

  function addManualImage() {
    const clean = manualImageUrl.trim();
    if (!clean) return;
    setImages((prev) => [
      ...prev,
      { image_url: clean, alt_text: name.trim() || "Prenda Tienda Deportiva JJ" },
    ]);
    setManualImageUrl("");
  }

  function moveImage(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        id: editingId,
        category_id: categoryId,
        name,
        description,
        regular_price: Number(regularPrice),
        sale_price: hasPromoPrice && salePrice.trim() ? Number(salePrice) : null,
        sizes,
        availability_status: availabilityStatus,
        is_active: isActive,
        images: images.map((img, idx) => ({
          image_url: img.image_url,
          alt_text: img.alt_text || name,
          sort_order: idx,
        })),
      };

      const url = editingId
        ? `/api/admin/products/${editingId}`
        : "/api/admin/products";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "No se pudo guardar la prenda.");
      }

      setModalOpen(false);
      await onRefresh();
      onNotify(editingId ? "Prenda actualizada." : "Prenda creada en catálogo.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error guardando prenda.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(product: Product) {
    setBusyId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !product.is_active }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudo actualizar estado.");
      await onRefresh();
      onNotify(
        !product.is_active
          ? `"${product.name}" visible en el catálogo.`
          : `"${product.name}" ocultada del catálogo.`
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error al cambiar visibilidad.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(product: Product) {
    setBusyId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudo eliminar.");
      await onRefresh();
      onNotify(`Prenda "${product.name}" eliminada.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error eliminando prenda.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-neutral-200 p-4">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar prenda..."
              className="w-full rounded-md border border-neutral-300 pl-9 pr-3 py-2 text-sm focus:border-black focus:outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-md border border-neutral-300 px-3 py-2 text-sm bg-white focus:border-black focus:outline-none"
          >
            <option value="all">Todas las categorías ({products.length})</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          disabled={categories.length === 0}
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 bg-black hover:bg-neutral-800 text-white px-4 py-2.5 text-sm font-medium rounded-md disabled:opacity-50 transition"
        >
          <Plus className="w-4 h-4" />
          Nueva prenda
        </button>
      </div>

      {/* Product List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-neutral-200 p-10 text-center text-sm text-neutral-500">
          No hay prendas para mostrar con este filtro.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((product) => {
            const thumb = product.images[0]?.image_url;
            const hasOffer =
              product.sale_price !== null &&
              product.sale_price < product.regular_price;

            return (
              <div
                key={product.id}
                className={`bg-white border border-neutral-200 p-4 flex gap-4 ${
                  product.is_active ? "" : "opacity-60"
                }`}
              >
                <div className="w-24 aspect-[4/5] bg-[#EAEAEA] shrink-0 overflow-hidden">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                        {categoryNameById.get(product.category_id) ?? "Sin categoría"}
                      </span>
                      {hasOffer && (
                        <span className="rounded-full bg-neutral-100 border border-neutral-300 px-2 py-0.5 text-[10px] font-semibold">
                          3+ prendas / Outfit
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          product.availability_status === "sold_out"
                            ? "bg-neutral-200 text-neutral-700"
                            : "bg-emerald-100 text-emerald-900"
                        }`}
                      >
                        {product.availability_status === "sold_out"
                          ? "Agotado"
                          : "Disponible"}
                      </span>
                      {!product.is_active && (
                        <span className="rounded-full bg-neutral-900 text-white px-2 py-0.5 text-[10px] font-semibold">
                          Oculto
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-black line-clamp-1">
                      {product.name}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs">
                      <span className="font-bold text-black">
                        {formatCOP(product.regular_price)}
                      </span>
                      {hasOffer && product.sale_price !== null && (
                        <span className="text-emerald-800 font-semibold">
                          {formatCOP(product.sale_price)} (3+ prendas / outfit)
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-[11px] text-neutral-500">
                      Fotos: {product.images.length} · Tallas:{" "}
                      {product.sizes.join(", ")}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      className="inline-flex items-center gap-1 border border-neutral-300 hover:border-black px-2.5 py-1.5 text-xs font-medium rounded transition"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      disabled={busyId === product.id}
                      onClick={() => handleToggleActive(product)}
                      className="inline-flex items-center gap-1 border border-neutral-300 hover:border-black px-2.5 py-1.5 text-xs font-medium rounded transition"
                    >
                      {product.is_active ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" /> Ocultar
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" /> Activar
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === product.id}
                      onClick={() => handleDelete(product)}
                      className="inline-flex items-center gap-1 border border-red-200 text-red-700 hover:bg-red-50 px-2.5 py-1.5 text-xs font-medium rounded transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-0 sm:p-4">
          <div className="w-full h-full sm:h-auto sm:max-h-[92dvh] sm:max-w-2xl bg-white overflow-y-auto p-5 sm:p-7 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-200 mb-5">
              <h2 className="text-lg font-bold text-black">
                {editingId ? "Editar prenda" : "Nueva prenda"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-neutral-500 hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                    Nombre de la prenda
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Hoodie Heavyweight Negro"
                    className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                    Categoría
                  </label>
                  <select
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm bg-white focus:border-black focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                    Precio regular (COP)
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    step={500}
                    value={regularPrice}
                    onChange={(e) => setRegularPrice(e.target.value)}
                    placeholder="95000"
                    className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                    Estado
                  </label>
                  <select
                    value={availabilityStatus}
                    onChange={(e) =>
                      setAvailabilityStatus(e.target.value as AvailabilityStatus)
                    }
                    className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm bg-white focus:border-black focus:outline-none"
                  >
                    <option value="available">Disponible</option>
                    <option value="sold_out">Agotado</option>
                  </select>
                </div>
              </div>

              <div className="rounded-md border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-neutral-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasPromoPrice}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setHasPromoPrice(checked);
                      if (!checked) setSalePrice("");
                    }}
                    className="h-4 w-4 accent-black"
                  />
                  Activar precio después de 3 prendas u outfit completo
                </label>

                {hasPromoPrice && (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                      Precio después de 3 prendas u outfit completo (COP)
                    </label>
                    <input
                      type="number"
                      required
                      min={500}
                      step={500}
                      value={salePrice}
                      onChange={(e) => setSalePrice(e.target.value)}
                      placeholder="79000"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-black focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Sizes */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Tallas disponibles
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {PRESET_SIZES.map((sz) => {
                    const selected = sizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleSize(sz)}
                        className={`px-2.5 py-1 text-xs font-medium border rounded transition ${
                          selected
                            ? "bg-black text-white border-black"
                            : "bg-white text-neutral-700 border-neutral-300 hover:border-black"
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customSize}
                    onChange={(e) => setCustomSize(e.target.value)}
                    placeholder="Otra talla (ej. Única)"
                    className="flex-1 rounded-md border border-neutral-300 px-3 py-1.5 text-xs focus:border-black focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addCustomSize}
                    className="border border-neutral-300 hover:border-black px-3 py-1.5 text-xs font-medium rounded"
                  >
                    Agregar talla
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1">
                  Descripción
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Material, gramaje, corte (boxy/oversize/fit)..."
                  className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-black focus:outline-none"
                />
              </div>

              {/* Images upload & reorder */}
              <div className="border border-neutral-200 p-4 bg-neutral-50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-black">
                      Imágenes (Frente / Espalda / Detalle)
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      La #1 es la foto principal; la #2 aparece al pasar el cursor con flechas.
                    </p>
                  </div>

                  <label className="cursor-pointer inline-flex items-center gap-1.5 bg-black hover:bg-neutral-800 text-white px-3 py-2 text-xs font-medium rounded transition">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? "Subiendo..." : "Subir fotos"}
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => {
                        void handleFileUpload(e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={manualImageUrl}
                    onChange={(e) => setManualImageUrl(e.target.value)}
                    placeholder="O pega URL directa / ruta /placeholders/..."
                    className="flex-1 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs focus:border-black focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addManualImage}
                    className="border border-neutral-300 bg-white hover:border-black px-3 py-1.5 text-xs font-medium rounded"
                  >
                    Añadir URL
                  </button>
                </div>

                {images.length > 0 && (
                  <div className="space-y-2">
                    {images.map((img, idx) => (
                      <div
                        key={`${img.image_url}-${idx}`}
                        className="flex items-center gap-3 bg-white border border-neutral-200 p-2"
                      >
                        <img
                          src={img.image_url}
                          alt={img.alt_text}
                          className="h-12 w-10 object-cover bg-[#EAEAEA] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-semibold text-black">
                            Foto #{idx + 1}{" "}
                            {idx === 0 ? "(Frente)" : idx === 1 ? "(Espalda)" : ""}
                          </p>
                          <p className="text-[11px] text-neutral-500 truncate">
                            {img.image_url}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveImage(idx, -1)}
                            className="p-1.5 border border-neutral-200 rounded disabled:opacity-30"
                            title="Subir orden"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === images.length - 1}
                            onClick={() => moveImage(idx, 1)}
                            className="p-1.5 border border-neutral-200 rounded disabled:opacity-30"
                            title="Bajar orden"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setImages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="p-1.5 border border-red-200 text-red-600 rounded"
                            title="Quitar imagen"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-neutral-800">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-black"
                />
                Visible en el catálogo público
              </label>

              <div className="pt-3 border-t border-neutral-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="border border-neutral-300 px-4 py-2 text-sm font-medium rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="bg-black hover:bg-neutral-800 text-white px-5 py-2 text-sm font-medium rounded-md disabled:opacity-50"
                >
                  {saving ? "Guardando..." : "Guardar prenda"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

