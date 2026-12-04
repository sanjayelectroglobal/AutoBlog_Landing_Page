'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Plus,
  RefreshCw,
  Search,
  Table as TableIcon,
  X,
} from 'lucide-react';

interface SheetRow {
  id: string;
  rowNumber: number;
  values: string[];
  record: Record<string, string>;
}

export default function AdminClientsPage() {
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<SheetRow[]>([]);
  const [totalInSheet, setTotalInSheet] = useState(0);
  const [sheetUrl, setSheetUrl] = useState('');
  const [sheetTitle, setSheetTitle] = useState('AutoBlog Leads');
  const [sourceMode, setSourceMode] = useState<'google_sheet' | 'local_log'>('google_sheet');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [selectedRow, setSelectedRow] = useState<SheetRow | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({ name: '', email: '', mobile: '', website: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadSheetData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      params.set('sort', sortOrder);

      try {
        const res = await fetch(`/api/admin/clients?${params}`, { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load clients');

        setHeaders(data.headers || []);
        setRows(data.rows || []);
        setTotalInSheet(data.totalInSheet || 0);
        setSheetUrl(data.sheetUrl || '');
        if (data.title) setSheetTitle(data.title);
        if (data.sourceMode) setSourceMode(data.sourceMode);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load clients');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [searchQuery, sortOrder]
  );

  useEffect(() => {
    loadSheetData();
  }, [loadSheetData]);

  function handleCopy(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  }

  function exportCsv() {
    const csv = [headers, ...rows.map((r) => r.values)]
      .map((r) => r.map((c) => `"${String(c || '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `autoblog-clients-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleAddEntry(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addForm),
      });
      if (res.ok) {
        setIsAddOpen(false);
        setAddForm({ name: '', email: '', mobile: '', website: '', message: '' });
        await loadSheetData(true);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="m-page-header">
        <div>
          <h1 className="m-page-title">Clients &amp; Sheet Leads</h1>
          <p className="m-page-desc">
            {totalInSheet} records · Live synced from {sheetTitle} ({sourceMode === 'google_sheet' ? 'Google Sheet' : 'Runtime Log'}).
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {sheetUrl && (
            <a href={sheetUrl} target="_blank" rel="noopener noreferrer" className="m-btn-ghost">
              <TableIcon size={14} />
              <span>Open Google Sheet</span>
              <ExternalLink size={12} />
            </a>
          )}
          <button type="button" onClick={exportCsv} disabled={rows.length === 0} className="m-btn-ghost">
            <Download size={14} />
            <span>Export CSV</span>
          </button>
          <button type="button" onClick={() => loadSheetData(true)} disabled={refreshing} className="m-btn-ghost">
            <RefreshCw size={14} />
            <span>{refreshing ? 'Refreshing…' : 'Refresh'}</span>
          </button>
          <button type="button" onClick={() => setIsAddOpen(true)} className="m-btn-primary">
            <Plus size={14} />
            <span>Add Entry</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="m-card" style={{ borderColor: 'rgba(239,68,68,0.4)', color: '#fca5a5', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {sourceMode === 'local_log' && !loading && (
        <div
          className="m-card"
          style={{
            borderColor: 'rgba(245,158,11,0.35)',
            backgroundColor: 'rgba(245,158,11,0.06)',
            marginBottom: '20px',
            padding: '14px 18px',
            fontSize: '13px',
            color: '#fcd34d',
          }}
        >
          <strong>Live Google Sheet Read Not Enabled Yet:</strong> Your Google Sheet is currently private and the Apps Script webhook only has <code>doPost()</code>. To display all existing &amp; new Google Sheet rows here automatically, either add <code>doGet()</code> to your Google Apps Script and redeploy, or set the Google Sheet sharing to <em>Anyone with the link → Viewer</em>, then click <strong>Refresh</strong>.
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
          <Search size={14} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search any column in Google Sheet…"
            className="m-input"
            style={{ paddingLeft: '38px' }}
          />
        </div>
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as 'desc' | 'asc')}
          className="m-select"
          style={{ width: 'auto', minWidth: '170px' }}
        >
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>
      </div>

      <div className="m-card" style={{ padding: 0, overflowX: 'auto' }}>
        <table className="m-table">
          <thead>
            <tr>
              <th>#</th>
              {headers.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={Math.max(2, headers.length + 1)} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                  Loading sheet rows…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={Math.max(2, headers.length + 1)} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                  No rows found.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} onClick={() => setSelectedRow(row)} style={{ cursor: 'pointer' }}>
                  <td style={{ color: '#64748b', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                    {row.rowNumber}
                  </td>
                  {headers.map((h, idx) => (
                    <td key={h} style={{ maxWidth: '240px', color: idx === 1 ? '#fff' : '#cbd5e1', fontWeight: idx === 1 ? 700 : 400 }}>
                      {row.values[idx] || '—'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedRow && (
        <div
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(2,6,23,0.78)', display: 'flex', justifyContent: 'flex-end', zIndex: 70 }}
          onClick={() => setSelectedRow(null)}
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
              gap: '14px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#fff' }}>
                Row #{selectedRow.rowNumber} Details
              </h2>
              <button type="button" onClick={() => setSelectedRow(null)} className="m-btn-ghost" style={{ padding: '6px' }}>
                <X size={16} />
              </button>
            </div>

            {headers.map((h, idx) => {
              const val = selectedRow.values[idx] || '';
              return (
                <div key={h} className="m-card" style={{ padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>{h}</div>
                    <div style={{ fontSize: '13px', color: '#fff', marginTop: '3px', wordBreak: 'break-word' }}>{val || '—'}</div>
                  </div>
                  {val && (
                    <button
                      type="button"
                      onClick={() => handleCopy(val, h)}
                      className="m-btn-ghost"
                      style={{ padding: '6px', flexShrink: 0 }}
                    >
                      {copiedKey === h ? <Check size={13} color="#34d399" /> : <Copy size={13} />}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {isAddOpen && (
        <div
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(2,6,23,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 70 }}
          onClick={() => setIsAddOpen(false)}
        >
          <form
            onSubmit={handleAddEntry}
            className="m-card"
            style={{ width: '100%', maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '14px', backgroundColor: '#0b0f17' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#fff' }}>Add Client Entry to Sheet</h3>
              <button type="button" onClick={() => setIsAddOpen(false)} className="m-btn-ghost" style={{ padding: '6px' }}>
                <X size={15} />
              </button>
            </div>
            <input className="m-input" placeholder="Full Name *" required value={addForm.name} onChange={(e) => setAddForm({ ...addForm, name: e.target.value })} />
            <input className="m-input" type="email" placeholder="Email *" required value={addForm.email} onChange={(e) => setAddForm({ ...addForm, email: e.target.value })} />
            <input className="m-input" placeholder="Mobile *" required value={addForm.mobile} onChange={(e) => setAddForm({ ...addForm, mobile: e.target.value })} />
            <input className="m-input" placeholder="Website / Store URL" value={addForm.website} onChange={(e) => setAddForm({ ...addForm, website: e.target.value })} />
            <textarea rows={3} className="m-textarea" placeholder="Notes / Message" value={addForm.message} onChange={(e) => setAddForm({ ...addForm, message: e.target.value })} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setIsAddOpen(false)} className="m-btn-ghost">Cancel</button>
              <button type="submit" disabled={submitting} className="m-btn-primary">
                {submitting ? 'Saving…' : 'Save to Sheet'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
