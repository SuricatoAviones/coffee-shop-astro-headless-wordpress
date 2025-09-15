# CoffeeshopAstro — Frontend headless para WordPress (WP Headless)

CoffeeshopAstro es un frontend hecho con Astro que consume la API REST de WordPress para operar como un “tema” headless: WordPress gestiona el contenido y este proyecto lo renderiza con un sitio moderno, rápido y desacoplado.

- Astro 5 (SSR habilitado)
- Tailwind CSS 4 (via `@tailwindcss/vite`)
- Integración con WP REST API v2 (posts, páginas y campos personalizados expuestos en REST)
- UI enriquecida con Leaflet (mapa), PhotoSwipe (galería) y Notyf (notificaciones)

Este README documenta arquitectura, instalación, variables de entorno, flujos de datos y cómo extenderlo.

## Estructura del proyecto

Rutas y piezas principales del frontend:

- Layout y estilos
	- `src/layouts/Layout.astro`
	- `src/styles/global.css`
- Páginas
	- Home: `src/pages/index.astro`
	- Blog (listado): `src/pages/blog.astro`
	- Blog (detalle dinámico): `src/pages/blog/[slug].astro`
	- Blog por categoría: `src/pages/blog/categoria/[slug].astro`
	- Menú: `src/pages/menu.astro`
	- Galería: `src/pages/galeria.astro`
	- Contacto: `src/pages/contacto.astro`
	- Nosotros: `src/pages/nosotros.astro`
	- Proceso: `src/pages/proceso.astro`
	- 404: `src/pages/404.astro`
- Componentes
	- Blog: `src/components/blog/*` (PostCard, PostMeta, PostCategories, BlogPosts)
	- Menú: `src/components/menu/*` (ProductsMenu, CoffeeMenu, FoodMenu, MenuItem)
	- Galería: `src/components/gallery/*` (HomeGallery, GalleryGrid)
	- Contacto: `src/components/contact/*` (ContactForm, LocationMap)
	- UI/Layout: `src/components/ui/*` (Header, MainNav, Footer, etc.)
- Acciones y helpers
	- `src/actions/contact.ts` (envío de formulario a WP vía Contact Form 7)
	- `src/actions/index.ts`, `src/helpers/index.ts`
- Tipos y validaciones (Zod via `astro:content`)
	- `src/types/index.ts` (esquemas y tipos para Posts, Pages, Gallery, Location, etc.)

Alias de importación: en `tsconfig.json` está definido `@/*` → `src/*`. Puedes importar como `import X from "@/components/..."`.

## WordPress como Headless CMS

El frontend espera que WordPress exponga, además de los campos estándar, algunos campos adicionales vía REST:

- `featured_images` (con tamaños: thumbnail, medium, medium_large, large, full)
- `acf.subtitle` (subtítulos y campos personalizados)
- `category_details` (categorías enriquecidas para posts)
- `gallery` (colección de imágenes para páginas como “galería”)

Estos campos pueden exponerse mediante:

- Código del tema o plugin personalizado usando `register_rest_field`
- Advanced Custom Fields (ACF) con su REST API habilitada y/o filtros para formateo estándar

Notas importantes en WP:

- Activa enlaces permanentes (permalinks)
- Configura CORS para permitir solicitudes desde el dominio donde sirves Astro
- Si usas Contact Form 7, crea el formulario y ajusta el ID (ver más abajo)

## Variables de entorno

El proyecto usa dos variables clave. Crea un `.env` para desarrollo y `.env.production` para producción (ver `.env.example`).

- `API_URL` → URL base de la API WP v2, sin slash final. Ejemplo: `https://tu-wordpress.com/wp-json/wp/v2`
- `HOME_URL` → URL base de tu sitio WP (home), con slash final, para endpoints de plugins. Ejemplo: `https://tu-wordpress.com/`

Uso en el código:

- Blog y páginas: `import.meta.env.API_URL` — ejemplo en `src/components/gallery/HomeGallery.astro` y `src/pages/blog/[slug].astro`
- Contacto (CF7): `import.meta.env.HOME_URL` — usado en `src/actions/contact.ts` para llamar a `wp-json/contact-form-7/v1/...`

Configura estos archivos:

- `.env` (desarrollo)
- `.env.production` (producción)

En Windows PowerShell puedes crear/copiar el ejemplo y luego editarlo.

## Instalación y scripts

1) Instala dependencias

```powershell
npm install
```

2) Servidor de desarrollo

```powershell
npm run dev
```

3) Compilar para producción (SSR)

```powershell
npm run build
```

4) Previsualizar la compilación (Node SSR local)

```powershell
npm run preview
```

Scripts disponibles: `dev`, `build`, `preview`, `astro`.

## Configuración técnica clave

- `astro.config.mjs`
	- `output: 'server'` → SSR habilitado
	- `vite.plugins: [@tailwindcss/vite]` → Tailwind CSS 4
	- `image.domains: ['localhost']` → para servir imágenes remotas optimizadas. En producción agrega el dominio de tu WordPress (y/o CDN), por ejemplo: `['localhost', 'tu-wordpress.com']`.

- Dependencias relevantes (`package.json`)
	- `astro`, `tailwindcss`, `@tailwindcss/vite`
	- `leaflet` (mapas en `LocationMap.astro`)
	- `photoswipe` (lightbox en `GalleryGrid.astro`)
	- `notyf` (notificaciones en `ContactForm.astro`)

- Tipos y validaciones (Zod)
	- Definidos en `src/types/index.ts`. Ej.: `PostSchema`, `GalleryPageSchema`, `ContactPageSchema`, etc.
	- El detalle de post (`src/pages/blog/[slug].astro`) usa `PostSchema.safeParse` para validar la respuesta de la API.

## Flujo de datos por secciones

- Blog
	- Listado: consume `GET ${API_URL}/posts` (puede filtrarse por categoría y orden)
	- Detalle: `GET ${API_URL}/posts?slug={slug}` y se renderiza con `PostSchema`
	- Campos esperados: `featured_images`, `category_details`, `date`, `content.rendered`, `title.rendered`

- Galería
	- Página: `GET ${API_URL}/pages?slug=galeria`
	- Campos esperados: `gallery` (con tamaños `large` y `full`)
	- UI: `HomeGallery.astro` y `GalleryGrid.astro` (con PhotoSwipe)

- Menú / Productos
	- Componentes en `src/components/menu/*` consumen items con `title`, `acf.price`, `acf.description` y `featured_images`

- Contacto
	- Formulario: `src/components/contact/ContactForm.astro`
	- Acción: `src/actions/contact.ts` — envía a Contact Form 7: `POST ${HOME_URL}wp-json/contact-form-7/v1/contact-forms/{ID}/feedback`
	- Ajusta el ID del formulario (actualmente `136`) para que coincida con tu instalación de WP.
	- Validación en cliente con `astro:actions` e `isInputError` + notificaciones con Notyf.

- Mapa
	- `src/components/contact/LocationMap.astro` usa Leaflet
	- Requiere datos `Location` desde WP (lat, lng, zoom y `markers`)

## Renderizado y despliegue (SSR)

- Este proyecto está configurado con `output: 'server'` (SSR). `npm run preview` levanta un servidor Node que renderiza bajo demanda.
- Para producción, selecciona un adaptador de Astro según tu plataforma (Node, Vercel, Netlify, Cloudflare, etc.) y ajusta la configuración si fuese necesario.
- Si prefieres SSG, tendrías que quitar `export const prerender = \`false\`` en rutas dinámicas y generar el contenido en build (no recomendado si el contenido cambia con frecuencia sin rebuild).

Buenas prácticas de despliegue:

- Configura CORS en WordPress si el frontend se sirve en un dominio distinto
- Asegura `image.domains` con tu(s) dominio(s) real(es) para evitar bloqueos de imágenes
- Gestiona `.env` por entorno y no subas credenciales al repositorio

## Cómo extender

- Nuevos campos desde WP
	- Exponer con `register_rest_field` o ACF REST
	- Consumirlos en Astro y tiparlos en `src/types/index.ts`

- Nuevos tipos de contenido (CPT)
	- Regístralos en WP con `show_in_rest: true`
	- Crea páginas y componentes en `src/pages` / `src/components`
	- Añade esquemas Zod para validar respuestas

- UI / Estilos
	- Tailwind CSS 4 está listo en Vite; personaliza en `src/styles/global.css`

## Requisitos y compatibilidad

- Node 18+ recomendado
- WordPress 6.0+ recomendado
- Contact Form 7 (opcional, para el formulario de contacto) y su endpoint REST activo

## Licencia

Este repositorio es una base de frontend. WordPress, ACF, Leaflet, PhotoSwipe, Notyf y otras dependencias tienen sus propias licencias.

---
