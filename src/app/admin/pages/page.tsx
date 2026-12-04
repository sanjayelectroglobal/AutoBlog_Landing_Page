'use client';

import React, { useEffect, useState } from 'react';
import { Code2, Edit3, ExternalLink, Plus, Search, Trash2, X } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

interface AdminPageItem {
  key: string;
  path: string;
  label: string;
  breadcrumbName: string;
  metaTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  keywords: string[];
  ogImage: string;
  ogImageAlt: string;
  faqs: FaqItem[];
  schemaTypes: string[];
  score: number;
  schemaGraph: Record<string, any>;
}

export default function AdminPagesPage() {
  const [pages, setPages] = useState<AdminPageItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [inspecting, setInspecting] = useState<AdminPageItem | null>(null);
  const [editing, setEditing] = useState<AdminPageItem | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formKw, setFormKw] = useState('');
  const [formKeywords, setFormKeywords] = useState('');
  const [formBreadcrumb, setFormBreadcrumb] = useState('');
  const [formOgImage, setFormOgImage] = useState('');
  const [formFaqs, setFormFaqs] = useState<FaqItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  async function loadPages() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/seo', { cache: 'no-store' });
      const data = await res.json();
      setPages(data.pages || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPages();
  }, []);

  function openEditor(item: AdminPageItem) {
    setEditing(item);
    setFormTitle(item.metaTitle);
    setFormDesc(item.metaDescription);
    setFormKw(item.primaryKeyword);
    setFormKeywords(item.keywords.join(', '));
    setFormBreadcrumb(item.breadcrumbName || '');
    setFormOgImage(item.ogImage || '');
    setFormFaqs(item.faqs ? item.faqs.map((f) => ({ ...f })) : []);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/seo', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageKey: editing.key,
          metaTitle: formTitle,
          metaDescription: formDesc,
          primaryKeyword: formKw,
          keywords: formKeywords,
          breadcrumbName: formBreadcrumb,
          ogImage: formOgImage,
          faqs: formFaqs,
        }),
      });
      const data = await res.json();
      setToast(data.message || 'Saved successfully');
      setEditing(null);
      await loadPages();
      setTimeout(() => setToast(null), 4000);
    } finally {
      setSaving(false);
    }
  }

  const filtered = pages.filter(
    (p) =>
      p.label.toLowerCase().includes(search.toLowerCase()) ||
      p.path.toLowerCase().includes(search.toLowerCase()) ||
      p.schemaTypes.some((s) => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <div className="m-page-header">
        <div>
          <h1 className="m-page-title">Pages</h1>
          <p className="m-page-desc">
            {pages.length} pages total · Click any page to edit all schemas &amp; SEO
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', width: '260px' }}>
            <Search size={14} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input
              type="text"
              className="m-input"
              style={{ paddingLeft: '38px' }}
              placeholder="Search pages..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {toast && (
        <div className="m-card" style={{ borderColor: 'rgba(16,185,129,0.4)', color: '#6ee7b7', marginBottom: '20px', padding: '14px 18px' }}>
          {toast}
        </div>
      )}

      <div className="m-card" style={{ padding: 0, overflowX: 'auto' }}>
        <table className="m-table">
          <thead>
            <tr>
              <th>Page Name</th>
              <th>Slug</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                  Loading pages and schema graphs…
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr
                  key={item.key}
                  onClick={() => openEditor(item)}
                  style={{ cursor: 'pointer' }}
                >
                  <td>
                    <div style={{ fontWeight: 700, color: '#fff', fontSize: '14px' }}>{item.label}</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                      {item.schemaTypes.map((st) => (
                        <span
                          key={st}
                          style={{
                            display: 'inline-block',
                            padding: '2px 8px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 600,
                            backgroundColor: '#1c2638',
                            border: '1px solid #243044',
                            color: '#94a3b8',
                          }}
                        >
                          {st === 'WebPage' ? 'WebPage (nested FAQ)' : st}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td style={{ verticalAlign: 'middle', fontFamily: 'var(--font-mono)', fontSize: '12.5px', color: '#94a3b8' }}>
                    {item.path}
                  </td>
                  <td
                    style={{ textAlign: 'right', verticalAlign: 'middle', whiteSpace: 'nowrap' }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => openEditor(item)}
                        className="m-btn-ghost"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        <Edit3 size={12} />
                        <span>Edit</span>
                      </button>
                      <a
                        href={item.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="m-btn-ghost"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        <span>View</span>
                        <ExternalLink size={11} />
                      </a>
                      <button
                        type="button"
                        onClick={() => setInspecting(item)}
                        className="m-btn-ghost"
                        style={{ padding: '6px 12px', fontSize: '12px', color: '#93c5fd' }}
                      >
                        <Code2 size={12} />
                        <span>JSON-LD</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {inspecting && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(2, 6, 23, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            zIndex: 70,
          }}
          onClick={() => setInspecting(null)}
        >
          <div
            className="m-card"
            style={{ width: '100%', maxWidth: '780px', maxHeight: '88vh', display: 'flex', flexDirection: 'column', gap: '14px', backgroundColor: '#0b0f17' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#fff' }}>
                  JSON-LD @graph — {inspecting.label} ({inspecting.path})
                </h3>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Live structured data emitted in &lt;script type=&quot;application/ld+json&quot;&gt;
                </p>
              </div>
              <button type="button" onClick={() => setInspecting(null)} className="m-btn-ghost" style={{ padding: '6px' }}>
                <X size={16} />
              </button>
            </div>
            <pre className="m-code">{JSON.stringify(inspecting.schemaGraph, null, 2)}</pre>
          </div>
        </div>
      )}

      {editing && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(2, 6, 23, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            zIndex: 70,
          }}
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            className="m-card"
            style={{
              width: '100%',
              maxWidth: '660px',
              maxHeight: '90vh',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              backgroundColor: '#0b0f17',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#fff' }}>
                Edit SEO &amp; Schema — {editing.label}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="m-btn-ghost" style={{ padding: '6px' }}>
                <X size={16} />
              </button>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px' }}>
                Meta Title ({formTitle.length} chars · target 50–60)
              </label>
              <input className="m-input" value={formTitle} onChange={(e) => setFormTitle(e.target.value)} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px' }}>
                Meta Description ({formDesc.length} chars · target 140–160)
              </label>
              <textarea rows={3} className="m-textarea" value={formDesc} onChange={(e) => setFormDesc(e.target.value)} />
            </div>

            <div className="m-grid-2" style={{ gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px' }}>
                  Primary Keyword
                </label>
                <input className="m-input" value={formKw} onChange={(e) => setFormKw(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px' }}>
                  Breadcrumb Name
                </label>
                <input className="m-input" value={formBreadcrumb} onChange={(e) => setFormBreadcrumb(e.target.value)} />
              </div>
            </div>

            <div className="m-grid-2" style={{ gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px' }}>
                  Keywords (comma-separated)
                </label>
                <input className="m-input" value={formKeywords} onChange={(e) => setFormKeywords(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px' }}>
                  OG / Featured Image Path
                </label>
                <input className="m-input" value={formOgImage} onChange={(e) => setFormOgImage(e.target.value)} />
              </div>
            </div>

            <div style={{ borderTop: '1px solid #243044', paddingTop: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <label style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>
                  Nested FAQPage Schema ({formFaqs.length})
                </label>
                <button
                  type="button"
                  onClick={() => setFormFaqs([...formFaqs, { question: '', answer: '' }])}
                  className="m-btn-ghost"
                  style={{ padding: '5px 10px', fontSize: '12px' }}
                >
                  <Plus size={13} /> Add FAQ
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {formFaqs.map((faq, idx) => (
                  <div key={idx} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #243044', backgroundColor: '#131b2b', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <input
                        className="m-input"
                        placeholder="Question"
                        value={faq.question}
                        onChange={(e) => {
                          const next = [...formFaqs];
                          next[idx].question = e.target.value;
                          setFormFaqs(next);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setFormFaqs(formFaqs.filter((_, i) => i !== idx))}
                        className="m-btn-ghost"
                        style={{ padding: '8px', color: '#f87171' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      className="m-textarea"
                      placeholder="Answer (40–60 words recommended)"
                      value={faq.answer}
                      onChange={(e) => {
                        const next = [...formFaqs];
                        next[idx].answer = e.target.value;
                        setFormFaqs(next);
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
              <button type="button" onClick={() => setEditing(null)} className="m-btn-ghost">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="m-btn-primary">
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
