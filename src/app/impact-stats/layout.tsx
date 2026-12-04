import type { Metadata } from 'next';
import { getDynamicPageMetadata } from '../../lib/schema/server';

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata('impact-stats');
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
