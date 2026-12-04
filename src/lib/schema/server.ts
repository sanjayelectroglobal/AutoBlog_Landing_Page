import type { Metadata } from 'next';
import { readSeoOverrides, readSiteSettings } from '../admin-store';
import { buildPageMetadata } from './pages';

export function getDynamicPageMetadata(pageKey: string): Metadata {
  const overrides = readSeoOverrides();
  const siteSettings = readSiteSettings();
  return buildPageMetadata(pageKey, overrides[pageKey], siteSettings);
}
