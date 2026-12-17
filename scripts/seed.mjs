import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { createClient } from "@supabase/supabase-js";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env.local"));
loadEnvFile(path.resolve(process.cwd(), ".env"));

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const BACKEND_RPC_SECRET = process.env.BACKEND_RPC_SECRET;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !BACKEND_RPC_SECRET) {
  console.error(
    "Faltan variables de entorno requeridas: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY o BACKEND_RPC_SECRET."
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL;
const ADMIN_USERNAME = process.env.SEED_ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD;

if (!ADMIN_EMAIL || !ADMIN_USERNAME || !ADMIN_PASSWORD) {
  console.error(
    "Faltan variables de entorno requeridas para seed: SEED_ADMIN_EMAIL, SEED_ADMIN_USERNAME y SEED_ADMIN_PASSWORD."
  );
  process.exit(1);
}

const categories = [
  {
    name: "New Arrivals",
    slug: "new-arrivals",
    badge_text: "NUEVO",
    show_badge: true,
    sort_order: 0,
    is_active: true,
  },
  {
    name: "Camisetas",
    slug: "camisetas",
    badge_text: "DISPONIBLE EN TIENDA",
    show_badge: true,
    sort_order: 1,
    is_active: true,
  },
  {
    name: "Hoodies",
    slug: "hoodies",
    badge_text: "DISPONIBLE EN TIENDA",
    show_badge: true,
    sort_order: 2,
    is_active: true,
  },
  {
    name: "Conjuntos",
    slug: "conjuntos",
    badge_text: null,
    show_badge: false,
    sort_order: 3,
    is_active: true,
  },
  {
    name: "Pantalón",
    slug: "pantalon",
    badge_text: null,
    show_badge: false,
    sort_order: 4,
    is_active: true,
  },
  {
    name: "Deportiva",
    slug: "deportiva",
    badge_text: "DISPONIBLE EN TIENDA",
    show_badge: true,
    sort_order: 5,
    is_active: true,
  },
];

const products = [
  {
    category_slug: "new-arrivals",
    name: "Camiseta Boxy Fit JJ Essential Negra",
    slug: "camiseta-boxy-fit-jj-essential-negra",
    description:
      "Camiseta urbana de corte boxy oversize confeccionada en algodón peinado de 260 gramos. Caída estructurada en hombros y estampado minimalista posterior.",
    regular_price: 95000,
    sale_price: 79000,
    sizes: ["S", "M", "L", "XL", "Oversize"],
    availability_status: "available",
    is_active: true,
    sort_order: 0,
    images: [
      {
        image_url: "/placeholders/products/tee-black-front.svg",
        alt_text: "Camiseta Boxy Fit JJ Essential Negra vista frontal",
        sort_order: 0,
      },
      {
        image_url: "/placeholders/products/tee-black-back.svg",
        alt_text: "Camiseta Boxy Fit JJ Essential Negra vista posterior",
        sort_order: 1,
      },
    ],
  },
  {
    category_slug: "new-arrivals",
    name: "Hoodie Heavyweight Tunja Blanco Hueso",
    slug: "hoodie-heavyweight-tunja-blanco-hueso",
    description:
      "Buzo con capota doble tela y algodón perchado de alto gramaje ideal para el clima de Tunja. Puños acanalados de alta recuperación y bolsillo canguro amplio.",
    regular_price: 185000,
    sale_price: null,
    sizes: ["S", "M", "L", "XL", "Oversize"],
    availability_status: "available",
    is_active: true,
    sort_order: 1,
    images: [
      {
        image_url: "/placeholders/products/hoodie-bone-front.svg",
        alt_text: "Hoodie Heavyweight Tunja Blanco Hueso frente",
        sort_order: 0,
      },
      {
        image_url: "/placeholders/products/hoodie-bone-back.svg",
        alt_text: "Hoodie Heavyweight Tunja Blanco Hueso espalda",
        sort_order: 1,
      },
    ],
  },
  {
    category_slug: "camisetas",
    name: "Camiseta Oversize Estudio Blanco Hueso",
    slug: "camiseta-oversize-estudio-blanco-hueso",
    description:
      "Diseño limpio en tono blanco hueso con cuello redondo acanalado grueso y tela fresca de uso diario. Versátil para combinar con joggers o denim.",
    regular_price: 92000,
    sale_price: null,
    sizes: ["S", "M", "L", "XL", "Oversize"],
    availability_status: "available",
    is_active: true,
    sort_order: 2,
    images: [
      {
        image_url: "/placeholders/products/tee-bone-front.svg",
        alt_text: "Camiseta Oversize Estudio Blanco Hueso frente",
        sort_order: 0,
      },
      {
        image_url: "/placeholders/products/tee-bone-back.svg",
        alt_text: "Camiseta Oversize Estudio Blanco Hueso espalda",
        sort_order: 1,
      },
    ],
  },
  {
    category_slug: "camisetas",
    name: "Camiseta Drop Shoulder Gris Cemento",
    slug: "camiseta-drop-shoulder-gris-cemento",
    description:
      "Corte de hombro caído en gris cemento neutro. Costuras reforzadas y acabado suave prelavado que evita encogimiento.",
    regular_price: 95000,
    sale_price: 75000,
    sizes: ["M", "L", "XL", "Oversize"],
    availability_status: "available",
    is_active: true,
    sort_order: 3,
    images: [
      {
        image_url: "/placeholders/products/tee-grey-front.svg",
        alt_text: "Camiseta Drop Shoulder Gris Cemento frente",
        sort_order: 0,
      },
      {
        image_url: "/placeholders/products/tee-grey-back.svg",
        alt_text: "Camiseta Drop Shoulder Gris Cemento espalda",
        sort_order: 1,
      },
    ],
  },
  {
    category_slug: "hoodies",
    name: "Hoodie Boxy Carbón 420g",
    slug: "hoodie-boxy-carbon-420g",
    description:
      "Nuestra silueta insignia de invierno urbano en 420 gramos. Térmica, estructurada y con gráfico minimalista posterior en contraste limpio.",
    regular_price: 195000,
    sale_price: 165000,
    sizes: ["S", "M", "L", "XL"],
    availability_status: "available",
    is_active: true,
    sort_order: 4,
    images: [
      {
        image_url: "/placeholders/products/hoodie-charcoal-front.svg",
        alt_text: "Hoodie Boxy Carbon 420g frente",
        sort_order: 0,
      },
      {
        image_url: "/placeholders/products/hoodie-charcoal-back.svg",
        alt_text: "Hoodie Boxy Carbon 420g espalda",
        sort_order: 1,
      },
    ],
  },
  {
    category_slug: "hoodies",
    name: "Hoodie Street Minimal Arena",
    slug: "hoodie-street-minimal-arena",
    description:
      "Tono arena neutro con tacto suave al interior. Ideal para entrenar al aire libre temprano o armar un outfit urbano relajado.",
    regular_price: 180000,
    sale_price: null,
    sizes: ["S", "M", "L", "Oversize"],
    availability_status: "available",
    is_active: true,
    sort_order: 5,
    images: [
      {
        image_url: "/placeholders/products/hoodie-sand-front.svg",
        alt_text: "Hoodie Street Minimal Arena frente",
        sort_order: 0,
      },
      {
        image_url: "/placeholders/products/hoodie-sand-back.svg",
        alt_text: "Hoodie Street Minimal Arena espalda",
        sort_order: 1,
      },
    ],
  },
  {
    category_slug: "conjuntos",
    name: "Conjunto Track Urban Negro Total",
    slug: "conjunto-track-urban-negro-total",
    description:
      "Conjunto completo de chaqueta deportiva liviana con cierre frontal y jogger a juego en tejido técnico antifluido de secado rápido.",
    regular_price: 260000,
    sale_price: 229000,
    sizes: ["S", "M", "L", "XL"],
    availability_status: "available",
    is_active: true,
    sort_order: 6,
    images: [
      {
        image_url: "/placeholders/products/set-black-front.svg",
        alt_text: "Conjunto Track Urban Negro Total frente",
        sort_order: 0,
      },
      {
        image_url: "/placeholders/products/set-black-back.svg",
        alt_text: "Conjunto Track Urban Negro Total espalda",
        sort_order: 1,
      },
    ],
  },
  {
    category_slug: "conjuntos",
    name: "Conjunto Fleece Monocromo Gris",
    slug: "conjunto-fleece-monocromo-gris",
    description:
      "Conjunto de sudadera y buzo en algodón fleece suave. Pretina elástica con cordón ajustable y bolsillos profundos para celular y llaves.",
    regular_price: 245000,
    sale_price: null,
    sizes: ["S", "M", "L", "XL"],
    availability_status: "available",
    is_active: true,
    sort_order: 7,
    images: [
      {
        image_url: "/placeholders/products/set-grey-front.svg",
        alt_text: "Conjunto Fleece Monocromo Gris frente",
        sort_order: 0,
      },
      {
        image_url: "/placeholders/products/set-grey-back.svg",
        alt_text: "Conjunto Fleece Monocromo Gris espalda",
        sort_order: 1,
      },
    ],
  },
  {
    category_slug: "pantalon",
    name: "Jogger Cargo Técnico Grafito",
    slug: "jogger-cargo-tecnico-grafito",
    description:
      "Jogger con bolsillos cargo laterales con tapa, tela micro-elástica cómoda para movimiento y bota semi-ajustada.",
    regular_price: 155000,
    sale_price: 135000,
    sizes: ["28", "30", "32", "34", "36"],
    availability_status: "available",
    is_active: true,
    sort_order: 8,
    images: [
      {
        image_url: "/placeholders/products/pant-cargo-front.svg",
        alt_text: "Jogger Cargo Tecnico Grafito frente",
        sort_order: 0,
      },
      {
        image_url: "/placeholders/products/pant-cargo-back.svg",
        alt_text: "Jogger Cargo Tecnico Grafito espalda",
        sort_order: 1,
      },
    ],
  },
  {
    category_slug: "pantalon",
    name: "Pantalón Baggy Studio Negro",
    slug: "pantalon-baggy-studio-negro",
    description:
      "Pantalón ancho estilo streetwear con caída recta sobre el calzado, cintura cómoda y bolsillos posteriores reforzados.",
    regular_price: 148000,
    sale_price: null,
    sizes: ["S", "M", "L", "XL"],
    availability_status: "available",
    is_active: true,
    sort_order: 9,
    images: [
      {
        image_url: "/placeholders/products/pant-baggy-front.svg",
        alt_text: "Pantalon Baggy Studio Negro frente",
        sort_order: 0,
      },
      {
        image_url: "/placeholders/products/pant-baggy-back.svg",
        alt_text: "Pantalon Baggy Studio Negro espalda",
        sort_order: 1,
      },
    ],
  },
  {
    category_slug: "deportiva",
    name: "Camiseta Dry-Fit Compresión Negra",
    slug: "camiseta-dry-fit-compresion-negra",
    description:
      "Prenda deportiva de ajuste anatómico con tecnología de secado rápido y ventilación lateral para gimnasio, fútbol o running.",
    regular_price: 88000,
    sale_price: 72000,
    sizes: ["S", "M", "L", "XL"],
    availability_status: "available",
    is_active: true,
    sort_order: 10,
    images: [
      {
        image_url: "/placeholders/products/sport-dryfit-front.svg",
        alt_text: "Camiseta Dry-Fit Compresion Negra frente",
        sort_order: 0,
      },
      {
        image_url: "/placeholders/products/sport-dryfit-back.svg",
        alt_text: "Camiseta Dry-Fit Compresion Negra espalda",
        sort_order: 1,
      },
    ],
  },
  {
    category_slug: "deportiva",
    name: "Chaqueta Rompevientos Running Tunja",
    slug: "chaqueta-rompevientos-running-tunja",
    description:
      "Rompevientos ultraliviano repelente a lloviznas y viento frío de la mañana en Tunja. Capota ergonómica y cierre completo.",
    regular_price: 175000,
    sale_price: null,
    sizes: ["S", "M", "L", "XL"],
    availability_status: "sold_out",
    is_active: true,
    sort_order: 11,
    images: [
      {
        image_url: "/placeholders/products/sport-wind-front.svg",
        alt_text: "Chaqueta Rompevientos Running Tunja frente",
        sort_order: 0,
      },
      {
        image_url: "/placeholders/products/sport-wind-back.svg",
        alt_text: "Chaqueta Rompevientos Running Tunja espalda",
        sort_order: 1,
      },
    ],
  },
];

const heroSlides = [
  {
    title: "URBAN OVERSIZE",
    subtitle: "Nueva colección streetwear y deportiva disponible en Tunja.",
    cta_text: "Ver New Arrivals",
    cta_href: "#categoria-new-arrivals",
    image_url: "/placeholders/hero/slide-1.svg",
    sort_order: 0,
    is_active: true,
  },
  {
    title: "LÍNEA PERFORMANCE",
    subtitle: "Prendas técnicas diseñadas para entrenar todos los días.",
    cta_text: "Explorar Deportiva",
    cta_href: "#categoria-deportiva",
    image_url: "/placeholders/hero/slide-2.svg",
    sort_order: 1,
    is_active: true,
  },
  {
    title: "TIENDA FÍSICA TUNJA",
    subtitle: "Pruébate tu talla o aparta tu prenda al instante por WhatsApp.",
    cta_text: "Contáctanos",
    cta_href: "#contacto",
    image_url: "/placeholders/hero/slide-3.svg",
    sort_order: 2,
    is_active: true,
  },
];

const faqs = [
  {
    question: "¿Cómo puedo consultar disponibilidad o comprar una prenda?",
    answer:
      "Nuestro catálogo web funciona para exhibir nuestras referencias actualizadas. Haz clic en cualquier prenda y presiona «Preguntar por WhatsApp» para confirmar tu talla exacta, reservarla o recibir asesoría personalizada al instante.",
    sort_order: 0,
    is_active: true,
  },
  {
    question: "¿Tienen tienda física en Tunja?",
    answer:
      "Sí. Atendemos presencialmente en Tunja, Boyacá, donde puedes ver la calidad de nuestras telas, medirte hoodies oversize, camisetas o conjuntos deportivos y llevarte tus prendas el mismo día.",
    sort_order: 1,
    is_active: true,
  },
  {
    question: "¿Cómo elijo mi talla en camisetas y hoodies Oversize?",
    answer:
      "Las referencias Oversize y Boxy Fit tienen una horma más amplia en hombros y pecho. Si prefieres un calce tradicional, te sugerimos pedir una talla menos o escribirnos por WhatsApp con tu estatura y peso para recomendarte la ideal.",
    sort_order: 2,
    is_active: true,
  },
  {
    question: "¿Hacen envíos dentro de Tunja y a otros municipios de Boyacá o el país?",
    answer:
      "Sí, realizamos entregas rápidas el mismo día en Tunja y envíos nacionales seguros por transportadora a toda Colombia.",
    sort_order: 3,
    is_active: true,
  },
  {
    question: "¿Qué medios de pago aceptan y cómo funcionan los cambios?",
    answer:
      "Aceptamos efectivo en tienda, Nequi, Daviplata y transferencias Bancolombia. Los cambios por talla aplican dentro de los 8 días siguientes conservando la prenda con sus etiquetas originales y sin uso.",
    sort_order: 4,
    is_active: true,
  },
];

const storeSettings = {
  store_name: "Tienda Deportiva JJ",
  city: "Tunja, Boyacá",
  store_address: "Tunja, Boyacá — Atención presencial y domicilios",
  announcement_bar_text:
    "TIENDA FÍSICA EN TUNJA • ROPA DEPORTIVA & URBAN OVERSIZE • CONSULTA POR WHATSAPP",
  whatsapp_number: "573100000000",
  whatsapp_default_message:
    "Hola Tienda Deportiva JJ Tunja, vi el catálogo digital y quiero consultar disponibilidad.",
};

async function main() {
  console.log("1/2 Creando/actualizando usuario administrador inicial...");
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

  const { data: adminData, error: adminErr } = await supabase.rpc(
    "srv_upsert_admin_user",
    {
      p_secret: BACKEND_RPC_SECRET,
      p_email: ADMIN_EMAIL,
      p_username: ADMIN_USERNAME,
      p_full_name: "Administrador Tienda Deportiva JJ Tunja",
      p_password_hash: passwordHash,
    }
  );

  if (adminErr) {
    throw new Error(`Error creando admin: ${adminErr.message}`);
  }
  console.log("Admin listo:", adminData);

  console.log("2/2 Poblando categorías, prendas, hero banner, FAQs y ajustes...");
  const { data: seedResult, error: seedErr } = await supabase.rpc(
    "srv_reset_and_seed_demo_catalog",
    {
      p_secret: BACKEND_RPC_SECRET,
      p_categories: categories,
      p_products: products,
      p_slides: heroSlides,
      p_faqs: faqs,
      p_settings: storeSettings,
    }
  );

  if (seedErr) {
    throw new Error(`Error ejecutando seed de catálogo: ${seedErr.message}`);
  }

  console.log("Seed completado con éxito:", seedResult);
}

main().catch((err) => {
  console.error("Seed fallido:", err);
  process.exit(1);
});

