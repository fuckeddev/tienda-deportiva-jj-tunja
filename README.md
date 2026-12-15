# Tienda Deportiva JJ — Tunja (Catálogo Digital Web)

Catálogo digital minimalista de ropa deportiva y urbana (**Tienda Deportiva JJ**, Tunja, Boyacá) con arquitectura Full-Stack sobre **Next.js (App Router)**, **PostgreSQL / Supabase**, almacenamiento real de imágenes, API REST protegida con JWT `HttpOnly` + `bcryptjs`, y panel privado de administración.

> **Modelo de negocio:** Catálogo interactivo sin pasarela de pagos ni carrito de compras. Los clientes consultan referencias, precios en COP, ofertas y disponibilidad directamente por WhatsApp o en la tienda física.

---

## Estructura de Carpetas

```text
├── public/
│   ├── placeholders/
│   │   ├── hero/               # Slides editoriales iniciales del Hero Banner
│   │   └── products/           # Pares frente/espalda de prendas sobre fondo #EAEAEA
│   └── uploads/                # Almacenamiento local cuando STORAGE_DRIVER=local
├── scripts/
│   └── seed.mjs                # Script seed idempotente (admin + catálogo de ejemplo)
├── supabase/
│   └── migrations/
│       └── 001_tienda_jj_schema.sql
└── src/
    ├── middleware.ts           # Protección Edge de /admin y /api/admin/*
    ├── lib/
    │   ├── format.ts           # Formato COP ($95.000 COP), slugs y enlaces wa.me
    │   └── types.ts            # Interfaces compartidas Frontend / Backend
    ├── server/
    │   ├── auth/
    │   │   ├── guard.ts        # requireAdminSession() con cookies()
    │   │   ├── jwt.ts          # SignJWT / jwtVerify (jose, cookie HttpOnly)
    │   │   └── password.ts     # Hashing y verificación con bcryptjs (12 rondas)
    │   ├── db/
    │   │   └── supabaseServer.ts
    │   ├── services/           # authService, catalogService, adminService, storageService
    │   ├── validators/
    │   │   └── schemas.ts      # Esquemas Zod para cada recurso
    │   └── http.ts
    ├── components/
    │   ├── public/             # AnnouncementBar, StickyHeader, HeroCarousel, CategorySection,
    │   │                       # ProductCard, ProductDetailModal, SearchModal, FaqAccordion,
    │   │                       # ContactSection, FloatingWhatsApp, StoreFooter, CatalogApp
    │   └── admin/              # AdminShell, ProductsManager, CategoriesManager, HeroManager,
    │                           # StoreAndFaqsManager, MessagesInbox
    └── app/
        ├── globals.css
        ├── layout.tsx
        ├── page.tsx            # Catálogo público SSR (force-dynamic)
        ├── admin/
        │   ├── login/page.tsx  # Login privado (/admin/login)
        │   └── page.tsx        # Dashboard administrador protegido
        └── api/
            ├── catalog/route.ts
            ├── contact/route.ts
            ├── auth/{login,logout,me}/route.ts
            └── admin/
                ├── overview/route.ts
                ├── upload/route.ts
                ├── settings/route.ts
                ├── products/{route.ts,[id]/route.ts}
                ├── categories/{route.ts,[id]/route.ts}
                ├── hero/{route.ts,[id]/route.ts}
                ├── faqs/{route.ts,[id]/route.ts}
                └── messages/[id]/route.ts
```

---

## Esquema de Base de Datos (PostgreSQL / Supabase)

Las 8 tablas principales creadas en `supabase/migrations/001_tienda_jj_schema.sql`:
1. `users`: Administradores con contraseña hasheada en `bcryptjs` y rol `ADMIN`.
2. `categories`: Categorías del catálogo, orden y píldora verde opcional (`show_badge`, `badge_text`).
3. `products`: Prendas con `regular_price`, `sale_price` opcional (`< regular_price`), arreglo `sizes`, `availability_status` (`available` / `sold_out`) e `is_active`.
4. `product_images`: Galería múltiple ordenada por prenda (`sort_order`) para vista frente / espalda / detalle.
5. `hero_slides`: Diapositivas editoriales del carrusel principal.
6. `faqs`: Preguntas frecuentes ordenables.
7. `contact_messages`: Mensajes recibidos desde el formulario "Contáctanos".
8. `store_settings`: Configuración global de tienda (nombre, ciudad, barra superior, WhatsApp).

---

## Ejecución Local

1. Configura `.env.local` tomando como base `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `JWT_SECRET` (mínimo 32 caracteres)
   - `BACKEND_RPC_SECRET` (cuyo SHA-256 debe estar registrado en `private.backend_config`)
   - `STORAGE_DRIVER=supabase` (o `local` para guardar en `public/uploads`)
2. Instala dependencias y ejecuta el seed inicial:
   ```bash
   npm install
   npm run seed
   ```
3. Inicia en desarrollo o compila para producción:
   ```bash
   npm run dev
   # o
   npm run build
   npm start
   ```

---

## Credenciales Iniciales de Administrador

- **Ruta de acceso:** `/admin/login` (o icono de usuario en la esquina superior derecha)
- **Correo / Usuario:** `admin@tiendajjtunja.com` / `admin`
- **Contraseña:** `AdminJJ2026!`
