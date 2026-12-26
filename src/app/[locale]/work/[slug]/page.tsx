import type { Metadata } from 'next';
import Image from 'next/image';
import { Fragment } from 'react';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { MediaReveal } from '@/components/animations/MediaReveal';
import { TransitionLink } from '@/components/animations/PageTransition';
import { Reveal } from '@/components/animations/Reveal';
import { SplitReveal } from '@/components/animations/SplitReveal';
import { ArrowLink, ButtonLink } from '@/components/ui/Button';
import { LivePreview } from '@/components/ui/LivePreview';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { StatusTag } from '@/components/ui/StatusTag';
import { getCapture } from '@/data/captures';
import { getNextProject, getProject, projects } from '@/data/projects';
import type { Locale } from '@/i18n/routing';
import { JsonLd } from '@/components/seo/JsonLd';
import { siteConfig } from '@/data/site';
import { absoluteUrl, localizedUrl, pageMetadata } from '@/lib/seo';
import { cn, displayHost, pad } from '@/lib/utils';

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<'/[locale]/work/[slug]'>): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const t = await getTranslations('Meta');
  const c = await getTranslations('Common');
  return pageMetadata({
    locale: locale as Locale,
    href: { pathname: '/work/[slug]', params: { slug } },
    title: `${project.name} · ${t('caseStudy')}`,
    description: project.summary[locale as Locale],
    // Rendered by `npm run og`.
    image: { url: `/og/work-${slug}-${locale}.jpg`, width: 1200, height: 630, alt: c('coverAlt', { name: project.name }) },
    type: 'article',
  });
}

function TextBlock({ id, label, paragraphs }: { id: string; label: string; paragraphs: string[] }) {
  return (
    <section aria-labelledby={id} className="grid gap-6 border-t border-line py-16 md:grid-cols-12 md:gap-6 md:py-24">
      <div className="md:col-span-4">
        <SectionLabel as="h2">
          <span id={id}>{label}</span>
        </SectionLabel>
      </div>
      <Reveal items=":scope > *" stagger={0.08} className="flex flex-col gap-6 md:col-span-7 md:col-start-6">
        {paragraphs.map((text) => (
          <p key={text} className="text-[clamp(1.15rem,1.65vw,1.6rem)] leading-[1.45] tracking-[-0.01em] text-paper/90">
            {text}
          </p>
        ))}
      </Reveal>
    </section>
  );
}

export default async function ProjectPage({ params }: PageProps<'/[locale]/work/[slug]'>) {
  const { slug } = await params;
  const locale = (await params).locale as Locale;
  const project = getProject(slug);
  if (!project) notFound();

  const t = await getTranslations('Project');
  const c = await getTranslations('Common');
  const cover = getCapture(project.cover);
  const coverMobile = getCapture(project.coverMobile);
  const next = getNextProject(project.slug);
  const nextCover = getCapture(next.cover);
  const host = displayHost(project.url);
  const capturedOn = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(cover.capturedAt));
  const nextHref = { pathname: '/work/[slug]', params: { slug: next.slug } } as const;

  const facts = [
    { label: t('category'), value: project.category[locale] },
    { label: t('year'), value: String(project.year) },
    { label: t('location'), value: project.location[locale] },
  ];

  const url = localizedUrl({ pathname: '/work/[slug]', params: { slug: project.slug } }, locale);
  const m = await getTranslations('Meta');
  const structured = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        name: project.name,
        url,
        description: project.summary[locale],
        about: project.category[locale],
        dateCreated: String(project.year),
        inLanguage: locale,
        image: absoluteUrl(`/og/work-${project.slug}-${locale}.jpg`),
        sameAs: project.url,
        creator: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.url },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: siteConfig.name, item: localizedUrl('/', locale) },
          { '@type': 'ListItem', position: 2, name: m('workTitle'), item: localizedUrl('/work', locale) },
          { '@type': 'ListItem', position: 3, name: project.name, item: url },
        ],
      },
    ],
  };

  return (
    <article aria-labelledby="project-title">
      <JsonLd data={structured} />
      {/* Hero */}
      <header className="container-x pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
        <Reveal play="load" afterIntro y={10}>
          <ArrowLink href="/work" className="text-mute [&_svg]:rotate-180">
            {t('back')}
          </ArrowLink>
        </Reveal>
        <Reveal play="load" afterIntro delay={0.1} y={12} className="mt-12 flex flex-wrap items-center gap-4 md:mt-16">
          <SectionLabel>{project.category[locale]}</SectionLabel>
          <StatusTag status={project.status} accent={project.accent} />
        </Reveal>
        <SplitReveal as="h1" id="project-title" play="load" afterIntro delay={0.2} className="display mt-6 text-display-xl">
          {project.name}
        </SplitReveal>

        <Reveal play="load" afterIntro delay={0.5} className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12 md:gap-6">
          <p className="text-lead text-paper/90 md:col-span-6">{project.summary[locale]}</p>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-6 text-sm md:col-span-5 md:col-start-8">
            {facts.map((fact) => (
              <div key={fact.label} className="border-t border-line pt-3">
                <dt className="label text-mute">{fact.label}</dt>
                <dd className="mt-2 text-paper">{fact.value}</dd>
              </div>
            ))}
            <div className="border-t border-line pt-3">
              <dt className="label text-mute">{t('website')}</dt>
              <dd className="mt-2">
                <a href={project.url} target="_blank" rel="noopener noreferrer" className="link-underline text-paper">
                  {/* A long host ("bribbonupload.vercel.app") may wrap, before one of its dots. */}
                  {host.split('.').map((part, index) => (
                    <Fragment key={index}>
                      {index > 0 && <wbr />}
                      {index > 0 ? `.${part}` : part}
                    </Fragment>
                  ))}
                  <span className="sr-only"> ({c('newTab')})</span>
                </a>
              </dd>
            </div>
          </dl>
        </Reveal>
      </header>

      <div className="container-x mt-16 md:mt-24">
        <MediaReveal className="aspect-[16/10]">
          <Image
            src={cover.src}
            alt={c('coverAlt', { name: project.name })}
            fill
            preload
            sizes="(max-width: 767px) 92vw, 94vw"
            quality={85}
            className="object-cover object-top"
          />
        </MediaReveal>
        <p className="mt-4 text-xs text-mute">{t('capturedOn', { date: capturedOn })}</p>
      </div>

      <div className="container-x mt-20 md:mt-32">
        <TextBlock id="overview" label={t('overview')} paragraphs={project.overview[locale]} />
        {project.challenge && <TextBlock id="challenge" label={t('challenge')} paragraphs={project.challenge[locale]} />}

        {/* Approach + role */}
        <section aria-labelledby="approach" className="grid gap-10 border-t border-line py-16 md:grid-cols-12 md:gap-6 md:py-24">
          <div className="md:col-span-4">
            <SectionLabel as="h2">
              <span id="approach">{t('approach')}</span>
            </SectionLabel>
          </div>
          <Reveal as="ol" items=":scope > li" stagger={0.08} className="flex flex-col md:col-span-7 md:col-start-6">
            {project.approach[locale].map((item, i) => (
              <li key={item} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-line py-5 first:pt-0">
                <span className="label pt-1.5 text-lime">{pad(i + 1)}</span>
                <p className="text-lg leading-relaxed text-paper/90">{item}</p>
              </li>
            ))}
          </Reveal>
          <div className="md:col-span-7 md:col-start-6">
            <h3 className="label text-mute">{t('role')}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.role[locale].map((role) => (
                <li key={role} className="rounded-full border border-line-strong px-4 py-2 text-sm text-paper/90">
                  {role}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Live preview */}
      <section aria-labelledby="preview" className="container-x border-t border-line py-16 md:py-24">
        <div className="grid gap-6 md:grid-cols-12">
          <div className="md:col-span-4">
            <SectionLabel as="h2">
              <span id="preview">{t('preview')}</span>
            </SectionLabel>
          </div>
          <p className="text-mute md:col-span-6 md:col-start-6">{t('previewIntro')}</p>
        </div>
        <Reveal className="mt-10 md:mt-14">
          <LivePreview
            url={project.url}
            host={host}
            embeddable={project.embeddable}
            desktopShot={cover}
            mobileShot={coverMobile}
            labels={{
              load: t('previewLoad'),
              loadNote: t('previewLoadNote', { host }),
              loading: t('previewLoading', { host }),
              blocked: t('previewBlocked', { host }),
              open: t('previewOpen'),
              newTab: c('newTab'),
              device: t('previewDevice'),
              desktop: t('desktop'),
              mobile: t('mobile'),
              frameTitle: t('previewFrameTitle', { name: project.name }),
            }}
          />
        </Reveal>
      </section>

      {/* Visual experience */}
      <section aria-labelledby="visual" className="border-t border-line py-16 md:py-24">
        <div className="container-x grid gap-6 md:grid-cols-12">
          <div className="md:col-span-4">
            <SectionLabel as="h2">
              <span id="visual">{t('visual')}</span>
            </SectionLabel>
          </div>
          <p className="text-mute md:col-span-6 md:col-start-6">{t('visualIntro')}</p>
        </div>

        <div className="container-x mt-12 grid gap-x-6 gap-y-12 md:mt-16 md:grid-cols-2 md:gap-y-16">
          {project.gallery.map((item, i) => {
            const shot = getCapture(item.id);
            const wide = i % 3 === 0;
            return (
              <figure key={item.id} className={cn(wide && 'md:col-span-2')}>
                <MediaReveal inset={wide ? 6 : 5} className="aspect-[16/10]">
                  <Image src={shot.src} alt={`${project.name}: ${item.caption[locale]}`} fill sizes={wide ? '(max-width: 767px) 92vw, 94vw' : '(max-width: 767px) 92vw, 46vw'} className="object-cover object-top" />
                </MediaReveal>
                <figcaption className="mt-4 flex items-center gap-4 text-sm text-mute">
                  <span className="label text-lime">{pad(i + 1)}</span>
                  {item.caption[locale]}
                </figcaption>
              </figure>
            );
          })}
        </div>

        {/* Phone screens: a swipeable row on small screens, a row of columns above. */}
        <div className="container-x mt-20 md:mt-28">
          <h3 className="label text-mute">{t('mobileTitle')}</h3>
        </div>
        <ul
          className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[clamp(1rem,4.2vw,3.75rem)] pb-4 [scrollbar-width:none] md:mx-auto md:grid md:max-w-[1760px] md:snap-none md:gap-6 md:overflow-visible md:pb-0"
          style={{ gridTemplateColumns: `repeat(${Math.max(project.mobileGallery.length, 3)}, minmax(0, 1fr))` }}
          data-lenis-prevent-horizontal=""
        >
          {project.mobileGallery.map((item) => {
            const shot = getCapture(item.id);
            return (
              <li key={item.id} className="w-[68vw] max-w-[20rem] shrink-0 snap-center md:w-auto md:max-w-none">
                <figure>
                  <div className="relative aspect-[1080/2337] overflow-hidden rounded-[1.6rem] border border-line-strong bg-ink-2">
                    <Image src={shot.src} alt={`${project.name}: ${item.caption[locale]} (${t('mobile')})`} fill sizes="(max-width: 767px) 68vw, 24vw" className="object-cover object-top" />
                  </div>
                  <figcaption className="mt-4 text-sm text-mute">{item.caption[locale]}</figcaption>
                </figure>
              </li>
            );
          })}
        </ul>

        {project.fullPage && (
          <div className="container-x mt-20 md:mt-28">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h3 className="label text-mute">{t('fullPage')}</h3>
              <p className="text-xs text-mute">{t('fullPageHint')}</p>
            </div>
            <div
              className="relative mt-6 h-[78svh] overflow-y-auto overscroll-contain rounded-lg border border-line-strong bg-ink-2 [scrollbar-width:thin]"
              data-lenis-prevent=""
              tabIndex={0}
              aria-label={`${project.name}: ${t('fullPage')}`}
            >
              <Image
                src={getCapture(project.fullPage).src}
                alt={`${project.name}: ${t('fullPage')}`}
                width={getCapture(project.fullPage).width}
                height={getCapture(project.fullPage).height}
                sizes="(max-width: 767px) 92vw, 1000px"
                className="mx-auto h-auto w-full max-w-[1000px]"
              />
            </div>
          </div>
        )}
      </section>

      {/* Features */}
      <section aria-labelledby="features" className="container-x border-t border-line py-16 md:py-24">
        <div className="grid gap-6 md:grid-cols-12">
          <div className="md:col-span-4">
            <SectionLabel as="h2">
              <span id="features">{t('features')}</span>
            </SectionLabel>
          </div>
          <p className="text-mute md:col-span-6 md:col-start-6">{t('featuresNote')}</p>
        </div>
        <Reveal as="ul" items=":scope > li" stagger={0.06} className="mt-12 grid gap-x-6 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
          {project.features[locale].map((feature, i) => (
            <li key={feature.title} className="border-t border-line py-7">
              <span className="label text-lime">{pad(i + 1)}</span>
              <h3 className="mt-4 text-xl font-semibold tracking-tight">{feature.title}</h3>
              <p className="mt-3 leading-relaxed text-mute">{feature.text}</p>
            </li>
          ))}
        </Reveal>
      </section>

      {/* Technologies */}
      <section aria-labelledby="technologies" className="container-x border-t border-line py-16 md:py-24">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <SectionLabel as="h2">
              <span id="technologies">{t('technologies')}</span>
            </SectionLabel>
          </div>
          <div className="md:col-span-7 md:col-start-6">
            <Reveal as="ul" items=":scope > li" stagger={0.04} className="flex flex-wrap gap-2.5">
              {project.technologies.map((tech) => (
                <li key={tech} className="rounded-full border border-line-strong px-4 py-2.5 text-sm text-paper">
                  {tech}
                </li>
              ))}
            </Reveal>
            <p className="mt-6 text-sm text-mute">{t('technologiesNote')}</p>
          </div>
        </div>
      </section>

      {/* Live CTA */}
      <section aria-labelledby="live" className="container-x border-t border-line py-20 md:py-28">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <SplitReveal as="h2" id="live" className="display text-display-md">
              {t('liveTitle')}
            </SplitReveal>
            <p className="mt-6 max-w-lg text-lead text-mute">{t('liveBody', { host })}</p>
          </div>
          <Reveal className="flex md:col-span-5 md:justify-end">
            <ButtonLink href={project.url} external newTabLabel={c('newTab')} variant="lime" size="lg">
              {t('liveCta')}
            </ButtonLink>
          </Reveal>
        </div>
      </section>

      {/* Next project */}
      <section aria-labelledby="next" className="border-t border-line">
        <TransitionLink href={nextHref} className="group/next block py-20 md:py-28" data-cursor="view" data-cursor-label={c('view')}>
          <div className="container-x grid items-end gap-8 md:grid-cols-12">
            {/* Seven columns: "PERRETOSA" at this size needs about half the grid. */}
            <div className="md:col-span-7">
              <SectionLabel as="span">{t('nextProject')}</SectionLabel>
              <h2 id="next" className="display mt-6 text-display-lg transition-colors duration-500 group-hover/next:text-lime">
                {next.name}
              </h2>
              <p className="mt-4 text-mute">{next.category[locale]}</p>
            </div>
            <div className="md:col-span-5">
              <MediaReveal className="aspect-[16/10]">
                <Image
                  src={nextCover.src}
                  alt=""
                  fill
                  sizes="(max-width: 767px) 92vw, 38vw"
                  className="object-cover object-top transition-transform duration-[1.6s] ease-expo group-hover/next:scale-[1.04]"
                />
              </MediaReveal>
            </div>
          </div>
        </TransitionLink>
      </section>
    </article>
  );
}
