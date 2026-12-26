import type { Metadata } from 'next';
import { Inter_Tight } from 'next/font/google';
import Link from 'next/link';
import { Wordmark } from '@/components/ui/Logo';
import './globals.css';

const sans = Inter_Tight({ subsets: ['latin'], variable: '--font-inter-tight', display: 'swap' });

export const metadata: Metadata = {
  title: '404 — AJK Studio',
  description: 'This page does not exist. / Esta página no existe.',
};

/** URLs outside both languages (no /en or /es prefix that the proxy could fix). */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        <main className="container-x flex min-h-[100svh] flex-col justify-center gap-10 py-20">
          <Wordmark className="w-40 text-paper" />
          <div>
            <p className="label mb-6 text-mute">404</p>
            <h1 className="display text-display-md">This page doesn&apos;t exist.</h1>
            <p lang="es" className="display mt-2 text-display-md text-mute">
              Esta página no existe.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm font-medium">
            <Link href="/en" className="inline-flex h-12 items-center rounded-full bg-paper px-6 text-ink transition-colors hover:bg-lime">
              Back to home
            </Link>
            <Link href="/es" lang="es" className="inline-flex h-12 items-center rounded-full border border-line-strong px-6 transition-colors hover:border-paper">
              Volver al inicio
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
