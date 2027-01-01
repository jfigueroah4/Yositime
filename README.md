# Yositime — Bitácora de Nosotros 🎀🐾

Página web mobile-first hecha con **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Supabase** y **OpenNext para Cloudflare Workers**.

## Características
- **Tema de la gatita Marie**: blanco, rosado, fuente **Poppins** y estilo de botones/tarjetas inspirado en DomunNet (sin modificarlo).
- **Pantalla de carga** con GIF animado y **GIF ocasional** en una esquina sin tapar botones.
- **Bitácora de Nosotros (`/`)**: tarjetas por mes con nombre, año y cantidad de planes (línea rosada arriba en meses con planes).
- **Vista del mes (`/mes/[year]/[month]`)**: 2 tarjetas por fila en celular, navegación mes anterior/siguiente, botón **Ver** / **Editar** en días con plan, y **"Sin plan todavía" + "+ Invitar"** en días vacíos.
- **Sobre animado**: CSS + Framer Motion (sin imagen fija), solapa triangular 3D, sello rosado de patita, 3 planes al azar que suben uno por uno, pregunta Sí / No (en Sí eliges día y guarda; en No muestra el GIF y registra el rechazo), y sobre flotante dentro de cada mes.
- **Botón "Invitar 🐾"**: para enviarte invitaciones (título, mensaje y día).
- **Galería (`/galeria`)**: fotos agrupadas por mes con subida al bucket privado `fotos`, frase y fecha.
- **Panel (`/panel`)**: sin login ni claves; permite crear, editar y desactivar planes, y aceptar o rechazar invitaciones.

## Seguridad de Supabase
- Todas las tablas (`planes`, `invitaciones`, `fotos`) tienen **RLS activado sin políticas públicas**.
- El bucket `fotos` es **privado** (`public = false`).
- Todo acceso a Supabase pasa por las API Routes del servidor usando `SUPABASE_SERVICE_ROLE_KEY`. **Nunca** se envía al navegador.

---

## 1. Configurar Supabase
1. Entra a tu proyecto de Supabase → **SQL Editor**.
2. Pega y ejecuta el contenido de [`supabase/schema.sql`](./supabase/schema.sql).
   - Esto crea las tablas `planes`, `invitaciones`, `fotos`, activa RLS sin políticas públicas, crea el bucket privado `fotos` y agrega 6 planes de ejemplo.

## 2. Correr en local
1. Copia `.env.example` a `.env.local` y completa tus credenciales reales:
   ```env
   SUPABASE_URL=https://tu-proyecto.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_real
   SUPABASE_STORAGE_BUCKET=fotos
   ```
   *(Asegúrate de nunca subir `.env.local` a GitHub; ya está en `.gitignore`.)*
2. Instala dependencias y levanta el servidor:
   ```bash
   pnpm install
   pnpm dev
   ```
3. Abre `http://localhost:3000`.

## 3. Subir a Cloudflare Pages (`yositime.pages.dev`)
1. En Cloudflare ve a **Workers & Pages → Create → Pages → Connect to Git**.
2. Elige el repositorio `jfigueroah4/Yositime`.
3. Configura:
   - **Framework preset:** `Next.js`
   - **Build command:** `pnpm run pages:build`
   - **Build output directory:** `.vercel/output/static`
4. En **Environment variables** agrega:
   - `SUPABASE_URL` → `https://gppygcgnzwcvikukdfsc.supabase.co`
   - `SUPABASE_SERVICE_ROLE_KEY` → tu llave secreta *(**Encrypt**)*
   - `SUPABASE_STORAGE_BUCKET` → `fotos`
   - `NODE_VERSION` → `22`
5. Haz clic en **Save and Deploy**. Tu sitio quedará en `https://yositime.pages.dev` (sin subdominio de cuenta).
6. En **Settings → Functions → Compatibility flags**, asegúrate de tener `nodejs_compat`.
