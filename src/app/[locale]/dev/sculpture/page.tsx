import { notFound } from 'next/navigation';
import { SculpturePreview } from './SculpturePreview';

/** Development only: renders one view of the sculpture on a transparent page (posters, QA). */
export default async function SculpturePreviewPage({ searchParams }: PageProps<'/[locale]/dev/sculpture'>) {
  if (process.env.NODE_ENV !== 'development') notFound();
  const { view, rot } = await searchParams;
  const name = typeof view === 'string' && ['threeQuarter', 'front', 'side', 'top'].includes(view) ? view : 'threeQuarter';
  // ?rot=x,y,z (radians) previews any pose of the scroll choreography.
  const rotation = typeof rot === 'string' ? rot.split(',').map(Number) : null;
  return (
    <SculpturePreview
      view={name as 'threeQuarter' | 'front' | 'side' | 'top'}
      rotation={rotation?.length === 3 && rotation.every(Number.isFinite) ? (rotation as [number, number, number]) : undefined}
    />
  );
}
