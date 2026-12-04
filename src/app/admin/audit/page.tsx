'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';

type AuditEntry = {
  id: string;
  actor_email: string;
  action: string;
  entity_type: string;
  entity_key: string;
  changed_fields: string[];
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  restored_from: string | null;
  created_at: string;
};

const ENTITY_TYPES = ['', 'seo', 'lead', 'auth', 'settings'];

function showVal(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  return text.length > 180 ? `${text.slice(0, 180)}…` : text;
}

export default function AuditPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [entityType, setEntityType] = useState('');
  const [actor, setActor] = useState('');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (entityType) params.set('entity_type', entityType);
    if (actor.trim()) params.set('actor', actor.trim());
    try {
      const res = await fetch(`/api/admin/audit?${params}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load audit log');
      setEntries(data.entries || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load audit log');
    } finally {
      setLoading(false);
    }
  }, [entityType, actor]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  async function restore(entry: AuditEntry) {
    if (!window.confirm(`Restore SEO "${entry.entity_key}" to how it was before this change?`)) return;
    setBusy(entry.id);
    setNotice(null);
    setError(null);
    const res = await fetch(`/api/admin/audit/${entry.id}/restore`, { method: 'POST' });
    const data = await res.json().catch(() => null);
    setBusy(null);
    if (res.ok) {
      setNotice(data?.message || 'Restored');
      load();
    } else {
      setError(data?.error || 'Restore failed');
    }
  }

  return (
    <div>
      <div className="m-page-header">
        <div>
          <h1 className="m-page-title">Audit Log</h1>
          <p className="m-page-desc">
            Who changed what and when — with before → after field diffs and one-click SEO restore.
          </p>
        </div>
      </div>

      {error && (
        <div className="m-card" style={{ borderColor: 'rgba(239,68,68,0.4)', color: '#fca5a5', marginBottom: '20px' }}>
          {error}
        </div>
      )}
      {notice && (
        <div className="m-card" style={{ borderColor: 'rgba(16,185,129,0.4)', color: '#6ee7b7', marginBottom: '20px' }}>
          {notice}
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
        <select
          value={entityType}
          onChange={(e) => setEntityType(e.target.value)}
          className="m-select"
          style={{ width: 'auto', minWidth: '150px' }}
        >
          {ENTITY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t || 'All types'}
            </option>
          ))}
        </select>
        <input
          value={actor}
          onChange={(e) => setActor(e.target.value)}
          placeholder="Filter by person (email)"
          className="m-input"
          style={{ maxWidth: '280px' }}
        />
      </div>

      <section className="m-card">
        {loading ? (
          <p style={{ color: '#64748b', fontSize: '13px' }}>Loading audit log…</p>
        ) : entries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 0' }}>
            <p style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0' }}>No changes recorded yet</p>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '4px' }}>
              Every SEO edit, lead status update, and restore will appear here.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {entries.map((entry) => (
              <details key={entry.id} style={{ padding: '12px 0', borderBottom: '1px solid #243044' }}>
                <summary
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '14px',
                    cursor: 'pointer',
                    listStyle: 'none',
                  }}
                >
                  <span style={{ width: '160px', fontSize: '12px', color: '#64748b' }}>
                    {new Date(entry.created_at).toLocaleString()}
                  </span>
                  <span className="m-badge m-badge-brand">{entry.action}</span>
                  <span style={{ flex: 1, fontSize: '13px', color: '#fff', fontWeight: 600 }}>
                    {entry.entity_type} · {entry.entity_key}
                  </span>
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>{entry.actor_email}</span>
                </summary>

                <div
                  style={{
                    marginTop: '12px',
                    borderRadius: '12px',
                    border: '1px solid #243044',
                    backgroundColor: '#0b0f17',
                    padding: '14px',
                  }}
                >
                  {entry.changed_fields.length === 0 ? (
                    <p style={{ fontSize: '12px', color: '#64748b' }}>No field-level diff.</p>
                  ) : (
                    <table className="m-table" style={{ fontSize: '12px' }}>
                      <tbody>
                        {entry.changed_fields.map((field) => (
                          <tr key={field}>
                            <td style={{ fontWeight: 700, color: '#94a3b8', width: '140px' }}>{field}</td>
                            <td style={{ color: '#f87171' }}>{showVal(entry.before?.[field])}</td>
                            <td style={{ color: '#34d399' }}>{showVal(entry.after?.[field])}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {entry.entity_type === 'seo' && entry.before && (
                    <div style={{ marginTop: '12px' }}>
                      <button
                        type="button"
                        disabled={busy === entry.id}
                        onClick={() => restore(entry)}
                        className="m-btn-ghost"
                        style={{ padding: '7px 12px', fontSize: '12px' }}
                      >
                        <RotateCcw size={13} />
                        <span>{busy === entry.id ? 'Restoring…' : 'Restore previous values'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </details>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
