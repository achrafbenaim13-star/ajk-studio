import { SculptureStage } from '@/components/3d/SculptureStage';
import { Hero } from '@/components/sections/home/Hero';
import { Manifesto } from '@/components/sections/home/Manifesto';

/**
 * Hero and manifesto share one sticky 3D stage: while both scroll by, the sculpture
 * turns, crosses the screen and settles beside the manifesto, then leaves with it.
 */
export function HeroStage() {
  return (
    <div data-stage="hero" className="relative">
      <SculptureStage track="hero" scope='[data-stage="hero"]' eager className="sticky top-0 h-[100svh] -mb-[100svh]" />
      <Hero />
      <Manifesto />
    </div>
  );
}
