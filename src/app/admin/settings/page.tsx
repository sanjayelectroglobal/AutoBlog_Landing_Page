'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Globe, Save, Shield } from 'lucide-react';

interface SettingsData {
  site: {
    baseUrl: string;
    organization: {
      name: string;
      legalName: string;
      description: string;
      slogan: string;
      email: string;
      telephone: string;
      foundingDate: string;
      taxID: string;
      founder: { name: string; jobTitle: string };
      address: {
        streetAddress: string;
        addressLocality: string;
        addressRegion: string;
        postalCode: string;
        addressCountry: string;
      };
    };
  };
  integrations: {
    googleSheetConnected: boolean;
    mailxConfigured: boolean;
    mailxHost: string;
    emailFrom: string;
    calendarBookingUrl: string;
  };
}

export default function AdminSettingsPage() {
  const [data, setData] = useState<SettingsData | null>(null);
  const [baseUrl, setBaseUrl] = useState('');
  const [orgName, setOrgName] = useState('');
  const [legalName, setLegalName] = useState('');
  const [slogan, setSlogan] = useState('');
  const [description, setDescription] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [taxID, setTaxID] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/settings', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: SettingsData) => {
        setData(d);
        setBaseUrl(d.site.baseUrl);
        setOrgName(d.site.organization.name);
        setLegalName(d.site.organization.legalName);
        setSlogan(d.site.organization.slogan || '');
        setDescription(d.site.organization.description || '');
        setEmail(d.site.organization.email);
        setTelephone(d.site.organization.telephone);
        setTaxID(d.site.organization.taxID);
      })
      .catch(() => null);
  }, []);

  async function saveOrg(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          baseUrl,
          organization: {
            name: orgName,
            legalName,
            slogan,
            description,
            email,
            telephone,
            taxID,
          },
        }),
      });
      const json = await res.json();
      setNotice(json.message || 'Saved');
      setTimeout(() => setNotice(null), 4000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="m-page-header">
        <div>
          <h1 className="m-page-title">Settings</h1>
          <p className="m-page-desc">
            Edit Organization structured data dynamically and inspect runtime integration status.
          </p>
        </div>
      </div>

      {notice && (
        <div className="m-card" style={{ borderColor: 'rgba(16,185,129,0.4)', color: '#6ee7b7', marginBottom: '20px', padding: '14px 18px' }}>
          {notice}
        </div>
      )}

      {!data ? (
        <div className="m-card" style={{ color: '#64748b' }}>Loading settings…</div>
      ) : (
        <div className="m-grid-2">
          <form onSubmit={saveOrg} className="m-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 className="m-card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <Globe size={16} color="#38bdf8" />
              <span>Organization Schema Profile (Dynamic)</span>
            </h2>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>Site Base URL</label>
              <input className="m-input" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} />
            </div>

            <div className="m-grid-2" style={{ gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>Brand Name</label>
                <input className="m-input" value={orgName} onChange={(e) => setOrgName(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>Legal Name</label>
                <input className="m-input" value={legalName} onChange={(e) => setLegalName(e.target.value)} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>Slogan</label>
              <input className="m-input" value={slogan} onChange={(e) => setSlogan(e.target.value)} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>Organization Description</label>
              <textarea rows={2} className="m-textarea" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>

            <div className="m-grid-2" style={{ gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>Schema Email</label>
                <input className="m-input" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>Telephone</label>
                <input className="m-input" value={telephone} onChange={(e) => setTelephone(e.target.value)} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>Tax ID (GSTIN)</label>
              <input className="m-input" value={taxID} onChange={(e) => setTaxID(e.target.value)} />
            </div>

            <div style={{ marginTop: '6px' }}>
              <button type="submit" disabled={saving} className="m-btn-primary">
                <Save size={14} />
                <span>{saving ? 'Saving…' : 'Save Organization Schema'}</span>
              </button>
            </div>
          </form>

          <section className="m-card">
            <h2 className="m-card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Shield size={16} color="#34d399" />
              <span>Integrations &amp; Endpoints</span>
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px', color: '#cbd5e1' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Google Sheets Webhook</span>
                <span className={`m-badge ${data.integrations.googleSheetConnected ? 'm-badge-emerald' : 'm-badge-amber'}`}>
                  <CheckCircle2 size={12} />
                  <span>{data.integrations.googleSheetConnected ? 'Configured' : 'Missing'}</span>
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>MailX REST API ({data.integrations.mailxHost})</span>
                <span className={`m-badge ${data.integrations.mailxConfigured ? 'm-badge-emerald' : 'm-badge-amber'}`}>
                  <CheckCircle2 size={12} />
                  <span>{data.integrations.mailxConfigured ? 'Configured' : 'Missing'}</span>
                </span>
              </div>
              <div><strong style={{ color: '#94a3b8' }}>Sender:</strong> {data.integrations.emailFrom}</div>
              <div>
                <strong style={{ color: '#94a3b8' }}>Calendar Booking URL:</strong>{' '}
                <a href={data.integrations.calendarBookingUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#38bdf8' }}>
                  {data.integrations.calendarBookingUrl}
                </a>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
