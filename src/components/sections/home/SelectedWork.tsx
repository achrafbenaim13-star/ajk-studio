import Image from 'next/image';
import { getLocale, getTranslations } from 'next-intl/server';
import { MediaReveal } from '@/components/animations/MediaReveal';
import { TransitionLink } from '@/components/animations/PageTransition';
import { Reveal } from '@/components/animations/Reveal';
import { SplitReveal } from '@/components/animations/SplitReveal';
import { ArrowLink, ButtonLink } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { StatusTag } from '@/components/ui/StatusTag';
import { getCapture } from '@/data/captures';
import { projects, type Project } from '@/data/projects';
import type { Locale } from '@/i18n/routing';
import { cn, pad } from '@/lib/utils';

type Layout = 'left' | 'right' | 'wide';

async function ProjectFeature({ project, index, layout }: { project: Project; index: number; layout: Layout }) {
  const locale = (await getLocale()) as Locale;
  const c = await getTranslations('Common');
  const cover = getCapture(project.cover);
  const href = { pathname: '/work/[slug]', params: { slug: project.slug } } as const;
  const wide = layout === 'wide';

  const media = (
    <TransitionLink
      href={href}
      tabIndex={-1}
      aria-hidden="true"
      data-cursor="view"
      data-cursor-label={c('view')}
      className={cn('group/media block', layout === 'left' && 'md:col-span-8', layout === 'right' && 'md:col-span-8 md:col-start-5 md:row-start-1', wide && 'md:col-span-12')}
    >
      <MediaReveal className={wide ? 'aspect-[16/10] md:aspect-[2.25/1]' : 'aspect-[16/10]'}>
        <Image
          src={cover.src}
          alt={c('coverAlt', { name: project.name })}
          fill
          sizes={wide ? '(max-width: 767px) 92vw, 94vw' : '(max-width: 767px) 92vw, 62vw'}
          quality={75}
          className="object-cover object-top transition-transform duration-[1.6s] ease-expo group-hover/media:scale-[1.035]"
        />
      </MediaReveal>
    </TransitionLink>
  );

  const info = (
    <Reveal
      items=":scope > *"
      stagger={0.07}
      className={cn(
        'flex flex-col items-start gap-5',
        layout === 'left' && 'md:col-span-4 md:col-start-9 md:pb-2',
        layout === 'right' && 'md:col-span-4 md:col-start-1 md:row-start-1 md:pb-2',
        wide && 'md:col-span-12 md:grid md:grid-cols-12 md:items-end md:gap-6',
      )}
    >
      <div className={cn('flex flex-col items-start gap-5', wide && 'md:col-span-5')}>
        <p className="label flex items-center gap-4 text-mute">
          <span className="text-lime">{pad(index + 1)}</span>
          <span aria-hidden="true" className="h-px w-10 bg-line-strong" />
          <span>{project.category[locale]}</span>
        </p>
        <h3 id={`project-${project.slug}`} className="display text-display-sm">
          {project.name}
        </h3>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-mute">
          <StatusTag status={project.status} accent={project.accent} />
          <span>{project.location[locale]}</span>
          <span aria-hidden="true">·</span>
          <span>{project.year}</span>
        </div>
      </div>
      <p className={cn('max-w-md leading-relaxed text-mute', wide && 'md:col-span-4 md:col-start-6')}>{project.summary[locale]}</p>
      <div className={cn('flex flex-wrap gap-3', wide && 'md:col-span-3 md:col-start-10 md:justify-end')}>
        <ButtonLink href={href} size="md">
          {c('viewCase')}
        </ButtonLink>
        <ButtonLink href={project.url} external newTabLabel={c('newTab')} variant="ghost" size="md" aria-label={`${c('visitSite')}: ${project.name}`}>
          {c('visitSite')}
        </ButtonLink>
      </div>
    </Reveal>
  );

  return (
    <article aria-labelledby={`project-${project.slug}`} className="grid grid-cols-1 items-end gap-8 md:grid-cols-12 md:gap-x-6 md:gap-y-10">
      {media}
      {info}
    </article>
  );
}

/** Three real projects, three compositions: image left, image right, full width. */
export async function SelectedWork() {
  const t = await getTranslations('SelectedWork');
  const c = await getTranslations('Common');
  const layouts: Layout[] = ['left', 'right', 'wide'];

  return (
    <section aria-labelledby="work-title" data-defer-render="" className="relative bg-ink py-28 md:py-40">
      <div className="container-x">
        <header className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <SectionLabel>{t('label')}</SectionLabel>
            <SplitReveal as="h2" id="work-title" className="display mt-6 text-display-lg">
              <span className="block">{t('title1')}</span>{' '}
              <span className="serif-accent block pl-[1.1em]">{t('title2')}</span>
            </SplitReveal>
          </div>
          <Reveal className="flex flex-col items-start gap-6 md:col-span-4 md:col-start-9 md:pb-3">
            <p className="text-lead text-mute">{t('intro')}</p>
            <ArrowLink href="/work">{c('allProjects')}</ArrowLink>
          </Reveal>
        </header>

        <div className="mt-20 flex flex-col gap-28 md:mt-32 md:gap-44">
          {projects.slice(0, 3).map((project, i) => (
            <ProjectFeature key={project.slug} project={project} index={i} layout={layouts[i]} />
          ))}
        </div>
      </div>
    </section>
  );
}
