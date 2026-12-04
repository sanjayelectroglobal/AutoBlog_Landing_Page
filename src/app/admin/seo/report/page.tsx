'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';

interface AuditPage {
  key: string;
  path: string;
  label: string;
  schemaTypes: string[];
  nodeCount: number;
  score: number;
  issues: Array<{ field: string; message: string; severity: 'error' | 'warning' }>;
}

export default function AdminSeoReportPage() {
  const [summary, setSummary] = useState<{
    averageScore: number;
    totalErrors: number;
    totalWarnings: number;
    totalPages: number;
  } | null>(null);
  const [pages, setPages] = useState<AuditPage[]>([]);
  const [filter, setFilter] = useState<'all' | 'issues' | 'passed'>('all');
  const [loading, setLoading] = useState(true);

  async function runAudit() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/seo', { cache: 'no-store' });
      const data = await res.json();
      setSummary(data.summary);
      setPages(data.pages || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    runAudit();
  }, []);

  const visible = pages.filter((p) => {
    if (filter === 'issues') return p.issues.length > 0;
    if (filter === 'passed') return p.issues.length === 0;
    return true;
  });

  return (
    <div>
      <div className="m-page-header">
        <div>
          <h1 className="m-page-title">SEO Report</h1>
          <p className="m-page-desc">
            Automated validation of @id references, canonical URLs, meta lengths, and JSON-LD integrity.
          </p>
        </div>
        <button type="button" onClick={runAudit} className="m-btn-primary">
          <RefreshCw size={14} />
          <span>Re-run Audit</span>
        </button>
      </div>

      {summary && (
        <div className="m-grid-4" style={{ marginBottom: '24px' }}>
          <div className="m-stat-tile">
            <p className="m-stat-label">Average Score</p>
            <p className="m-stat-val" style={{ color: '#34d399' }}>{summary.averageScore}%</p>
          </div>
          <div className="m-stat-tile">
            <p className="m-stat-label">Pages Audited</p>
            <p className="m-stat-val" style={{ color: '#38bdf8' }}>{summary.totalPages}</p>
          </div>
          <div className="m-stat-tile">
            <p className="m-stat-label">Critical Errors</p>
            <p className="m-stat-val" style={{ color: summary.totalErrors > 0 ? '#f87171' : '#34d399' }}>
              {summary.totalErrors}
            </p>
          </div>
          <div className="m-stat-tile">
            <p className="m-stat-label">Warnings</p>
            <p className="m-stat-val" style={{ color: summary.totalWarnings > 0 ? '#fbbf24' : '#34d399' }}>
              {summary.totalWarnings}
            </p>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        {(['all', 'issues', 'passed'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={filter === tab ? 'm-btn-primary' : 'm-btn-ghost'}
            style={{ padding: '7px 14px', fontSize: '12px' }}
          >
            {tab === 'all' ? 'All Pages' : tab === 'issues' ? 'With Issues' : 'Passed'}
          </button>
        ))}
      </div>

      <div className="m-card" style={{ padding: 0, overflowX: 'auto' }}>
        <table className="m-table">
          <thead>
            <tr>
              <th>Route</th>
              <th>Graph Nodes</th>
              <th>Schema Types</th>
              <th>Health Score</th>
              <th>Diagnostics</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                  Running schema diagnostics…
                </td>
              </tr>
            ) : (
              visible.map((p) => (
                <tr key={p.key}>
                  <td>
                    <div style={{ fontWeight: 700, color: '#fff' }}>{p.label}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>{p.path}</div>
                  </td>
                  <td>{p.nodeCount} nodes</td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                      {p.schemaTypes.map((st) => (
                        <span key={st} className="m-badge m-badge-brand">
                          {st}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <span className={`m-badge ${p.score >= 90 ? 'm-badge-emerald' : 'm-badge-amber'}`}>
                      {p.score}%
                    </span>
                  </td>
                  <td>
                    {p.issues.length === 0 ? (
                      <span className="m-badge m-badge-emerald">
                        <CheckCircle2 size={12} />
                        <span>All Checks Passed</span>
                      </span>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {p.issues.map((issue, idx) => (
                          <div
                            key={idx}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              fontSize: '12px',
                              color: issue.severity === 'error' ? '#f87171' : '#fbbf24',
                            }}
                          >
                            <AlertTriangle size={13} />
                            <span>{issue.message}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
