"use client";

import { trackStoreEvent } from "@/lib/analyticsClient";
import { buildWhatsAppStoreUrl } from "@/lib/format";

interface FloatingWhatsAppProps {
  phoneNumber: string;
  defaultMessage: string;
}

export default function FloatingWhatsApp({
  phoneNumber,
  defaultMessage,
}: FloatingWhatsAppProps) {
  const href = buildWhatsAppStoreUrl(phoneNumber, defaultMessage);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackStoreEvent("whatsapp_floating")}
      aria-label="Consultar por WhatsApp"
      title="Escríbenos por WhatsApp"
      className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-lg hover:scale-105 flex items-center justify-center transition"
    >
      <svg
        viewBox="0 0 32 32"
        className="w-7 h-7 fill-current"
        aria-hidden="true"
      >
        <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.36.617 4.66 1.79 6.688L2.667 29.333l6.82-1.787A13.28 13.28 0 0 0 16.004 29.333C23.367 29.333 29.333 23.36 29.333 16S23.367 2.667 16.004 2.667zm7.768 18.89c-.325.918-1.91 1.753-2.63 1.86-.693.103-1.568.147-2.532-.16-.585-.186-1.335-.433-2.297-.85-4.04-1.744-6.678-5.826-6.88-6.094-.202-.267-1.644-2.186-1.644-4.17 0-1.983 1.04-2.96 1.409-3.363.37-.404.806-.505 1.074-.505.268 0 .537.003.772.014.248.012.58-.094.906.692.325.785 1.11 2.712 1.208 2.91.097.198.163.43.033.697-.13.268-.195.435-.39.666-.195.23-.41.515-.586.692-.195.195-.398.406-.17.798.227.392 1.01 1.666 2.167 2.697 1.49 1.329 2.747 1.74 3.137 1.936.39.195.618.163.845-.097.227-.26.976-1.14 1.236-1.531.26-.391.52-.325.878-.195.357.13 2.275 1.073 2.665 1.268.39.195.65.293.748.456.098.162.098.943-.227 1.861z" />
      </svg>
    </a>
  );
}

