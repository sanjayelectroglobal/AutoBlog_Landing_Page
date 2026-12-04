'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import {
  findPageDefinition,
  generatePageSchemaGraph,
  SchemaSiteContext,
  SeoOverrideRecord,
} from '../../lib/schema/pages';

interface RouteSchemaProps {
  overrides?: Record<string, SeoOverrideRecord>;
  siteContext?: SchemaSiteContext;
}

/**
 * Emits route-specific JSON-LD @graph structured data for every public AutoBlog route
 * using dynamic admin overrides and site settings passed from the server layout.
 * Automatically skips /admin and /admin-login routes.
 */
export default function RouteSchema({ overrides = {}, siteContext }: RouteSchemaProps) {
  const pathname = usePathname() || '/';

  if (pathname.startsWith('/admin')) {
    return null;
  }

  const def = findPageDefinition(pathname);
  const graph = generatePageSchemaGraph(pathname, overrides[def.key], siteContext);
  const jsonLd = JSON.stringify(graph).replace(/</g, '\\u003c');

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd }}
    />
  );
}
