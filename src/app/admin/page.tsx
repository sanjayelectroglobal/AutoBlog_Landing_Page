'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface DashboardStats {
  leads: {
    today: number;
    week: number;
    month: number;
    total: number;
    unread: number;
    bySource: Record<string, number>;
    trend: Array<{ date: string; count: number }>;
  };
  seo: {
    totalPages: number;
    averageScore: number;
    errors: number;
    warnings: number;
    schemaTypesCount: number;
  };
  integrations: {
    googleSheet: boolean;
    mailxApi: boolean;
    calendarBooking: boolean;
  };
}

const SOURCE_LABEL: Record<string, string> = {
  contact: 'Contact page',
  pricing: 'Pricing cards',
  hero: 'Hero trial modal',
  other: 'Other',
};

function TrendChart({ data }: { data: Array<{ date: string; count: number }> }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div>
      <div
        style={{ display: 'flex', height: '144px', alignItems: 'flex-end', gap: '3px' }}
        role="img"
        aria-label="Leads per day, last 30 days"
      >
        {data.map((d) => (
          <div key={d.date} style={{ flex: 1, height: '100%', display: 'flex', alignItems: 'flex-end' }} title={`${d.date.slice(5)}: ${d.count}`}>
            <div
              style={{
                width: '100%',
                borderRadius: '4px 4px 0 0',
                backgroundColor: d.count > 0 ? 'rgba(43, 68, 231, 0.85)' : 'rgba(43, 68, 231, 0.22)',
                height: `${Math.max(4, (d.count / max) * 100)}%`,
                transition: 'background-color 0.15s ease',
              }}
            />
          </div>
        ))}
      </div>
      <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', color: '#64748b' }}>
        <span>{data[0]?.date.slice(5)}</span>
        <span>Today</span>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/stats', { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) throw new Error('Could not load dashboard stats');
        setStats(await r.json());
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  const leads = stats?.leads;
  const seo = stats?.seo;

  return (
    <div>
      <div className="m-page-header">
        <div>
          <h1 className="m-page-title">Dashboard</h1>
          <p className="m-page-desc">
            Leads, schemas and SEO health for auto-blog.electroglobal.in at a glance.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link href="/admin/pages" className="m-btn-primary">
            Manage Pages &amp; SEO
          </Link>
          <Link href="/admin/seo/report" className="m-btn-ghost">
            Run SEO report
          </Link>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            marginBottom: '24px',
            borderRadius: '12px',
            border: '1px solid rgba(239,68,68,0.3)',
            backgroundColor: 'rgba(239,68,68,0.1)',
            padding: '12px 16px',
            fontSize: '13px',
            color: '#fca5a5',
          }}
        >
          {error}
        </div>
      )}

      <div className="m-grid-4">
        <Link href="/admin/leads" className="m-stat-tile">
          <p className="m-stat-label">Leads today</p>
          <p className="m-stat-val" style={{ color: '#60a5fa' }}>
            {leads ? leads.today : '—'}
          </p>
          <p className="m-stat-hint">New enquiries since midnight</p>
        </Link>

        <Link href="/admin/leads" className="m-stat-tile">
          <p className="m-stat-label">Leads · 7 days</p>
          <p className="m-stat-val" style={{ color: '#34d399' }}>
            {leads ? leads.week : '—'}
          </p>
          <p className="m-stat-hint">{leads ? `${leads.month} in the last 30 days` : 'Loading...'}</p>
        </Link>

        <Link href="/admin/leads?status=new" className="m-stat-tile">
          <p className="m-stat-label">Unread leads</p>
          <p className="m-stat-val" style={{ color: '#fbbf24' }}>
            {leads ? leads.unread : '—'}
          </p>
          <p className="m-stat-hint">{leads ? `${leads.total} leads in total` : 'Loading...'}</p>
        </Link>

        <Link href="/admin/seo/report" className="m-stat-tile">
          <p className="m-stat-label">SEO health</p>
          <p className="m-stat-val" style={{ color: '#a855f7' }}>
            {seo ? `${seo.averageScore}%` : '—'}
          </p>
          <p className="m-stat-hint">
            {seo ? `${seo.errors} errors · ${seo.warnings} warnings` : 'Loading...'}
          </p>
        </Link>
      </div>

      <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <section className="m-card">
          <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="m-card-title">Leads — last 30 days</h2>
          </div>
          {leads?.trend ? (
            <TrendChart data={leads.trend} />
          ) : (
            <div style={{ height: '144px', borderRadius: '12px', backgroundColor: '#1c2638' }} />
          )}
        </section>

        <section className="m-card">
          <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="m-card-title">Leads by source (30 days)</h2>
          </div>
          {leads && Object.keys(leads.bySource || {}).length === 0 ? (
            <p style={{ fontSize: '12.5px', color: '#64748b' }}>No leads recorded in the last 30 days.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {Object.entries(leads?.bySource || {})
                .sort((a, b) => b[1] - a[1])
                .map(([source, count]) => (
                  <li key={source}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                      <span style={{ color: '#cbd5e1' }}>{SOURCE_LABEL[source] || source}</span>
                      <span style={{ fontWeight: 700, color: '#fff' }}>{count}</span>
                    </div>
                    <div style={{ marginTop: '4px', height: '6px', borderRadius: '9999px', backgroundColor: '#243044' }}>
                      <div
                        style={{
                          height: '6px',
                          borderRadius: '9999px',
                          backgroundColor: '#2b44e7',
                          width: `${(count / Math.max(1, leads?.month || 1)) * 100}%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </section>
      </div>

      <div className="m-grid-4" style={{ marginTop: '24px' }}>
        <Link href="/admin/pages" className="m-stat-tile">
          <p className="m-stat-label">Indexed pages</p>
          <p className="m-stat-val" style={{ color: '#38bdf8' }}>
            {seo ? seo.totalPages : '—'}
          </p>
          <p className="m-stat-hint">Active in sitemap.xml</p>
        </Link>

        <Link href="/admin/pages" className="m-stat-tile">
          <p className="m-stat-label">Schema types</p>
          <p className="m-stat-val" style={{ color: '#34d399' }}>
            {seo ? seo.schemaTypesCount : '—'}
          </p>
          <p className="m-stat-hint">JSON-LD @graph entities</p>
        </Link>

        <Link href="/admin/products" className="m-stat-tile">
          <p className="m-stat-label">Pricing tiers</p>
          <p className="m-stat-val" style={{ color: '#a855f7' }}>3</p>
          <p className="m-stat-hint">Starter · Growth · Scale</p>
        </Link>

        <Link href="/admin/settings" className="m-stat-tile">
          <p className="m-stat-label">Automations</p>
          <p className="m-stat-val" style={{ color: '#fbbf24' }}>
            {stats
              ? [stats.integrations.googleSheet, stats.integrations.mailxApi, stats.integrations.calendarBooking].filter(Boolean).length
              : '—'}
            /3
          </p>
          <p className="m-stat-hint">Sheets · MailX · Calendar</p>
        </Link>
      </div>
    </div>
  );
}
