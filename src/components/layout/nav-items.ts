import type { AppPathname } from '@/i18n/routing';

export const NAV_ITEMS = [
  { href: '/work', key: 'work' },
  { href: '/services', key: 'services' },
  { href: '/about', key: 'about' },
  { href: '/contact', key: 'contact' },
] as const satisfies ReadonlyArray<{ href: AppPathname; key: string }>;

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
