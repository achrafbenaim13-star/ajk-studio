import { contactDetails } from './contact-details';
import type { Localized } from './types';

/**
 * TEMPLATES for the legal notice (LSSI-CE, art. 10) and the privacy policy (GDPR /
 * LOPDGDD). Text between [[double brackets]] is a placeholder, highlighted on the page:
 * replace it with the real details and have both documents reviewed before launch.
 * What the site actually does (cookies, storage, providers) was checked in its code.
 */
export type LegalBlock = { heading: Localized; body: Localized<string[]> };

export const LEGAL_UPDATED = '2026-10-19';

export const legalNotice: LegalBlock[] = [
  {
    heading: { en: 'Website owner', es: 'Titular del sitio web' },
    body: {
      en: [
        `In compliance with Spanish Law 34/2002 on Information Society Services (LSSI-CE), the owner of this website is: Achraf Benaim Hammad, trading as AJK Studio. Tax ID (NIF/NIE): [[NIF/NIE]]. Address: [[Full postal address]]. Email: ${contactDetails.email}.`,
      ],
      es: [
        `En cumplimiento de la Ley 34/2002, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), el titular de este sitio web es: Achraf Benaim Hammad, que opera como AJK Studio. NIF/NIE: [[NIF/NIE]]. Domicilio: [[Dirección postal completa]]. Correo electrónico: ${contactDetails.email}.`,
      ],
    },
  },
  {
    heading: { en: 'Purpose', es: 'Objeto' },
    body: {
      en: ['This website presents the design and web development services of AJK Studio and its portfolio, and offers a form to request information about a project.'],
      es: ['Este sitio web presenta los servicios de diseño y desarrollo web de AJK Studio y su portfolio, y ofrece un formulario para solicitar información sobre un proyecto.'],
    },
  },
  {
    heading: { en: 'Intellectual property', es: 'Propiedad intelectual e industrial' },
    body: {
      en: [
        'The design, code, texts, the AJK Studio brand and its logo are owned by the website owner, unless stated otherwise. Screenshots of projects belong to their respective owners and are shown as portfolio examples.',
        'Reproducing, distributing or transforming the content without permission is not allowed, except for private use.',
      ],
      es: [
        'El diseño, el código, los textos, la marca AJK Studio y su logotipo pertenecen al titular del sitio web, salvo que se indique lo contrario. Las capturas de los proyectos pertenecen a sus respectivos titulares y se muestran como ejemplos de portfolio.',
        'No está permitida la reproducción, distribución o transformación de los contenidos sin autorización, salvo para uso privado.',
      ],
    },
  },
  {
    heading: { en: 'Links and embedded websites', es: 'Enlaces y webs integradas' },
    body: {
      en: [
        'Some pages link to, or show inside a frame on request, websites owned by third parties. The owner of this website is not responsible for their content or policies.',
      ],
      es: [
        'Algunas páginas enlazan a webs de terceros o, si el usuario lo solicita, las muestran dentro de un marco. El titular de este sitio no se hace responsable de sus contenidos ni de sus políticas.',
      ],
    },
  },
  {
    heading: { en: 'Liability', es: 'Responsabilidad' },
    body: {
      en: ['The owner works to keep the information on this website accurate and the service available, but cannot guarantee the absence of errors or interruptions.'],
      es: ['El titular procura que la información de este sitio sea correcta y que el servicio esté disponible, pero no puede garantizar la ausencia de errores o interrupciones.'],
    },
  },
  {
    heading: { en: 'Applicable law', es: 'Legislación aplicable' },
    body: {
      en: ['This legal notice is governed by Spanish law. [[Courts with jurisdiction, if applicable]].'],
      es: ['Este aviso legal se rige por la legislación española. [[Juzgados y tribunales competentes, si procede]].'],
    },
  },
];

export const privacyPolicy: LegalBlock[] = [
  {
    heading: { en: 'Data controller', es: 'Responsable del tratamiento' },
    body: {
      en: [`Achraf Benaim Hammad (AJK Studio). Tax ID (NIF/NIE): [[NIF/NIE]]. Address: [[Full postal address]]. Email: ${contactDetails.email}.`],
      es: [`Achraf Benaim Hammad (AJK Studio). NIF/NIE: [[NIF/NIE]]. Domicilio: [[Dirección postal completa]]. Correo electrónico: ${contactDetails.email}.`],
    },
  },
  {
    heading: { en: 'What data we collect and why', es: 'Qué datos tratamos y para qué' },
    body: {
      en: [
        'Through the contact form: name, email, and optionally company, country, project type, budget, project description and estimated date. They are used only to answer your request and, if you wish, to prepare a proposal.',
        'Legal basis: your consent, given when you tick the box on the form, and the steps prior to a possible contract at your request.',
      ],
      es: [
        'A través del formulario de contacto: nombre, email y, de forma opcional, empresa, país, tipo de proyecto, presupuesto, descripción del proyecto y fecha estimada. Se usan únicamente para responder a tu solicitud y, si lo deseas, preparar una propuesta.',
        'Base legal: tu consentimiento, que das al marcar la casilla del formulario, y la aplicación de medidas precontractuales a petición tuya.',
      ],
    },
  },
  {
    heading: { en: 'How long we keep it', es: 'Cuánto tiempo los conservamos' },
    body: {
      en: ['[[Retention period, e.g. while the request is being handled and up to X months afterwards, unless a contract follows]].'],
      es: ['[[Plazo de conservación, p. ej. mientras se gestiona la solicitud y hasta X meses después, salvo que dé lugar a un contrato]].'],
    },
  },
  {
    heading: { en: 'Who processes it', es: 'Quién los trata' },
    body: {
      en: [
        'The website is hosted by Vercel Inc. When email delivery is enabled, form messages are sent through Resend. Both act as data processors and may process data outside the European Economic Area under the safeguards they offer. [[Review and complete the list of providers]].',
        'Your data is not sold or shared with third parties for marketing.',
      ],
      es: [
        'La web está alojada en Vercel Inc. Cuando el envío de emails está activado, los mensajes del formulario se envían a través de Resend. Ambos actúan como encargados del tratamiento y pueden tratar datos fuera del Espacio Económico Europeo con las garantías que ofrecen. [[Revisar y completar la lista de proveedores]].',
        'Tus datos no se venden ni se ceden a terceros con fines comerciales.',
      ],
    },
  },
  {
    heading: { en: 'Cookies and local storage', es: 'Cookies y almacenamiento local' },
    body: {
      en: [
        'The site uses one technical cookie, NEXT_LOCALE, to remember your language for the session, and the browser’s session storage to avoid repeating the intro animation. There are no analytics or advertising cookies.',
        'Live previews of portfolio projects load third-party websites only when you click to load them; those websites have their own cookie and privacy policies.',
      ],
      es: [
        'La web usa una cookie técnica, NEXT_LOCALE, para recordar tu idioma durante la sesión, y el almacenamiento de sesión del navegador para no repetir la animación de entrada. No hay cookies analíticas ni publicitarias.',
        'Las vistas en directo de los proyectos del portfolio cargan webs de terceros solo cuando pulsas para cargarlas; esas webs tienen sus propias políticas de cookies y privacidad.',
      ],
    },
  },
  {
    heading: { en: 'Your rights', es: 'Tus derechos' },
    body: {
      en: [
        `You can request access, rectification, erasure, objection, restriction and portability of your data by writing to ${contactDetails.email}. You may also file a complaint with the Spanish Data Protection Agency (www.aepd.es).`,
      ],
      es: [
        `Puedes solicitar el acceso, rectificación, supresión, oposición, limitación y portabilidad de tus datos escribiendo a ${contactDetails.email}. También puedes presentar una reclamación ante la Agencia Española de Protección de Datos (www.aepd.es).`,
      ],
    },
  },
];
