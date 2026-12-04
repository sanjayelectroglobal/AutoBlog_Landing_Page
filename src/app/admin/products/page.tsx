'use client';

import React from 'react';
import Link from 'next/link';
import { Check, ExternalLink } from 'lucide-react';

const PLANS = [
  {
    name: 'Starter',
    price: '$19 / month',
    quota: '5 blogs / month',
    badge: 'Entry',
    features: ['AI Keyword Discovery', '1 CMS Connection', 'Automated Meta & Schema'],
  },
  {
    name: 'Growth',
    price: '$99 / month',
    quota: '30 blogs / month',
    badge: 'Recommended',
    features: ['Topical Authority Clusters', 'WordPress / Shopify / Webflow Sync', 'Priority Indexing & Internal Linking'],
  },
  {
    name: 'Scale',
    price: '$149 / month',
    quota: '60 blogs / month',
    badge: 'Enterprise',
    features: ['Multi-Storefront Connectors', 'Custom API & Headless Webhooks', 'Dedicated Strategy Support'],
  },
];

const LANDING_SECTIONS = [
  { title: 'Hero & Video Showcase', route: '/', status: 'Active' },
  { title: 'Why AutoBlog? (8 Capabilities)', route: '/keyword-intelligence', status: 'Active' },
  { title: '1-Click CMS Integrations', route: '/integration', status: 'Active' },
  { title: 'Real-Time Product Showcase', route: '/real-time-showcase', status: 'Active' },
  { title: 'Pricing Cards ($19 / $99 / $149)', route: '/pricing', status: 'Active' },
  { title: 'Impact Stats (+380% Growth)', route: '/impact-stats', status: 'Active' },
  { title: 'Customer Reviews & Case Studies', route: '/reviews', status: 'Active' },
  { title: 'Closing CTA & Contact Pipeline', route: '/contact-us', status: 'Active' },
];

export default function AdminProductsPage() {
  return (
    <div>
      <div className="m-page-header">
        <div>
          <h1 className="m-page-title">Pricing &amp; Sections</h1>
          <p className="m-page-desc">
            Active AutoBlog subscription tiers (synced with SoftwareApplication Offer schema) and landing page modules.
          </p>
        </div>
        <Link href="/pricing" target="_blank" className="m-btn-primary">
          <span>View Live Pricing</span>
          <ExternalLink size={13} />
        </Link>
      </div>

      <div className="m-grid-3" style={{ marginBottom: '28px' }}>
        {PLANS.map((plan) => (
          <div key={plan.name} className="m-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#fff' }}>{plan.name}</h2>
              <span className={`m-badge ${plan.badge === 'Recommended' ? 'm-badge-brand' : 'm-badge-sky'}`}>
                {plan.badge}
              </span>
            </div>
            <div style={{ fontSize: '26px', fontWeight: 800, color: '#fff' }}>{plan.price}</div>
            <div style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 600 }}>{plan.quota}</div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '6px 0 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {plan.features.map((f) => (
                <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: '#cbd5e1' }}>
                  <Check size={14} color="#34d399" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <section className="m-card" style={{ padding: 0, overflowX: 'auto' }}>
        <div style={{ padding: '18px 24px', borderBottom: '1px solid #243044' }}>
          <h2 className="m-card-title">Landing Page Sections</h2>
        </div>
        <table className="m-table">
          <thead>
            <tr>
              <th>Section</th>
              <th>Dedicated Route</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {LANDING_SECTIONS.map((sec) => (
              <tr key={sec.title}>
                <td style={{ fontWeight: 600, color: '#fff' }}>{sec.title}</td>
                <td>
                  <a href={sec.route} target="_blank" rel="noopener noreferrer" style={{ color: '#38bdf8', textDecoration: 'none' }}>
                    {sec.route}
                  </a>
                </td>
                <td>
                  <span className="m-badge m-badge-emerald">{sec.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
