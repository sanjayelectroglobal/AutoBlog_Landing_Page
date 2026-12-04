'use client';

import React from 'react';
import { ExternalLink, Map } from 'lucide-react';
import { AUTOBLOG_PAGES } from '../../../lib/schema/pages';
import { DEFAULT_BASE_URL } from '../../../lib/schema/config';

export default function AdminSitemapPage() {
  return (
    <div>
      <div className="m-page-header">
        <div>
          <h1 className="m-page-title">Sitemap</h1>
          <p className="m-page-desc">
            Public URLs indexed in /sitemap.xml and crawler rules served at /robots.txt (AEO/GEO enabled).
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="m-btn-primary">
            <Map size={14} />
            <span>Open sitemap.xml</span>
            <ExternalLink size={13} />
          </a>
          <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="m-btn-ghost">
            <span>Open robots.txt</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </div>

      <div className="m-card" style={{ padding: 0, overflowX: 'auto', marginBottom: '24px' }}>
        <table className="m-table">
          <thead>
            <tr>
              <th>URL</th>
              <th>Page</th>
              <th>Frequency</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>
            {AUTOBLOG_PAGES.map((p) => {
              const fullUrl = p.path === '/' ? `${DEFAULT_BASE_URL}/` : `${DEFAULT_BASE_URL}${p.path}`;
              const freq = p.path === '/' || p.path === '/pricing' ? 'weekly' : 'monthly';
              const priority = p.path === '/' ? '1.0' : p.path === '/pricing' || p.path === '/contact-us' ? '0.9' : '0.8';
              return (
                <tr key={p.key}>
                  <td>
                    <a href={p.path} target="_blank" rel="noopener noreferrer" style={{ color: '#38bdf8', textDecoration: 'none' }}>
                      {fullUrl}
                    </a>
                  </td>
                  <td style={{ fontWeight: 600, color: '#fff' }}>{p.label}</td>
                  <td>
                    <span className="m-badge m-badge-brand">{freq}</span>
                  </td>
                  <td>{priority}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section className="m-card">
        <h2 className="m-card-title" style={{ marginBottom: '10px' }}>Robots.txt Policy Summary</h2>
        <ul style={{ fontSize: '13px', color: '#94a3b8', paddingLeft: '18px', lineHeight: 1.8 }}>
          <li>Search engines (Googlebot, Bingbot) and AI Answer Engines (GPTBot, ClaudeBot, PerplexityBot, Google-Extended) are <strong>Allowed</strong> on all public pages.</li>
          <li>Private routes (<code>/api/</code>, <code>/admin</code>, <code>/admin-login</code>) are strictly <strong>Disallowed</strong>.</li>
          <li>Aggressive non-search scrapers (MJ12bot, DotBot, Bytespider, etc.) are blocked.</li>
        </ul>
      </section>
    </div>
  );
}
