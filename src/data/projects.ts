import type { CaptureId } from './captures';
import type { Localized } from './types';

/**
 * Portfolio projects. Everything here was checked on the live sites (screenshots in
 * public/projects, captured with `npm run capture`) or in the projects' own code.
 * Nothing is inferred: no clients, results or features that couldn't be verified.
 *
 * To add a project: capture it (scripts/capture-projects.mjs), then append an entry.
 */
export type ProjectStatus = 'demo' | 'concept' | 'own' | 'client';

export type Feature = { title: string; text: string };

export type Project = {
  slug: string;
  name: string;
  url: string;
  /**
   * Whether the live site can be shown in an iframe. Checked on the response headers:
   * a site sending X-Frame-Options or a CSP frame-ancestors rule can't be embedded.
   */
  embeddable: boolean;
  year: number;
  status: ProjectStatus;
  category: Localized;
  location: Localized;
  /** One line for lists and cards. */
  summary: Localized;
  overview: Localized<string[]>;
  /** Only when the goal of the project is documented. */
  challenge?: Localized<string[]>;
  approach: Localized<string[]>;
  role: Localized<string[]>;
  features: Localized<Feature[]>;
  technologies: string[];
  /** Brand colour taken from the project, used for small accents. */
  accent: string;
  cover: CaptureId;
  coverMobile: CaptureId;
  gallery: { id: CaptureId; caption: Localized }[];
  mobileGallery: { id: CaptureId; caption: Localized }[];
  fullPage?: CaptureId;
};

/**
 * «BRIBBŌN» with the Ō written as O + combining macron (U+0304): the site's fonts load
 * only their Latin subset, which has the macron but not the precomposed letter.
 */
const BRIBBON = 'BRIBBŌN';

export const projects: Project[] = [
  {
    slug: 'bribbon',
    name: BRIBBON,
    url: 'https://bribbonupload.vercel.app',
    embeddable: true,
    year: 2026,
    status: 'demo',
    category: { en: 'Restaurant · Bar & Grill', es: 'Restaurante · Barra y brasa' },
    location: { en: 'Segovia, Spain', es: 'Segovia, España' },
    summary: {
      en: 'A bilingual website for a bar and grill next to the Aqueduct of Segovia, with a menu filtered by allergens and the dining room in 3D.',
      es: 'Una web bilingüe para un restaurante de barra y brasa junto al Acueducto de Segovia, con la carta filtrable por alérgenos y la sala en 3D.',
    },
    overview: {
      en: [
        `${BRIBBON} is a bar and grill on Avenida del Acueducto, in Segovia. This demo proposes a website that gathers everything a guest looks for: the menu with prices and allergens, the set menu, the tourist menu, events and a way to book.`,
        `It opens with a short intro and a night at ${BRIBBON} told scroll by scroll, and it can be read in Spanish or English.`,
      ],
      es: [
        `${BRIBBON} es un restaurante de barra y brasa en la avenida del Acueducto, en Segovia. Esta demo propone una web que reúne todo lo que busca un cliente: la carta con precios y alérgenos, el menú del día, el menú turístico, los eventos y la forma de reservar.`,
        `Arranca con una breve intro y una noche en ${BRIBBON} contada scroll a scroll, y se puede leer en español o en inglés.`,
      ],
    },
    approach: {
      en: [
        'The brand’s blue and white, with Fraunces for headings and Inter for text.',
        `Embers drawn on canvas and a night at ${BRIBBON} that moves forward as you scroll, with optional sound generated in the browser.`,
        'Plain HTML, CSS and JavaScript, without a framework: Three.js only loads when the 3D room is needed, and motion respects the reduced-motion setting.',
      ],
      es: [
        'El azul y el blanco de la marca, con Fraunces para los titulares e Inter para el texto.',
        `Brasas dibujadas en canvas y una noche en ${BRIBBON} que avanza con el scroll, con sonido opcional generado en el propio navegador.`,
        'HTML, CSS y JavaScript sin framework: Three.js solo se carga cuando hace falta la sala en 3D, y el movimiento respeta la preferencia de movimiento reducido.',
      ],
    },
    role: {
      en: ['Art direction', 'UX/UI design', 'Front-end development', 'Motion & 3D'],
      es: ['Dirección de arte', 'Diseño UX/UI', 'Desarrollo front-end', 'Animación y 3D'],
    },
    features: {
      en: [
        { title: 'Menu with an allergen filter', text: 'Five sections — bar, table, desserts, wines and wines by the glass — with prices, a search box and the allergens of each dish. The filter hides the dishes that contain the allergens you choose.' },
        { title: 'Set menu and tourist menu', text: 'Today’s menu — starter, main, drink, dessert and coffee — with a switch between the dining-room and terrace price. A tourist menu built around roast suckling pig and La Granja beans.' },
        { title: 'The dining room in 3D', text: 'Filter the tables by party size, switch between day and night, see the view from a table and go straight to booking. It is presented as an approximate recreation, not the real floor plan.' },
        { title: 'Online, by phone or WhatsApp', text: 'Online booking through an external provider (Agorapos), phone and WhatsApp, with a map and practical notes for the visit.' },
        { title: 'Events and groups', text: 'Company meals, celebrations and groups, with a form that prepares an email to the restaurant with everything filled in. The website itself sends nothing.' },
        { title: 'Bilingual and structured', text: 'Spanish and English, Restaurant structured data for search engines and a floating WhatsApp button.' },
      ],
      es: [
        { title: 'Carta con filtro de alérgenos', text: 'Cinco secciones —barra, mesa, postres, vinos y vinos por copa— con precios, buscador y los alérgenos de cada plato. El filtro oculta los platos que llevan los alérgenos que elijas.' },
        { title: 'Menú del día y menú turístico', text: 'El menú de hoy —primero, segundo, bebida, postre y café— con un selector entre el precio de salón y el de terraza. Un menú turístico alrededor del cochinillo y los judiones de La Granja.' },
        { title: 'La sala en 3D', text: 'Filtra las mesas por número de personas, cambia entre día y noche, mira la vista desde una mesa y pasa directamente a reservar. Se presenta como una recreación orientativa, no como el plano real.' },
        { title: 'Online, por teléfono o WhatsApp', text: 'Reserva online a través de un proveedor externo (Agorapos), teléfono y WhatsApp, con mapa y avisos prácticos para la visita.' },
        { title: 'Eventos y grupos', text: 'Comidas de empresa, celebraciones y grupos, con un formulario que prepara un email al restaurante con todo rellenado. La web no envía nada por sí misma.' },
        { title: 'Bilingüe y estructurada', text: 'Español e inglés, datos estructurados de restaurante para los buscadores y un botón flotante de WhatsApp.' },
      ],
    },
    technologies: ['HTML', 'CSS', 'JavaScript', 'Three.js', 'Canvas', 'Web Audio API', 'Vercel'],
    accent: '#1C5FC8',
    cover: 'bribbon-desktop',
    coverMobile: 'bribbon-mobile',
    gallery: [
      { id: 'bribbon-film', caption: { en: `A night at ${BRIBBON}, scroll by scroll`, es: `Una noche en ${BRIBBON}, scroll a scroll` } },
      { id: 'bribbon-featured', caption: { en: 'Dish of the month', es: 'Plato del mes' } },
      { id: 'bribbon-menu', caption: { en: 'Menu · allergen filter (no gluten)', es: 'Carta · filtro de alérgenos (sin gluten)' } },
      { id: 'bribbon-set-menu', caption: { en: 'Set menu · dining room or terrace', es: 'Menú del día · salón o terraza' } },
      { id: 'bribbon-room', caption: { en: 'The dining room in 3D', es: 'La sala en 3D' } },
      { id: 'bribbon-events', caption: { en: 'Events · enquiry form', es: 'Eventos · formulario' } },
    ],
    mobileGallery: [
      { id: 'bribbon-mobile', caption: { en: 'Home', es: 'Portada' } },
      { id: 'bribbon-mobile-menu', caption: { en: 'Menu', es: 'Carta' } },
      { id: 'bribbon-mobile-booking', caption: { en: 'Booking', es: 'Reservas' } },
    ],
  },
  {
    slug: 'la-perretosa',
    name: 'La Perretosa',
    url: 'https://laperretosa-web.vercel.app',
    embeddable: true,
    year: 2026,
    status: 'demo',
    category: { en: 'Restaurant · Grill & Rice', es: 'Restaurante · Brasas y arroces' },
    location: { en: 'Segovia, Spain', es: 'Segovia, España' },
    summary: {
      en: 'A website for a grill and rice restaurant at the foot of the Aqueduct of Segovia, with its full menu, prices and allergens.',
      es: 'Una web para un restaurante de brasas y arroces a los pies del Acueducto de Segovia, con su carta completa, precios y alérgenos.',
    },
    overview: {
      en: [
        'La Perretosa is a restaurant on calle Ochoa Ondategui, in Segovia, with the arches of the Aqueduct in view from its windows. This demo proposes a warm, photographic website built around its two specialities: the grill and rice.',
        'Four pages — home, menu, booking and contact — in Spanish or English, with photos of the dishes and the dining room and the menu with prices and allergens.',
      ],
      es: [
        'La Perretosa es un restaurante de la calle Ochoa Ondategui, en Segovia, con los arcos del Acueducto asomados a sus ventanas. Esta demo propone una web cálida y fotográfica, construida alrededor de sus dos especialidades: la brasa y el arroz.',
        'Cuatro páginas —inicio, carta, reservas y contacto— en español o en inglés, con fotos de los platos y del local y la carta con precios y alérgenos.',
      ],
    },
    approach: {
      en: [
        'Deep teal and gold, a classic serif for headings and a handwritten accent, with the photos framed in arches.',
        'Smooth scrolling, gentle reveals on the way down and a custom cursor on desktop.',
        'A React single-page app with its own title for every page and Restaurant structured data.',
      ],
      es: [
        'Verde petróleo y dorado, una serif clásica para los titulares y un acento manuscrito, con las fotos enmarcadas en arcos.',
        'Scroll suave, apariciones discretas al bajar y un cursor propio en escritorio.',
        'Una aplicación React de una sola página, con título propio en cada página y datos estructurados de restaurante.',
      ],
    },
    role: {
      en: ['Art direction', 'UX/UI design', 'Front-end development', 'Motion'],
      es: ['Dirección de arte', 'Diseño UX/UI', 'Desarrollo front-end', 'Animación'],
    },
    features: {
      en: [
        { title: 'From the grill to the rice', text: 'The home page walks through the meal in three moments — market starters, the grill, rice cooked just right — and then the menu at a glance.' },
        { title: 'Full menu with allergens', text: 'Starters, grilled dishes, rice, sides and desserts, with prices, the allergens of every dish and shortcuts to each section.' },
        { title: 'Book in three ways', text: 'A “Book a table” button in the header, and a booking page with three options: online through an external provider (Agorapos), phone or WhatsApp.' },
        { title: 'Contact and map', text: 'Address, opening hours, phone, WhatsApp, email and Instagram on one page, with an OpenStreetMap map.' },
        { title: 'The essentials up front', text: 'Opening hours, address and phone on the first screen, before any scrolling.' },
        { title: 'Bilingual', text: 'Spanish and English, with a language switch in the header.' },
      ],
      es: [
        { title: 'De la brasa al arroz', text: 'La portada recorre la comida en tres tiempos —entrantes de mercado, la brasa y el arroz en su punto— y después la carta de un vistazo.' },
        { title: 'Carta completa con alérgenos', text: 'Entrantes, brasa, arroces, guarniciones y postres, con precios, los alérgenos de cada plato y accesos directos a cada sección.' },
        { title: 'Reserva de tres maneras', text: 'Un botón «Reservar mesa» en la cabecera y una página de reservas con tres opciones: online a través de un proveedor externo (Agorapos), teléfono o WhatsApp.' },
        { title: 'Contacto y mapa', text: 'Dirección, horario, teléfono, WhatsApp, email e Instagram en una sola página, con un mapa de OpenStreetMap.' },
        { title: 'Lo esencial, a la vista', text: 'El horario, la dirección y el teléfono en la primera pantalla, antes de hacer scroll.' },
        { title: 'Bilingüe', text: 'Español e inglés, con un selector de idioma en la cabecera.' },
      ],
    },
    technologies: ['React', 'Vite', 'React Router', 'Tailwind CSS', 'GSAP', 'Framer Motion', 'Lenis', 'Vercel'],
    accent: '#E9CB55',
    cover: 'perretosa-desktop',
    coverMobile: 'perretosa-mobile',
    gallery: [
      { id: 'perretosa-dishes', caption: { en: 'From the grill to the rice', es: 'De la brasa al arroz' } },
      { id: 'perretosa-signature', caption: { en: 'The menu at a glance', es: 'La carta de un vistazo' } },
      { id: 'perretosa-menu', caption: { en: 'Menu', es: 'Carta' } },
      { id: 'perretosa-rice', caption: { en: 'Rice dishes · prices and allergens', es: 'Arroces · precios y alérgenos' } },
      { id: 'perretosa-booking', caption: { en: 'Booking in three ways', es: 'Reserva de tres maneras' } },
      { id: 'perretosa-contact', caption: { en: 'Contact and opening hours', es: 'Contacto y horario' } },
    ],
    mobileGallery: [
      { id: 'perretosa-mobile', caption: { en: 'Home', es: 'Portada' } },
      { id: 'perretosa-mobile-menu', caption: { en: 'Menu', es: 'Carta' } },
      { id: 'perretosa-mobile-booking', caption: { en: 'Booking', es: 'Reservas' } },
    ],
  },
  {
    slug: 'goat-burger-bar',
    name: 'GOAT Burger Bar',
    url: 'https://goat-burger-bar-demo.vercel.app',
    // Sends X-Frame-Options: DENY (checked October 2026).
    embeddable: false,
    year: 2026,
    status: 'demo',
    category: { en: 'Burger Bar', es: 'Hamburguesería y bar' },
    location: { en: 'Segovia, Spain', es: 'Segovia, España' },
    summary: {
      en: 'A one-page website for a burger bar next to the Plaza Mayor of Segovia, where the house burger comes apart layer by layer as you scroll.',
      es: 'Una web de una sola página para una hamburguesería junto a la Plaza Mayor de Segovia, donde la hamburguesa de la casa se desmonta capa a capa con el scroll.',
    },
    overview: {
      en: [
        'GOAT Burger Bar is on calle Cabritería, a few steps from the Plaza Mayor of Segovia. This demo proposes a bold, appetising one-page website with what a hungry visitor needs: the burgers, where it is, when it opens and how to call.',
        'A banner at the top makes clear that it is a proposal, not GOAT’s official website.',
      ],
      es: [
        'GOAT Burger Bar está en la calle Cabritería, a un paso de la Plaza Mayor de Segovia. Esta demo propone una web de una sola página, con carácter y que abre el apetito, con lo que necesita quien llega con hambre: las hamburguesas, dónde está, cuándo abre y cómo llamar.',
        'Un aviso en la parte superior deja claro que es una propuesta y no la web oficial de GOAT.',
      ],
    },
    approach: {
      en: [
        'Burgundy, mustard and cream, chunky display type and the photos from GOAT’s own menu.',
        'A scroll scene pinned with GSAP takes the Smash Patrón apart layer by layer and puts it back together, with optional sound generated in the browser.',
        'Practical from the first screen: whether it is open, a call button and directions.',
      ],
      es: [
        'Granate, mostaza y crema, titulares contundentes y las fotos de la propia carta de GOAT.',
        'Una escena fijada al scroll con GSAP desmonta la Smash Patrón capa a capa y la vuelve a montar, con sonido opcional generado en el navegador.',
        'Práctica desde la primera pantalla: si está abierto, un botón para llamar y cómo llegar.',
      ],
    },
    role: {
      en: ['Art direction', 'UX/UI design', 'Front-end development', 'Motion'],
      es: ['Dirección de arte', 'Diseño UX/UI', 'Desarrollo front-end', 'Animación'],
    },
    features: {
      en: [
        { title: 'Layer by layer', text: 'Scroll down and the Smash Patrón comes apart, naming each layer — brioche bun, house sauce, pickles and onion, crispy bacon, double cheddar, two 60 g Angus patties — then puts itself back together.' },
        { title: 'Menu with filters', text: 'Nine burgers in a carousel, filtered by smash, 200 g or pork and chicken, each with its price and allergens.' },
        { title: 'More than burgers', text: 'Sharing plates and what guests ask about: the bar, takeaway, gluten-free options and a kids’ menu. The full menu links to Foodtic.' },
        { title: 'Open or closed, at a glance', text: 'A badge shows whether it is open and when it opens next, next to the address, the timetable and a Google map.' },
        { title: 'Quick answers', text: 'Frequently asked questions about opening hours, gluten-free options, takeaway and the kids’ menu.' },
        { title: 'One tap to call', text: 'On phones, a fixed bar keeps call, menu and directions within reach, and the menu opens full screen.' },
      ],
      es: [
        { title: 'Capa a capa', text: 'Al bajar, la Smash Patrón se desmonta y nombra cada capa —pan brioche, salsa Patrón casera, pepinillo y cebolla, bacon crujiente, doble cheddar, dos medallones de 60 g de vaca angus— y después vuelve a montarse.' },
        { title: 'Carta con filtros', text: 'Nueve hamburguesas en carrusel, filtrables por smash, 200 g o cerdo y pollo, cada una con su precio y sus alérgenos.' },
        { title: 'Más que hamburguesas', text: 'Platos para compartir y lo que más se pregunta: la barra, para llevar, opciones sin gluten y menú infantil. La carta completa enlaza a Foodtic.' },
        { title: 'Abierto o cerrado, de un vistazo', text: 'Un indicador muestra si está abierto y cuándo vuelve a abrir, junto a la dirección, el horario y un mapa de Google.' },
        { title: 'Respuestas rápidas', text: 'Preguntas frecuentes sobre el horario, las opciones sin gluten, los pedidos para llevar y el menú infantil.' },
        { title: 'Llamar, a un toque', text: 'En el móvil, una barra fija deja a mano llamar, la carta y cómo llegar, y el menú se abre a pantalla completa.' },
      ],
    },
    technologies: ['Next.js', 'React', 'Tailwind CSS', 'GSAP', 'ScrollTrigger', 'Web Audio API', 'Vercel'],
    accent: '#E3A52F',
    cover: 'goat-desktop',
    coverMobile: 'goat-mobile',
    gallery: [
      { id: 'goat-layers', caption: { en: 'Layer by layer', es: 'Capa a capa' } },
      { id: 'goat-menu', caption: { en: 'Menu with filters', es: 'Carta con filtros' } },
      { id: 'goat-sharing', caption: { en: 'Sharing plates', es: 'Para compartir' } },
      { id: 'goat-more', caption: { en: 'More than burgers', es: 'Más que hamburguesas' } },
      { id: 'goat-location', caption: { en: 'Location and hours', es: 'Ubicación y horario' } },
      { id: 'goat-faq', caption: { en: 'Frequently asked questions', es: 'Preguntas frecuentes' } },
    ],
    mobileGallery: [
      { id: 'goat-mobile', caption: { en: 'Home', es: 'Portada' } },
      { id: 'goat-mobile-menu', caption: { en: 'Menu', es: 'Carta' } },
      { id: 'goat-mobile-nav', caption: { en: 'Navigation', es: 'Navegación' } },
    ],
  },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getNextProject(slug: string) {
  const index = projects.findIndex((project) => project.slug === slug);
  return projects[(index + 1) % projects.length];
}
