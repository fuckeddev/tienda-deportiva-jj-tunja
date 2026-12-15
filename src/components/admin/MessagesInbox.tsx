"use client";

import { CheckCheck, MailOpen, Trash2 } from "lucide-react";
import type { ContactMessage } from "@/lib/types";

interface MessagesInboxProps {
  messages: ContactMessage[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}

export default function MessagesInbox({
  messages,
  onRefresh,
  onNotify,
  onError,
}: MessagesInboxProps) {
  async function handleToggleRead(msg: ContactMessage) {
    try {
      const res = await fetch(`/api/admin/messages/${msg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_read: !msg.is_read }),
      });
      if (!res.ok) throw new Error("No se pudo actualizar el estado.");
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error actualizando mensaje.");
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("No se pudo eliminar mensaje.");
      await onRefresh();
      onNotify("Mensaje eliminado.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error eliminando mensaje.");
    }
  }

  if (messages.length === 0) {
    return (
      <div className="bg-white border border-neutral-200 p-10 text-center text-sm text-neutral-500">
        Aún no hay mensajes enviados desde la sección Contáctanos.
      </div>
    );
  }

  return (
    <div className="bg-white border border-neutral-200 divide-y divide-neutral-200">
      {messages.map((msg) => (
        <article
          key={msg.id}
          className={`p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
            msg.is_read ? "bg-white" : "bg-neutral-50"
          }`}
        >
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-black">{msg.name}</span>
              {!msg.is_read && (
                <span className="rounded-full bg-black text-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                  Nuevo
                </span>
              )}
              <span className="text-xs text-neutral-500">
                {new Date(msg.created_at).toLocaleString("es-CO")}
              </span>
            </div>

            <p className="text-xs text-neutral-600">
              Correo: <span className="font-medium text-black">{msg.email}</span>
              {msg.phone ? (
                <>
                  {" · "}Teléfono:{" "}
                  <span className="font-medium text-black">{msg.phone}</span>
                </>
              ) : null}
            </p>

            <p className="text-sm text-neutral-800 leading-relaxed pt-1 whitespace-pre-line">
              {msg.comment}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleToggleRead(msg)}
              className="inline-flex items-center gap-1.5 border border-neutral-300 hover:border-black px-3 py-1.5 text-xs font-medium rounded"
            >
              {msg.is_read ? (
                <>
                  <MailOpen className="w-3.5 h-3.5" /> Marcar no leído
                </>
              ) : (
                <>
                  <CheckCheck className="w-3.5 h-3.5" /> Marcar leído
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleDelete(msg.id)}
              className="p-2 border border-red-200 text-red-600 rounded hover:bg-red-50"
              aria-label="Eliminar mensaje"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
