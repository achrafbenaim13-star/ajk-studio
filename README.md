# AJK STUDIO — web

Web de **AJK Studio**, estudio independiente de diseño y desarrollo digital de Achraf Benaim Hammad y Juan Kepa Pérez Sánchez.
*We create digital experiences that stand out. / Creamos experiencias digitales que destacan.*

- Bilingüe (inglés y español) con URLs traducidas: `/en/work` ↔ `/es/proyectos`.
- Escultura 3D de las letras A·J·K (WebGL) con coreografía de scroll, póster estático de respaldo y versión simplificada en móvil.
- Tres proyectos —demos para tres restaurantes de Segovia: BRIBBŌN, La Perretosa y GOAT Burger Bar— con capturas reales
  de sus webs publicadas y vista previa en vivo dentro de la página.
- Formulario de contacto validado en cliente y servidor, en **modo demo** hasta que se configure Resend.
- Email (abhcontacto@gmail.com) y WhatsApp (+34 644 603 753) del estudio en toda la web, y botón flotante de WhatsApp en
  todas las páginas.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger + SplitText ·
Lenis · Three.js + React Three Fiber + Drei · next-intl · React Hook Form + Zod · Lucide · Playwright.

## Requisitos

- **Node.js 24** (probado con 24.18). Next 16 necesita Node ≥ 20.9; `npm run brand` usa el soporte nativo de TypeScript de Node ≥ 23.6.
- **Google Chrome** instalado: lo usan los tests y los scripts de capturas (no se descarga ningún navegador).

## Puesta en marcha

```bash
npm install
```

```bash
npm run dev
```

Abre <http://localhost:3000>: redirige a `/en` o `/es` según el idioma del navegador.

Para probar el build de producción en local:

```bash
npm run build && npm run start
```

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en el puerto 3000. |
| `npm run build` | Build de producción (comprueba también los tipos). |
| `npm run start` | Sirve el build de producción. |
| `npm run lint` | ESLint. |
| `npm test` | Tests end-to-end con Playwright (arranca el build de producción en el puerto 3100; antes hay que ejecutar `npm run build`). |
| `npm run vitals` | Mide LCP, CLS e INP en laboratorio (ver [Rendimiento](#rendimiento)). |
| `npm run capture` | Captura de nuevo las webs de los proyectos → `public/projects/*.webp` y `src/data/captures.json`. |
| `npm run posters` | Renderiza los pósters de la escultura 3D → `public/assets/sculpture/` (con `npm run dev` en marcha). |
| `npm run og` | Genera las imágenes Open Graph → `public/og/` (con `npm run dev` en marcha). |
| `npm run brand` | Genera logotipos, favicon e iconos a partir de las letras del sitio (`src/lib/glyphs.ts`). |

## Estructura

```
src/
  app/
    [locale]/            páginas: inicio, work (+ [slug]), services, about, contact, legal, privacy, 404
    [locale]/dev/        rutas solo de desarrollo (pósters 3D e imágenes OG); 404 en producción
    api/contact/         endpoint del formulario (validación + Resend)
    sitemap.ts, robots.ts, manifest.ts, global-not-found.tsx
  components/
    3d/                  escultura A·J·K: geometría, luces, canvas, coreografía (poses), calidad por dispositivo
    animations/          entradas CSS, reveals GSAP, transición de página, Lenis, cursor
    layout/              cabecera, menú móvil, pie, intro, selector de idioma
    sections/            secciones de cada página
    ui/                  botones, logotipo, vista previa en vivo, etiquetas
  data/                  contenido: projects, services, legal, site (datos del estudio), captures
  messages/              textos de la interfaz: en.json, es.json
  i18n/                  idiomas y URLs traducidas (routing.ts)
  lib/                   SEO, formulario (schema Zod), mailer (Resend), utilidades
scripts/                 capturas, pósters, OG, marca, medición de Web Vitals
tests/e2e/               tests de Playwright
public/                  capturas de proyectos, pósters 3D, marca, iconos, imágenes OG
```

## Contenido

- **Proyectos**: `src/data/projects.ts`. Todo lo que aparece está comprobado en las webs en producción o en su código;
  los proyectos que no son de un cliente real llevan la etiqueta correspondiente («Proyecto demo», «Producto propio»).
- **Servicios y preguntas frecuentes**: `src/data/services.ts`.
- **Textos**: `src/messages/en.json` y `src/messages/es.json` (mismas claves en los dos idiomas).
- **Datos del estudio**: `src/data/site.ts` (fundadores, zona horaria y redes sociales, vacías hasta que existan).
- **Email y WhatsApp**: `src/data/contact-details.ts`, el único sitio donde cambiarlos. De ahí los toman la página de
  contacto, el pie, la llamada final de la portada, el aviso legal, la privacidad, los datos estructurados y el botón
  flotante. El mensaje que WhatsApp abre ya escrito está en los textos (`WhatsApp.message`, uno por idioma).
- **Aviso legal y privacidad**: `src/data/legal.ts`. Son plantillas: los campos pendientes van entre `[[dobles corchetes]]`
  y se ven resaltados en la página. Estas páginas tienen `noindex` y no están en el sitemap.

### Añadir un proyecto

1. Añade el proyecto a `PROJECTS` en `scripts/capture-projects.mjs` (origen y capturas que quieres).
2. Ejecuta `npm run capture -- <slug>`: guarda las capturas en WebP y sus medidas en `src/data/captures.json`.
3. Añade la ficha en `src/data/projects.ts` usando los ids de esas capturas.
4. Comprueba si su web permite mostrarse en un iframe y ajusta `embeddable`:
   ```bash
   curl -sI https://su-web.vercel.app
   ```
   Si la respuesta incluye `X-Frame-Options` o una CSP con `frame-ancestors`, pon `embeddable: false`.
5. Con `npm run dev` en marcha, ejecuta `npm run og` para generar su imagen Open Graph.

## Idiomas y URLs

| Página | Inglés | Español |
| --- | --- | --- |
| Inicio | `/en` | `/es` |
| Proyectos | `/en/work` | `/es/proyectos` |
| Caso de estudio | `/en/work/[slug]` | `/es/proyectos/[slug]` |
| Servicios | `/en/services` | `/es/servicios` |
| Estudio | `/en/about` | `/es/estudio` |
| Contacto | `/en/contact` | `/es/contacto` |
| Aviso legal | `/en/legal-notice` | `/es/aviso-legal` |
| Privacidad | `/en/privacy` | `/es/privacidad` |

El idioma por defecto es el inglés (`src/i18n/routing.ts`). El selector de idioma mantiene la página actual.

## Formulario de contacto

Funciona en **modo demo** mientras no estén configuradas las tres variables de Resend: valida los datos (en el navegador
y en el servidor) y muestra claramente que **no se ha enviado ni guardado nada**. La página de contacto lo indica con un aviso,
que remite al email y al WhatsApp del estudio, igual que el mensaje que aparece tras probar el envío.

Para activar el envío real:

1. Crea una cuenta en [Resend](https://resend.com), verifica el dominio del estudio y crea una API key.
2. Configura las variables (en `.env.local` o en Vercel):
   - `RESEND_API_KEY`: la API key (secreta, solo servidor).
   - `CONTACT_TO_EMAIL`: buzón que recibe las solicitudes, p. ej. `abhcontacto@gmail.com` (admite varios separados por comas).
   - `CONTACT_FROM_EMAIL`: remitente en el dominio verificado, p. ej. `AJK Studio <hola@tu-dominio.com>`.
3. Vuelve a desplegar. El aviso de modo demo desaparece solo.

El endpoint (`src/app/api/contact/route.ts`) limita el tamaño de la petición, valida con el mismo esquema Zod que el
formulario, incluye un campo trampa contra bots y no guarda los datos: solo los reenvía por email.

## Botón flotante de WhatsApp

`src/components/ui/WhatsAppFloatingButton.tsx`, montado una sola vez en `src/app/[locale]/layout.tsx`, fuera de la
transición de página: está en todas las páginas y en los dos idiomas, y no se duplica ni se repite al navegar. Abre
`https://wa.me/34644603753` en una pestaña nueva con el mensaje ya escrito. Es un componente de servidor; el único
JavaScript que añade es `KeepClear.tsx`, que lo aparta cuando pasa por debajo algo marcado con `data-keep-clear`.

- **Dónde se aparta**: la fila de botones del hero de la portada (por eso allí aparece al empezar a desplazarse), la
  llamada a la acción final de cada página, el formulario de contacto y el pie, que ya tienen sus propios enlaces de
  contacto. Para que respete otra sección, añade `data-keep-clear` a su elemento.
- **Movimiento** (`.wa-float` en `globals.css`, solo CSS): entrada suave al cargar, después de la intro en la primera
  visita; al pasar el ratón sube 3 px, crece a 1,06 y gana sombra; una onda doble a los 4,6 s y nunca más. Con
  *reduced motion* no se mueve nada. Encima del botón, el cursor propio de la web deja solo el punto
  (`data-cursor="dot"`): su anillo lima, casi del mismo tamaño que el botón, parecía un borde descolocado.
- **Tamaño**: 56 px a 24 px del borde en escritorio y 52 px a 16 px en móvil, respetando las áreas seguras
  (`env(safe-area-inset-*)`).
- **Tooltip**: «¿Hablamos de tu proyecto?» / «Let's talk about your project» (`WhatsApp.tooltip`), solo en escritorio,
  al pasar el ratón o con el foco del teclado. Para los lectores de pantalla el enlace se llama «Escríbenos por WhatsApp
  (se abre en una pestaña nueva)».
- **Color**: `#1da851`, el verde de WhatsApp un poco más profundo que `#25d366`, para que el icono blanco tenga un
  contraste de 3,1:1 (con `#25d366` se queda en 2:1). Se cambia en `--wa-green`.

## Escultura 3D

- La calidad se elige por dispositivo (`src/components/3d/quality.ts`): `high` en escritorio, `low` en móviles y equipos modestos,
  `off` (póster estático) sin WebGL, con ahorro de datos o con *reduced motion*. Para probar: `?quality=high|low|off` en la URL.
- El canvas se carga después de la página, solo cuando está cerca del viewport, y se pausa fuera de pantalla.
- Si se cambia la geometría o las luces, regenera los pósters con `npm run posters`.

## Vista previa en vivo de los proyectos

Cada caso de estudio puede cargar la web real dentro de la página, a tamaño escritorio o móvil. Depende de que esa web
permita mostrarse en iframes:

- **BRIBBŌN** y **La Perretosa**: se cargan en vivo.
- **GOAT Burger Bar** envía `X-Frame-Options: DENY` (comprobado en octubre de 2026), así que se muestra un aviso con
  enlace sobre su captura, y las capturas siguen más abajo. Para activarla, quita esa cabecera en el proyecto de GOAT o
  cámbiala por `Content-Security-Policy: frame-ancestors 'self' https://<dominio-de-abh-studio>` y pon `embeddable: true`.

## Demo de la tarjeta de fidelización

`src/components/sections/LoyaltyDemo.tsx`, dentro del servicio «Tarjetas de fidelización» de la página de servicios. Simula
los dos móviles, el del cliente y el del comercio, en seis pasos. Los textos están en `LoyaltyDemo` (`src/messages`) y los
negocios de ejemplo son inventados. No crea tarjetas reales en Apple Wallet ni Google Wallet, no envía mensajes y no
guarda nada.

## SEO

- Título, descripción, canonical, `hreflang` (en, es, x-default) y Open Graph/Twitter en cada página.
- Imágenes OG por idioma y por proyecto (`public/og/`).
- `sitemap.xml` con alternativas de idioma, `robots.txt` (bloquea `/api/` y las rutas de desarrollo) y `manifest.webmanifest`.
- Datos estructurados JSON-LD: `ProfessionalService` y `WebSite` en inicio; `CreativeWork` y `BreadcrumbList` en los casos de estudio.
- Las URLs absolutas usan `NEXT_PUBLIC_SITE_URL`; en Vercel, si no está definida, se usa el dominio de producción del proyecto.

## Tests

```bash
npm run build && npm test
```

Playwright con el Chrome instalado, en dos perfiles (escritorio 1440×900 y móvil Pixel 7). Cubre: todas las rutas en los dos
idiomas (estado 200, `lang`, un solo `h1`, metadatos, canonical, hreflang, sin errores de consola), 404, redirección de `/`,
sitemap/robots/manifest/OG, navegación con transición, selector de idioma, menú móvil (foco atrapado, Escape y que el
selector de idioma no choque con el lema), enlace
«saltar al contenido», enlaces internos y externos, formulario (errores, modo demo, validación en servidor), ausencia de
scroll horizontal a 360–1440 px, que cada palabra quepa en su caja y que ninguna máscara de línea recorte tildes ni
descendentes (a 320, 412, 768, 1024, 1440 y 1920 px), escultura 3D (WebGL o póster), *reduced motion*, intro de primera
visita, secciones diferidas (se renderizan al hidratar), reloj de la hora local (con reloj simulado), que pasar el ratón
no mueva el LCP y vistas previas en vivo. Las vistas previas necesitan internet porque cargan las webs reales.
El botón de WhatsApp (`contact-channels.spec.ts`): uno solo en cada página y tras navegar, enlace y mensaje exactos,
pestaña nueva segura, nombre accesible, tamaño y separación, que se aparte del pie, del formulario y de los botones del
hero, que no tape ningún control arriba ni abajo de cada página, tooltip con ratón y teclado, y *reduced motion*. Y el
email y el WhatsApp en contacto, pie, portada, datos estructurados y textos legales.

Los titulares en español son los que primero se rompen: palabras largas («trabajamos», «INDEPENDIENTES») y tildes en
mayúsculas con interlineado muy cerrado («CÓMO»). Si cambias un texto o un tamaño, esa prueba lo detecta.

Para probar contra otro servidor o un despliegue: `BASE_URL=https://… npm test`.

## Rendimiento

```bash
npm run build && npm run start
```

```bash
npm run vitals
```

Mide cada página en una primera visita en frío (con la intro), 3 veces (mediana), en escritorio y en un perfil móvil
equivalente al de Lighthouse (Pixel 7, CPU ×4, 150 ms de latencia, 1,6 Mbps). Guarda el detalle en `.captures/vitals.json`.

Además del LCP que reporta Chrome, el script mide **cuándo el titular es realmente visible** (su primera línea ha subido más
de la mitad y, en la primera visita, la cortina de la intro ya ha pasado por encima). El LCP registra el contenido cuando se
pinta por primera vez, no cuando termina de aparecer, así que *visible* es la referencia exigente para cuándo se puede leer.
Las entradas corren en el compositor, de modo que *visible* se calcula con su hora de inicio y su curva reales (Web
Animations API); entre paréntesis sale lo observado desde el hilo principal (rAF), que llega tarde mientras la hidratación
lo tiene ocupado.

Decisiones que sostienen esos números:

- Las entradas de lo que se ve al abrir una página son CSS puro: no esperan a JavaScript.
- Empiezan al 1 % de opacidad, no al 0 %. Chrome no registra en el LCP lo pintado a opacidad 0 y lo apuntaba en su siguiente
  repintado: pasar el ratón por un botón o el reloj al cambiar de minuto daban LCPs de 10 y 60 s para contenido que estaba en
  pantalla desde el primer segundo. A simple vista no cambia nada.
- La intro sale con transformaciones (compositor), no con `clip-path`: un hilo principal ocupado no la congela.
- Las secciones de la portada bajo el pliegue llevan `data-defer-render`: hasta la hidratación el navegador no las maqueta
  (`content-visibility`), y la primera pintura en móvil llega ~0,27 s antes. `Hydrated.tsx` lo retira antes de que
  ScrollTrigger mida nada; sin JavaScript no se difiere nada.
- three.js no está en el bundle inicial: la escultura se carga después, sobre un póster idéntico.
- El reloj de la hora local se escribe mientras se analiza la página: la primera pintura ya muestra la hora y la hidratación
  no tiene nada que cambiar.

Última medición (19/10/2026, build de producción en local, 7 páginas × 2 perfiles × 3 visitas): todas cumplen LCP ≤ 2,5 s,
INP ≤ 200 ms y CLS ≤ 0,1. Peor caso en escritorio: LCP 100 ms, visible 1,16 s. Peor caso en móvil: LCP 2,38 s (Estudio),
visible 2,30 s (caso BRIBBŌN), INP 64 ms (Contacto), CLS 0.

Son medidas de laboratorio en una sola máquina (Windows, throttling de DevTools): los datos reales en Vercel (HTTP/2, CDN,
dispositivos reales) serán distintos. Tras publicar, conviene revisar Speed Insights de Vercel o PageSpeed Insights.

## Despliegue en Vercel

1. Sube el proyecto a un repositorio de GitHub, GitLab o Bitbucket.
2. En [vercel.com/new](https://vercel.com/new), importa el repositorio. Vercel detecta Next.js: no hace falta cambiar el
   comando de build ni la carpeta de salida. Node.js 24.x.
3. Variables de entorno (Settings → Environment Variables): todas son opcionales; ver `.env.example`.
4. Pulsa **Deploy**.
5. Dominio propio: Settings → Domains. Después, define `NEXT_PUBLIC_SITE_URL=https://tu-dominio` y vuelve a desplegar.

Con la CLI (`npm i -g vercel`): `vercel deploy --target preview` crea un despliegue de prueba (preview) y
`vercel deploy --prod` publica en producción. Ahora la producción es pública en `https://abh-studio-orpin.vercel.app`
(v2, 19/10/2026). Ojo: en un proyecto sin producción, un `vercel deploy` sin `--prod` puede salir a producción (le pasó al
primero de este proyecto), así que comprueba qué escribe la CLI, «Preview» o «Production», justo después de «Deploying».
Para quitar un despliegue: `vercel remove <id del despliegue>`, nunca con el nombre del proyecto, que los borraría todos.

Sin `NEXT_PUBLIC_SITE_URL`, cada despliegue de prueba usa su propia URL para las canónicas, el sitemap y las imágenes
OG, y producción usa el dominio del proyecto (`<proyecto>.vercel.app` o el dominio propio). Con la protección estándar
que trae un proyecto nuevo, los despliegues de prueba y la URL propia de cada despliegue piden iniciar sesión en Vercel
y se sirven con `X-Robots-Tag: noindex`; el dominio de producción es público. Para enseñar uno de prueba a un cliente,
crea un enlace para compartir (botón **Share** del despliegue → «Anyone with the link») en lugar de quitar la
protección. En el plan Hobby solo se puede tener un enlace de este tipo por cuenta.

Después de publicar, comprueba `/sitemap.xml`, `/robots.txt`, la vista previa al compartir un enlace y el formulario.
