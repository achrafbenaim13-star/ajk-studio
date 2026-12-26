import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/** Two-digit index: 1 -> "01". */
export function pad(n: number) {
  return String(n).padStart(2, '0');
}

/** Host of a URL without "www.": "https://www.example.com" -> "example.com". */
export function displayHost(url: string) {
  return new URL(url).host.replace(/^www\./, '');
}
