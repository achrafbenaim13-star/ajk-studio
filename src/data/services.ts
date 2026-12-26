import type { Localized } from './types';

/**
 * The six services. Descriptions say what is done and how, never what results it
 * will bring: no guaranteed sales, rankings or conversion figures.
 * `related` links to real projects in src/data/projects where that service was used.
 */
export type Service = {
  id: string;
  title: Localized;
  lead: Localized;
  description: Localized;
  benefits: Localized<string[]>;
  features: Localized<string[]>;
  related: string[];
};

export const services: Service[] = [
  {
    id: 'web',
    title: { en: 'Web Design & Development', es: 'Diseño y desarrollo web' },
    lead: {
      en: 'Websites with a look of their own, built to be fast and easy to use.',
      es: 'Webs con una identidad propia, construidas para ser rápidas y fáciles de usar.',
    },
    description: {
      en: 'From art direction to the last line of code: structure, interface design, motion and development in one place, so the result is coherent from the first sketch to the live site.',
      es: 'De la dirección de arte a la última línea de código: estructura, diseño de interfaz, animación y desarrollo en un mismo lugar, para que el resultado sea coherente desde el primer boceto hasta la web publicada.',
    },
    benefits: {
      en: [
        'A design made for your brand, not adapted from a template.',
        'Pages that load quickly and work on any screen.',
        'Clear structure and calls to action, so visitors find what they came for.',
      ],
      es: [
        'Un diseño hecho para tu marca, no adaptado de una plantilla.',
        'Páginas que cargan rápido y funcionan en cualquier pantalla.',
        'Estructura y llamadas a la acción claras, para que el visitante encuentre lo que busca.',
      ],
    },
    features: {
      en: [
        'Art direction and UX/UI design',
        'Responsive development with Next.js',
        'Animation and micro-interactions',
        'Technical SEO foundations: metadata, sitemap, semantic HTML',
        'Accessibility and performance checks',
        'Multilingual sites',
      ],
      es: [
        'Dirección de arte y diseño UX/UI',
        'Desarrollo adaptable con Next.js',
        'Animaciones y microinteracciones',
        'Base de SEO técnico: metadatos, sitemap, HTML semántico',
        'Revisión de accesibilidad y rendimiento',
        'Webs multidioma',
      ],
    },
    related: ['bribbon', 'la-perretosa'],
  },
  {
    id: 'ecommerce',
    title: { en: 'Ecommerce', es: 'Ecommerce' },
    lead: {
      en: 'Online stores that present products with care and make buying simple.',
      es: 'Tiendas online que presentan el producto con cuidado y hacen fácil comprar.',
    },
    description: {
      en: 'Product pages, catalogue, cart and checkout designed around how your customers shop, built on a platform that fits your size and the way you want to manage orders.',
      es: 'Fichas de producto, catálogo, carrito y pago diseñados según cómo compran tus clientes, sobre una plataforma adecuada a tu tamaño y a cómo quieres gestionar los pedidos.',
    },
    benefits: {
      en: [
        'Products shown the way your brand deserves.',
        'A checkout with as few steps and distractions as possible.',
        'A catalogue you can keep up to date yourself.',
      ],
      es: [
        'Productos presentados como tu marca merece.',
        'Un proceso de compra con los mínimos pasos y distracciones.',
        'Un catálogo que puedes mantener al día tú mismo.',
      ],
    },
    features: {
      en: [
        'Catalogue, product pages and search',
        'Cart and checkout flow design',
        'Payment gateway setup',
        'Shipping, tax and stock configuration',
        'Product and order management training',
        'Performance on mobile networks',
      ],
      es: [
        'Catálogo, fichas de producto y buscador',
        'Diseño del carrito y del proceso de pago',
        'Configuración de la pasarela de pago',
        'Configuración de envíos, impuestos y stock',
        'Formación para gestionar productos y pedidos',
        'Rendimiento en redes móviles',
      ],
    },
    related: [],
  },
  {
    id: 'interactive',
    title: { en: 'Interactive Experiences', es: 'Experiencias interactivas' },
    lead: {
      en: 'Real-time 3D and motion that turn a visit into something people remember.',
      es: '3D en tiempo real y animación que convierten una visita en algo que se recuerda.',
    },
    description: {
      en: 'WebGL scenes, scroll-driven storytelling and interactive product views, always with a fallback for devices that can’t run them and an eye on loading times.',
      es: 'Escenas WebGL, narrativas guiadas por el scroll y vistas interactivas de producto, siempre con una alternativa para los dispositivos que no pueden ejecutarlas y vigilando los tiempos de carga.',
    },
    benefits: {
      en: [
        'A first impression that sets your brand apart.',
        'Complex products or ideas explained visually.',
        'Motion that guides attention instead of getting in the way.',
      ],
      es: [
        'Una primera impresión que diferencia a tu marca.',
        'Productos o ideas complejas explicados de forma visual.',
        'Movimiento que guía la atención en lugar de estorbar.',
      ],
    },
    features: {
      en: [
        '3D scenes with Three.js and React Three Fiber',
        'Scroll storytelling with GSAP',
        'Static fallbacks and reduced-motion support',
        'Quality levels adapted to each device',
        'Interactive product or concept views',
        'Optimised models, textures and loading',
      ],
      es: [
        'Escenas 3D con Three.js y React Three Fiber',
        'Narrativa con scroll mediante GSAP',
        'Alternativas estáticas y soporte de movimiento reducido',
        'Niveles de calidad adaptados a cada dispositivo',
        'Vistas interactivas de producto o concepto',
        'Modelos, texturas y carga optimizados',
      ],
    },
    related: ['goat-burger-bar', 'bribbon'],
  },
  {
    id: 'booking',
    title: { en: 'Booking Systems', es: 'Sistemas de reservas' },
    lead: {
      en: 'Appointments and reservations online, connected to your real availability.',
      es: 'Citas y reservas online, conectadas a tu disponibilidad real.',
    },
    description: {
      en: 'A booking flow designed for phones — service, day, time, details — backed by the schedule you actually work, so customers only see slots that are really free.',
      es: 'Un proceso de reserva pensado para el móvil —servicio, día, hora, datos— apoyado en el horario con el que trabajas de verdad, para que el cliente solo vea huecos realmente libres.',
    },
    benefits: {
      en: [
        'Customers can book at any time, without calling.',
        'Your calendar, services and durations in one place.',
        'Fewer back-and-forth messages to agree on a time.',
      ],
      es: [
        'Tus clientes pueden reservar a cualquier hora, sin llamar.',
        'Tu calendario, servicios y duraciones en un mismo sitio.',
        'Menos mensajes de ida y vuelta para cuadrar una hora.',
      ],
    },
    features: {
      en: [
        'Services with prices and durations',
        'Availability by day and time slot',
        'Step-by-step booking on mobile',
        'Confirmation messages',
        'Management panel for your schedule',
        'Integration with your existing tools when possible',
      ],
      es: [
        'Servicios con precio y duración',
        'Disponibilidad por día y franja horaria',
        'Reserva paso a paso en el móvil',
        'Mensajes de confirmación',
        'Panel de gestión de tu agenda',
        'Integración con tus herramientas actuales cuando sea posible',
      ],
    },
    // None of the projects shown has a booking system of its own: they link to the
    // restaurant's existing provider, or take bookings by phone and WhatsApp.
    related: [],
  },
  {
    id: 'automation',
    title: { en: 'Business Automation', es: 'Automatización de procesos' },
    lead: {
      en: 'Forms, emails and workflows that take repetitive tasks off your plate.',
      es: 'Formularios, emails y flujos de trabajo que te quitan tareas repetitivas.',
    },
    description: {
      en: 'We map the manual steps behind a task — an enquiry, a quote, a follow-up — and connect the tools involved so the routine part runs on its own and you keep control of the rest.',
      es: 'Analizamos los pasos manuales detrás de una tarea —una consulta, un presupuesto, un seguimiento— y conectamos las herramientas implicadas para que la parte rutinaria funcione sola y tú mantengas el control del resto.',
    },
    benefits: {
      en: [
        'Less time copying data between tools.',
        'Requests that reach the right inbox, with the right details.',
        'Processes documented and easy to adjust.',
      ],
      es: [
        'Menos tiempo copiando datos entre herramientas.',
        'Solicitudes que llegan al buzón correcto y con los datos adecuados.',
        'Procesos documentados y fáciles de ajustar.',
      ],
    },
    features: {
      en: [
        'Smart forms with validation',
        'Transactional and notification emails',
        'Connections between web, email and spreadsheets or CRMs',
        'Internal dashboards',
        'Automatic quotes or documents from templates',
        'Documentation and handover',
      ],
      es: [
        'Formularios inteligentes con validación',
        'Emails transaccionales y de aviso',
        'Conexiones entre la web, el email y hojas de cálculo o CRMs',
        'Paneles internos',
        'Presupuestos o documentos automáticos a partir de plantillas',
        'Documentación y traspaso',
      ],
    },
    related: [],
  },
  {
    // Its interactive demo is src/components/sections/LoyaltyDemo.tsx.
    id: 'loyalty',
    title: { en: 'Loyalty Cards', es: 'Tarjetas de fidelización' },
    lead: {
      en: 'The stamp card, on your customers’ phones and in your brand’s colours.',
      es: 'La tarjeta de sellos de siempre, en el móvil de tus clientes y con los colores de tu marca.',
    },
    description: {
      en: 'Your customer scans a code on the counter, saves the card in Apple Wallet or Google Wallet and collects a stamp with every purchase. You add the stamps from your phone and decide the reward.',
      es: 'Tu cliente escanea un código en el mostrador, guarda la tarjeta en Apple Wallet o Google Wallet y suma un sello con cada compra. Tú pones los sellos desde tu móvil y decides el premio.',
    },
    benefits: {
      en: [
        'No app to download and no paper card to lose.',
        'A reason to come back, always on your customer’s phone.',
        'A direct way to reach the customers who agree to it.',
      ],
      es: [
        'Sin apps que descargar ni tarjetas de cartón que se pierden.',
        'Un motivo para volver, siempre en el móvil de tu cliente.',
        'Una vía directa para avisar a los clientes que lo aceptan.',
      ],
    },
    features: {
      en: [
        'Card designed with your logo and colours',
        'Counter poster with a QR code',
        'Stamp reader on the shop’s phone',
        'Reward and number of stamps of your choice',
        'Messages when nearby, after a while away or on birthdays',
        'Offers only for those who agree to receive them',
      ],
      es: [
        'Tarjeta diseñada con tu logo y tus colores',
        'Cartel para el mostrador con código QR',
        'Lector de sellos en el móvil del comercio',
        'El premio y el número de sellos que elijas',
        'Avisos al pasar cerca, tras un tiempo sin venir o en el cumpleaños',
        'Ofertas solo para quien acepta recibirlas',
      ],
    },
    related: [],
  },
];

export const faqs: { q: Localized; a: Localized }[] = [
  {
    q: { en: 'How much does a project cost?', es: '¿Cuánto cuesta un proyecto?' },
    a: {
      en: 'It depends on the scope: number of pages, content, integrations and the amount of animation or 3D. After a first conversation you receive a written proposal with the price and exactly what it includes.',
      es: 'Depende del alcance: número de páginas, contenidos, integraciones y la cantidad de animación o 3D. Después de una primera conversación recibes una propuesta por escrito con el precio y exactamente lo que incluye.',
    },
  },
  {
    q: { en: 'How long does it take?', es: '¿Cuánto se tarda?' },
    a: {
      en: 'A focused landing page needs less time than a multilingual site or an online store. Every proposal includes an estimated calendar with milestones, agreed before work starts.',
      es: 'Una landing concreta necesita menos tiempo que una web multidioma o una tienda online. Cada propuesta incluye un calendario estimado con hitos, que se acuerda antes de empezar.',
    },
  },
  {
    q: { en: 'Do you work with clients outside Spain?', es: '¿Trabajáis con clientes fuera de España?' },
    a: {
      en: 'Yes. Projects are run remotely, in English or Spanish, with video calls at the key moments.',
      es: 'Sí. Los proyectos se llevan en remoto, en español o en inglés, con videollamadas en los momentos clave.',
    },
  },
  {
    q: { en: 'Who provides the texts and photos?', es: '¿Quién aporta los textos y las fotos?' },
    a: {
      en: 'You know your business best, so we start from your material and help you structure and polish it. If something is missing, we tell you exactly what is needed before it holds the project up.',
      es: 'Nadie conoce tu negocio como tú, así que partimos de tu material y te ayudamos a ordenarlo y pulirlo. Si falta algo, te decimos exactamente qué se necesita antes de que frene el proyecto.',
    },
  },
  {
    q: { en: 'Will I be able to edit the website myself?', es: '¿Podré editar la web yo mismo?' },
    a: {
      en: 'If you need to update content regularly, an editing system can be part of the project. It is defined in the proposal, together with a short training session.',
      es: 'Si necesitas actualizar contenidos a menudo, un sistema de edición puede formar parte del proyecto. Se define en la propuesta, junto con una pequeña formación.',
    },
  },
  {
    q: { en: 'Can you guarantee sales or a top position on Google?', es: '¿Podéis garantizar ventas o una primera posición en Google?' },
    a: {
      en: 'No one can honestly guarantee that. What we commit to is a fast, accessible, carefully built website with solid technical SEO foundations — the part that depends on the website itself.',
      es: 'Nadie puede garantizarlo con honestidad. A lo que sí nos comprometemos es a una web rápida, accesible y bien construida, con una base sólida de SEO técnico: la parte que depende de la propia web.',
    },
  },
  {
    q: { en: 'What happens after launch?', es: '¿Qué pasa después del lanzamiento?' },
    a: {
      en: 'We stay available for adjustments, improvements and new features. How that support works is agreed in each proposal.',
      es: 'Seguimos disponibles para ajustes, mejoras y nuevas funcionalidades. Cómo funciona ese acompañamiento se acuerda en cada propuesta.',
    },
  },
];
