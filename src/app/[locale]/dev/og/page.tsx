/* eslint-disable @next/next/no-img-element -- rendered once into a static PNG by scripts/build-og.mjs */
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { POSTERS } from '@/components/3d/posters';
import { Lockup } from '@/components/ui/Logo';
import { getCapture } from '@/data/captures';
import { getProject } from '@/data/projects';
import type { Locale } from '@/i18n/routing';

/**
 * Development only: the Open Graph cards (1200x630) as a page, so they use the real
 * fonts and brand assets. `npm run og` screenshots them into public/og/.
 */
export default async function OgCardPage({ params, searchParams }: PageProps<'/[locale]/dev/og'>) {
  if (process.env.NODE_ENV !== 'development') notFound();
  const locale = (await params).locale as Locale;
  const { project: slug } = await searchParams;
  const project = typeof slug === 'string' ? getProject(slug) : undefined;
  const hero = await getTranslations('Hero');
  const meta = await getTranslations('Meta');

  return (
    <div id="og-card" className="fixed left-0 top-0 z-[95] h-[630px] w-[1200px] overflow-hidden bg-ink text-paper">
      <style>{`.site-header,footer,.intro,.cursor,.scroll-progress,.skip-link,.wa-float,nextjs-portal{display:none!important}`}</style>
      <div className="absolute inset-0 bg-[radial-gradient(60%_80%_at_78%_45%,rgb(198_255_59/0.10),transparent_70%)]" />

      {project ? (
        <>
          <img
            src={getCapture(project.cover).src}
            alt=""
            className="absolute right-[-60px] top-[70px] h-[490px] w-[784px] rounded-[14px] border border-line-strong object-cover object-top"
          />
          <div className="absolute inset-y-0 left-0 w-[640px] bg-gradient-to-r from-ink via-ink/95 to-transparent" />
          <div className="absolute left-[64px] top-[60px] w-[560px]">
            <Lockup className="w-[220px] text-paper" />
          </div>
          <div className="absolute bottom-[64px] left-[64px] w-[560px]">
            <p className="label text-lime">{meta('caseStudy')}</p>
            {/* Kept within 400px so it stays clear of the screenshot (left edge at x = 476): longer names wrap and drop a size. */}
            <p
              className={`display mt-5 max-w-[400px] text-balance leading-[0.9] ${
                project.name.length > 12 ? 'text-[64px]' : project.name.length > 8 ? 'text-[72px]' : 'text-[84px]'
              }`}
            >
              {project.name}
            </p>
            <p className="mt-6 text-[24px] text-mute">{project.category[locale]}</p>
          </div>
        </>
      ) : (
        <>
          <img src={POSTERS.threeQuarter} alt="" className="absolute right-[-40px] top-1/2 h-[760px] w-[760px] -translate-y-1/2" />
          <div className="absolute left-[64px] top-[60px]">
            <Lockup className="w-[240px] text-paper" />
          </div>
          <div className="absolute bottom-[60px] left-[64px] w-[760px]">
            <p className="display text-[104px] leading-[0.86]">
              <span className="block">{hero('line1')}</span>
              <span className="serif-accent block pl-[0.9em]">{hero('line2')}</span>
              <span className="block">{hero('line3')}</span>
            </p>
            <p className="label mt-8 text-mute">{hero('eyebrow')}</p>
          </div>
        </>
      )}
    </div>
  );
}
