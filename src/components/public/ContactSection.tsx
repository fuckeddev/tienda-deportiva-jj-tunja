"use client";

import { useState, type FormEvent } from "react";
import type { SocialLink } from "@/lib/types";
import { SocialIcon } from "./SocialIcons";

interface ContactSectionProps {
  socialLinks?: SocialLink[];
}

export default function ContactSection({ socialLinks = [] }: ContactSectionProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, comment }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "No pudimos enviar tu mensaje.");
      }
      setName("");
      setEmail("");
      setPhone("");
      setComment("");
      setSuccessMsg("Mensaje enviado correctamente. ¡Gracias por contactarnos!");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Ocurrió un error al enviar."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="contacto" className="py-14 sm:py-20 bg-white border-t border-neutral-100">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-black text-center mb-8">
          Contáctanos
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Fila 1 (2 columnas): Nombre y Correo electrónico */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre"
              aria-label="Nombre"
              className="w-full rounded-md border border-neutral-300 bg-white px-4 py-3 text-sm text-black placeholder:text-neutral-500 focus:border-black focus:outline-none transition"
            />
            <input
              type="email"
              required
              maxLength={140}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Correo electrónico"
              aria-label="Correo electrónico"
              className="w-full rounded-md border border-neutral-300 bg-white px-4 py-3 text-sm text-black placeholder:text-neutral-500 focus:border-black focus:outline-none transition"
            />
          </div>

          {/* Fila 2 (ancho completo): Teléfono */}
          <div>
            <input
              type="tel"
              maxLength={40}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Teléfono"
              aria-label="Teléfono"
              className="w-full rounded-md border border-neutral-300 bg-white px-4 py-3 text-sm text-black placeholder:text-neutral-500 focus:border-black focus:outline-none transition"
            />
          </div>

          {/* Fila 3 (ancho completo): Comentario */}
          <div>
            <textarea
              rows={5}
              required
              maxLength={2000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Comentario"
              aria-label="Comentario"
              className="w-full rounded-md border border-neutral-300 bg-white px-4 py-3 text-sm text-black placeholder:text-neutral-500 focus:border-black focus:outline-none transition resize-y"
            />
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-red-600">{errorMsg}</p>
          )}
          {successMsg && (
            <p className="text-xs font-medium text-emerald-700">{successMsg}</p>
          )}

          {/* Botón Enviar en negro sólido alineado a la izquierda */}
          <div className="flex justify-start pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="bg-black hover:bg-neutral-800 text-white px-8 py-3 text-sm font-medium rounded-sm disabled:opacity-50 transition"
            >
              {submitting ? "Enviando..." : "Enviar"}
            </button>
          </div>
        </form>

        {socialLinks.length > 0 && (
          <div className="border-t border-neutral-200 mt-10 pt-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500 mb-4">
              También puedes seguirnos en redes
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {socialLinks.map((item, idx) => (
                <a
                  key={`${item.platform}-${idx}`}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-neutral-300 hover:border-black hover:bg-black hover:text-white px-4 py-2 text-xs font-medium text-neutral-900 rounded-sm transition"
                >
                  <SocialIcon platform={item.platform} className="w-4 h-4" />
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

