import { NextRequest, NextResponse } from 'next/server';
import { getAdminSessionFromRequest } from '../../../../lib/admin-auth';
import {
  readSeoOverrides,
  readSiteSettings,
  saveSeoOverride,
} from '../../../../lib/admin-store';
import {
  auditAllPageSchemas,
  AUTOBLOG_PAGES,
  generatePageSchemaGraph,
} from '../../../../lib/schema/pages';

export async function GET(req: NextRequest) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const overrides = readSeoOverrides();
  const siteSettings = readSiteSettings();
  const audit = auditAllPageSchemas(overrides);

  const pages = audit.pages.map((p) => {
    const def = AUTOBLOG_PAGES.find((d) => d.key === p.key)!;
    const ov = overrides[p.key];
    const graph = generatePageSchemaGraph(p.path, ov, siteSettings);
    return {
      ...p,
      keywords: ov?.keywords?.length ? ov.keywords : def.keywords,
      breadcrumbName: ov?.breadcrumbName || def.breadcrumbName,
      ogImage: ov?.ogImage || def.ogImage,
      ogImageAlt: ov?.ogImageAlt || def.ogImageAlt,
      faqs: ov?.faqs?.length ? ov.faqs : def.faqs,
      schemaGraph: graph,
    };
  });

  return NextResponse.json({
    summary: {
      averageScore: audit.averageScore,
      totalErrors: audit.totalErrors,
      totalWarnings: audit.totalWarnings,
      totalPages: pages.length,
    },
    pages,
  });
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const pageKey = String(body?.pageKey || '').trim();
    if (!pageKey || !AUTOBLOG_PAGES.some((p) => p.key === pageKey)) {
      return NextResponse.json({ error: 'Invalid pageKey' }, { status: 400 });
    }

    const keywordsRaw = body?.keywords;
    const keywords = Array.isArray(keywordsRaw)
      ? keywordsRaw.map((k) => String(k).trim()).filter(Boolean)
      : typeof keywordsRaw === 'string'
        ? keywordsRaw
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean)
        : undefined;

    const faqs = Array.isArray(body?.faqs)
      ? body.faqs
          .map((f: any) => ({
            question: String(f?.question || '').trim(),
            answer: String(f?.answer || '').trim(),
          }))
          .filter((f: { question: string; answer: string }) => f.question && f.answer)
      : undefined;

    const result = saveSeoOverride(
      pageKey,
      {
        metaTitle: typeof body?.metaTitle === 'string' ? body.metaTitle.trim() : undefined,
        metaDescription:
          typeof body?.metaDescription === 'string' ? body.metaDescription.trim() : undefined,
        primaryKeyword:
          typeof body?.primaryKeyword === 'string' ? body.primaryKeyword.trim() : undefined,
        breadcrumbName:
          typeof body?.breadcrumbName === 'string' ? body.breadcrumbName.trim() : undefined,
        ogImage: typeof body?.ogImage === 'string' ? body.ogImage.trim() : undefined,
        ogImageAlt: typeof body?.ogImageAlt === 'string' ? body.ogImageAlt.trim() : undefined,
        dateModified: new Date().toISOString().slice(0, 10),
        keywords,
        faqs,
      },
      session.email
    );

    return NextResponse.json({
      ok: true,
      persistedToDisk: result.persistedToDisk,
      message: result.persistedToDisk
        ? 'SEO metadata & schema overrides saved.'
        : 'Updated in active memory (serverless filesystem is read-only).',
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to save SEO override' },
      { status: 500 }
    );
  }
}
