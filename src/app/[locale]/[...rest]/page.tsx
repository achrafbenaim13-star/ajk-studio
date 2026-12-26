import { notFound } from 'next/navigation';

// Any unknown path under /en or /es renders the localized not-found page (404 status).
export default function CatchAll() {
  notFound();
}
