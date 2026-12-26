import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { MediaReveal } from '@/components/animations/MediaReveal';
import { TransitionLink } from '@/components/animations/PageTransition';
import { Reveal } from '@/components/animations/Reveal';
import { PageCta } from '@/components/sections/PageCta';
import { PageHeader } from '@/components/sections/PageHeader';
import { ButtonLink } from '@/components/ui/Button';
import { StatusTag } from '@/components/ui/StatusTag';
import { getCapture } from '@/data/captures';
import { projects, type Project } from '@/data/projects';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { pad } from '@/lib/utils';

export async function generateMetadata({ params }: PageProps<'/[locale]/work'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations('Meta');
  return pageMetadata({ locale, href: '/work', title: t('workTitle'), description: t('workDescription') });
}

async function WorkItem({ project, index, locale }: { project: Project; index: number; locale: Locale }) {
  const c = await getTranslations('Common');
  const desktop = getCapture(project.cover);
  const mobile = getCapture(project.coverMobile);
  const href = { pathname: '/work/[slug]', params: { slug: project.slug } } as const;

  return (
    <article aria-labelledby={`work-${project.slug}`} className="grid gap-x-6 gap-y-8 md:grid-cols-12">
      <TransitionLink
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        data-cursor="view"
        data-cursor-label={c('view')}
        className="group/media grid grid-cols-12 items-end gap-3 md:col-span-12 md:gap-6"
      >
        <MediaReveal className="col-span-12 aspect-[16/10] md:col-span-9">
          <Image
            src={desktop.src}
            alt={c('coverAlt', { name: project.name })}
            fill
            sizes="(max-width: 767px) 92vw, 70vw"
            className="object-cover object-top transition-transform duration-[1.6s] ease-expo group-hover/media:scale-[1.035]"
          />
        </MediaReveal>
        <MediaReveal inset={4} className="hidden aspect-[1080/2337] rounded-[1.4rem] md:col-span-3 md:block">
          <Image src={mobile.src} alt="" fill sizes="22vw" className="object-cover object-top" />
        </MediaReveal>
      </TransitionLink>

      <Reveal items=":scope > *" stagger={0.07} className="grid gap-6 border-t border-line pt-7 md:col-span-12 md:grid-cols-12 md:items-start">
        <div className="md:col-span-5">
          <p className="label flex items-center gap-4 text-mute">
            <span className="text-lime">{pad(index + 1)}</span>
            <span aria-hidden="true" className="h-px w-10 bg-line-strong" />
            <span>{project.category[locale]}</span>
          </p>
          <h2 id={`work-${project.slug}`} className="display mt-4 text-display-md">
            {project.name}
          </h2>
        </div>
        <div className="flex flex-col gap-4 md:col-span-4">
          <p className="leading-relaxed text-mute">{project.summary[locale]}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-mute">
            <StatusTag status={project.status} accent={project.accent} />
            <span>{project.location[locale]}</span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 md:col-span-3 md:justify-end">
          <ButtonLink href={href} size="md">
            {c('viewCase')}
          </ButtonLink>
          <ButtonLink href={project.url} external newTabLabel={c('newTab')} variant="ghost" size="md" aria-label={`${c('visitSite')}: ${project.name}`}>
            {c('visitSite')}
          </ButtonLink>
        </div>
      </Reveal>
    </article>
  );
}

export default async function WorkPage({ params }: PageProps<'/[locale]/work'>) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations('Work');

  return (
    <>
      <PageHeader label={t('label')} title={<span className="block">{t('title')}</span>} intro={t('intro')}>
        <p className="flex items-start gap-3 text-sm leading-relaxed text-mute md:col-span-6 md:col-start-7 lg:col-span-5 lg:col-start-8">
          <span aria-hidden="true" className="mt-[0.45em] size-1.5 shrink-0 rounded-full bg-lime" />
          {t('note')}
        </p>
      </PageHeader>

      <section aria-label={t('label')} className="container-x flex flex-col gap-28 pb-28 md:gap-40 md:pb-40">
        {projects.map((project, i) => (
          <WorkItem key={project.slug} project={project} index={i} locale={locale} />
        ))}
      </section>

      <PageCta title1={t('ctaTitle1')} title2={t('ctaTitle2')} body={t('ctaBody')} />
    </>
  );
}
