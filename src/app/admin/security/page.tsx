'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Lock, ShieldCheck } from 'lucide-react';

export default function AdminSecurityPage() {
  const [email, setEmail] = useState('admin@autoblog.in');

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d?.email) setEmail(d.email);
      })
      .catch(() => null);
  }, []);

  return (
    <div>
      <div className="m-page-header">
        <div>
          <h1 className="m-page-title">Security</h1>
          <p className="m-page-desc">
            Session protection, brute-force rate limiting, and crawler access controls for AutoBlog Admin.
          </p>
        </div>
      </div>

      <div className="m-grid-2">
        <section className="m-card">
          <h2 className="m-card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <ShieldCheck size={16} color="#34d399" />
            <span>Active Session &amp; Auth Controls</span>
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Signed-in Admin</span>
              <strong style={{ color: '#fff' }}>{email}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Cookie Token Signing</span>
              <span className="m-badge m-badge-emerald">
                <CheckCircle2 size={12} /> HMAC-SHA256 httpOnly
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Login Brute-Force Guard</span>
              <span className="m-badge m-badge-emerald">5 attempts / 10 min</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Robots.txt Admin Block</span>
              <span className="m-badge m-badge-sky">Disallowed (/admin, /api/)</span>
            </div>
          </div>
        </section>

        <section className="m-card">
          <h2 className="m-card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Lock size={16} color="#60a5fa" />
            <span>Credential Management</span>
          </h2>
          <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: 1.7 }}>
            Admin credentials are stored strictly in encrypted environment variables (<code>ADMIN_EMAIL</code>,{' '}
            <code>ADMIN_PASSWORD</code>, and <code>ADMIN_SESSION_SECRET</code>) inside <code>.env.local</code> locally
            and Vercel Project Settings in production.
          </p>
          <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '12px', lineHeight: 1.6 }}>
            To rotate your admin password or session secret, update those variables in Vercel and redeploy. Active
            sessions are automatically invalidated when <code>ADMIN_SESSION_SECRET</code> changes.
          </p>
        </section>
      </div>
    </div>
  );
}
