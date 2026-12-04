'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Download, ExternalLink, Mail, Search, X } from 'lucide-react';

type Lead = {
  id: string;
  name: string;
  email: string;
  mobile: string;
  website: string;
  message: string;
  source: string;
  status: string;
  notes: string;
  timestamp: string;
  created_at: string;
  sheetSaved: boolean;
  emailSent: boolean;
  dispatchMethod: string;
};

const STATUSES = ['new', 'contacted', 'qualified', 'closed', 'spam'];
const STATUS_CLASS: Record<string, string> = {
  new: 'm-badge-brand',
  contacted: 'm-badge-sky',
  qualified: 'm-badge-emerald',
  closed: 'm-badge-slate',
  spam: 'm-badge-red',
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [sheetUrl, setSheetUrl] = useState('');
  const [selected, setSelected] = useState<Lead | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get('status');
    if (initial) setStatus(initial);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setQuery(q), 300);
    return () => clearTimeout(t);
  }, [q]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (status) params.set('status', status);
    try {
      const res = await fetch(`/api/admin/leads?${params}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load leads');
      setLeads(data.leads || []);
      setTotal(data.meta?.total || 0);
      setSheetUrl(data.sheetUrl || '');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load leads');
    } finally {
      setLoading(false);
    }
  }, [query, status]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateLead(lead: Lead, patch: Partial<Pick<Lead, 'status' | 'notes'>>) {
    const res = await fetch(`/api/admin/leads/${lead.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const { lead: updated } = await res.json();
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? updated : l)));
      if (selected?.id === lead.id) setSelected(updated);
    }
  }

  function exportCsv() {
    const header = ['Timestamp', 'Name', 'Email', 'Mobile', 'Website', 'Status', 'Message', 'Notes'];
    const rows = leads.map((l) => [
      l.timestamp,
      l.name,
      l.email,
      l.mobile,
      l.website,
      l.status,
      l.message.replace(/"/g, '""'),
      (l.notes || '').replace(/"/g, '""'),
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `autoblog-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="m-page-header">
        <div>
          <h1 className="m-page-title">Leads</h1>
          <p className="m-page-desc">
            {total} total · Every inquiry captured from AutoBlog, synced to Google Sheets and MailX.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {sheetUrl && (
            <a href={sheetUrl} target="_blank" rel="noopener noreferrer" className="m-btn-ghost">
              Open Google Sheet <ExternalLink size={14} />
            </a>
          )}
          <button type="button" onClick={exportCsv} disabled={leads.length === 0} className="m-btn-primary">
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="m-card" style={{ borderColor: 'rgba(239,68,68,0.4)', color: '#fca5a5', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
          <Search size={14} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, phone or message…"
            className="m-input"
            style={{ paddingLeft: '38px' }}
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="m-select" style={{ width: 'auto', minWidth: '160px' }}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="m-card" style={{ padding: 0, overflowX: 'auto' }}>
        <table className="m-table">
          <thead>
            <tr>
              <th>Lead</th>
              <th>Website / Message</th>
              <th>Status</th>
              <th>Delivery</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                  Loading leads…
                </td>
              </tr>
            ) : leads.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                  No leads match the current filter. New form submissions will appear here automatically.
                </td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr
                  key={lead.id}
                  onClick={() => {
                    setSelected(lead);
                    setNotesDraft(lead.notes || '');
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <td>
                    <div style={{ fontWeight: 700, color: '#fff' }}>{lead.name}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>{lead.email}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748b' }}>{lead.mobile}</div>
                  </td>
                  <td style={{ maxWidth: '340px' }}>
                    {lead.website && (
                      <div style={{ fontSize: '12px', color: '#38bdf8', marginBottom: '2px' }}>{lead.website}</div>
                    )}
                    <div style={{ fontSize: '12.5px', color: '#cbd5e1' }}>{lead.message || '—'}</div>
                  </td>
                  <td>
                    <span className={`m-badge ${STATUS_CLASS[lead.status] || 'm-badge-slate'}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <span className={`m-badge ${lead.sheetSaved ? 'm-badge-emerald' : 'm-badge-amber'}`}>
                        Sheet
                      </span>
                      <span className={`m-badge ${lead.emailSent ? 'm-badge-sky' : 'm-badge-amber'}`}>
                        MailX
                      </span>
                    </div>
                  </td>
                  <td style={{ fontSize: '12px', color: '#94a3b8', whiteSpace: 'nowrap' }}>{lead.timestamp}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(2, 6, 23, 0.78)',
            display: 'flex',
            justifyContent: 'flex-end',
            zIndex: 70,
          }}
          onClick={() => setSelected(null)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '460px',
              height: '100%',
              backgroundColor: '#070a10',
              borderLeft: '1px solid #243044',
              padding: '28px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#fff' }}>{selected.name}</h2>
                <p style={{ fontSize: '12.5px', color: '#94a3b8' }}>{selected.email} · {selected.mobile}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="m-btn-ghost" style={{ padding: '6px' }}>
                <X size={16} />
              </button>
            </div>

            <div className="m-card" style={{ padding: '14px' }}>
              <p style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Message</p>
              <p style={{ fontSize: '13px', color: '#e2e8f0', marginTop: '6px', lineHeight: 1.6 }}>
                {selected.message || 'No message provided.'}
              </p>
              {selected.website && (
                <p style={{ fontSize: '12px', color: '#38bdf8', marginTop: '8px' }}>Website: {selected.website}</p>
              )}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Lead Status</label>
              <select
                value={selected.status}
                onChange={(e) => updateLead(selected, { status: e.target.value as Lead['status'] })}
                className="m-select"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Internal Notes</label>
              <textarea
                rows={4}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Add follow-up notes..."
                className="m-textarea"
              />
              <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => updateLead(selected, { notes: notesDraft })}
                  className="m-btn-primary"
                >
                  Save Notes
                </button>
                <a href={`mailto:${selected.email}`} className="m-btn-ghost">
                  <Mail size={14} /> Reply via Email
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
