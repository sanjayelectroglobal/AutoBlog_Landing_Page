'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  FileText,
  Home,
  LayoutTemplate,
  Lightbulb,
  Link2,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Workflow,
  X,
  Zap,
} from 'lucide-react';
import {
  BlogRow,
  DashTab,
  IntegrationItem,
} from './data';
import './dashboard.css';

const NAV_ITEMS: Array<{ id: DashTab; label: string; icon: React.ReactNode }> = [
  { id: 'dashboard', label: 'Dashboard', icon: <Home size={16} /> },
  { id: 'blogs', label: 'All Blogs', icon: <FileText size={16} /> },
  { id: 'automations', label: 'Automations', icon: <Workflow size={16} /> },
  { id: 'ideas', label: 'Content Ideas', icon: <Lightbulb size={16} /> },
  { id: 'calendar', label: 'Calendar', icon: <Calendar size={16} /> },
  { id: 'templates', label: 'Templates', icon: <LayoutTemplate size={16} /> },
  { id: 'integrations', label: 'Integrations', icon: <Link2 size={16} /> },
  { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={16} /> },
  { id: 'settings', label: 'Settings', icon: <Settings size={16} /> },
];

const INTEGRATION_TABS = [
  'All Integrations',
  'Connected',
  'Not Connected',
  'Website & CMS',
  'E-commerce',
  'No-Code',
  'Mobile & App',
  'API & Others',
] as const;

export default function ClientDashboardPage() {
  const [activeTab, setActiveTab] = useState<DashTab>('dashboard');
  const [blogs, setBlogs] = useState<BlogRow[]>([]);
  const [keywords, setKeywords] = useState<Array<{ rank: number; keyword: string; volume: string; opportunity: 'High' | 'Medium' }>>([]);
  const [ideas, setIdeas] = useState<Array<{ id: string; title: string; volume: string; difficulty: string; category: string }>>([]);
  const [templates, setTemplates] = useState<Array<{ id: string; name: string; desc: string; words: string; category: string }>>([]);
  const [plans, setPlans] = useState<Array<{ id: string; name: string; price: string; period: string; blogs: string; recommended: boolean; features: string[] }>>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewBlog, setPreviewBlog] = useState<BlogRow | null>(null);
  const [blogSearch, setBlogSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [categoryFilter, setCategoryFilter] = useState('All Category');

  // Notifications dropdown
  const [notifOpen, setNotifOpen] = useState(false);

  // Automations state
  const [scanProgress, setScanProgress] = useState(72);
  const [activeStep, setActiveStep] = useState(1);
  const [planSeed, setPlanSeed] = useState(0);

  // Content Ideas state
  const [ideaTopic, setIdeaTopic] = useState('');

  // Integrations state
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);
  const [intTab, setIntTab] = useState<string>('All Integrations');
  const [intSearch, setIntSearch] = useState('');

  // Analytics timeframe
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '90d'>('30d');

  // Workspace Settings
  const [wsName, setWsName] = useState('AutoBlog');
  const [wsUrl, setWsUrl] = useState('');
  const [wsFreq, setWsFreq] = useState('3 blogs / week');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/dashboard', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.blogs)) setBlogs(d.blogs);
        if (Array.isArray(d.keywords)) setKeywords(d.keywords);
        if (Array.isArray(d.ideas)) setIdeas(d.ideas);
        if (Array.isArray(d.templates)) setTemplates(d.templates);
        if (Array.isArray(d.integrations)) setIntegrations(d.integrations);
        if (Array.isArray(d.plans)) setPlans(d.plans);
        if (d.workspace) {
          if (d.workspace.name) setWsName(d.workspace.name);
          if (d.workspace.url) setWsUrl(d.workspace.url);
          if (d.workspace.cadence) setWsFreq(d.workspace.cadence);
        }
      })
      .catch(() => null);

    fetch('/api/client/me', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((me) => {
        if (me?.authenticated && me.client) {
          if (me.client.name) setWsName(me.client.name);
          if (me.client.website) setWsUrl(me.client.website);
          if (me.client.plan) setSelectedPlan(String(me.client.plan).toLowerCase());
          if (typeof me.client.used === 'number') setQuotaUsed(me.client.used);
          if (typeof me.client.limit === 'number') setQuotaLimit(me.client.limit);
          if (me.client.paymentStatus === 'paid') {
            setPaidPlan(String(me.client.plan || 'growth'));
            setPayModalOpen(false);
          }
        }
      })
      .catch(() => null);
  }, []);

  const [quotaUsed, setQuotaUsed] = useState(0);
  const [quotaLimit, setQuotaLimit] = useState(30);

  // Create New Blog modal
  const [newBlogOpen, setNewBlogOpen] = useState(false);
  const [newBlogTitle, setNewBlogTitle] = useState('');
  const [newBlogCat, setNewBlogCat] = useState('SEO Growth');

  // Glassmorphism Pay Now modal
  const [payModalOpen, setPayModalOpen] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<string>('growth');
  const [paidPlan, setPaidPlan] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  const filteredBlogs = useMemo(() => {
    return blogs.filter((b) => {
      const matchSearch =
        b.title.toLowerCase().includes(blogSearch.toLowerCase()) ||
        b.category.toLowerCase().includes(blogSearch.toLowerCase());
      const matchStatus = statusFilter === 'All Status' || b.status === statusFilter;
      const matchCat = categoryFilter === 'All Category' || b.category === categoryFilter;
      return matchSearch && matchStatus && matchCat;
    });
  }, [blogs, blogSearch, statusFilter, categoryFilter]);

  const filteredIntegrations = useMemo(() => {
    return integrations.filter((item) => {
      const matchSearch =
        item.name.toLowerCase().includes(intSearch.toLowerCase()) ||
        item.description.toLowerCase().includes(intSearch.toLowerCase());
      if (!matchSearch) return false;
      if (intTab === 'All Integrations') return true;
      if (intTab === 'Connected') return item.connected;
      if (intTab === 'Not Connected') return !item.connected;
      return item.category === intTab;
    });
  }, [integrations, intTab, intSearch]);

  function cycleBlogStatus(id: string) {
    const order: BlogRow['status'][] = ['Scheduled', 'Published', 'Draft'];
    setBlogs((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        const next = order[(order.indexOf(b.status) + 1) % order.length];
        return { ...b, status: next };
      })
    );
  }

  function bulkPublishSelected() {
    setBlogs((prev) =>
      prev.map((b) => (selectedIds.includes(b.id) ? { ...b, status: 'Published' } : b))
    );
    showToast(`Published ${selectedIds.length} selected blog(s).`);
    setSelectedIds([]);
  }

  function deleteBlog(id: string) {
    setBlogs((prev) => prev.filter((b) => b.id !== id));
    setPreviewBlog(null);
    showToast('Blog removed from schedule.');
  }

  function addBlogToSchedule(title: string, category: string, source = 'AI Automation') {
    const item: BlogRow = {
      id: `b_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      title,
      category,
      source,
      status: 'Scheduled',
      date: new Date().toLocaleDateString('en-GB'),
      views: '—',
      seoScore: 94,
      thumb: '/images/autoblog-dashboard-analytics.png',
    };
    setBlogs((prev) => [item, ...prev]);
    showToast(`Added "${title.slice(0, 36)}…" to schedule.`);
  }

  async function handleCreateBlog(e: React.FormEvent) {
    e.preventDefault();
    if (!newBlogTitle.trim()) return;
    try {
      const res = await fetch('/api/blogs/create', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || 'Unable to create blog.');
        if (res.status === 403) {
          setNewBlogOpen(false);
          setPayModalOpen(true);
        }
        return;
      }
      addBlogToSchedule(newBlogTitle.trim(), newBlogCat, 'Manual AI Draft');
      setNewBlogTitle('');
      setNewBlogOpen(false);
    } catch {
      showToast('Network error while checking plan quota.');
    }
  }

  function handleGenerateIdeas(e: React.FormEvent) {
    e.preventDefault();
    const topic = ideaTopic.trim() || 'AI SEO';
    const generated = [
      { id: `gen_${Date.now()}_1`, title: `Complete ${topic} Guide for High-Growth Brands (2026)`, volume: '11,400', difficulty: 'Low', category: 'SEO Growth' },
      { id: `gen_${Date.now()}_2`, title: `7 ${topic} Mistakes Costing You Organic Traffic`, volume: '7,900', difficulty: 'Low', category: 'Strategy' },
    ];
    setIdeas((prev) => [...generated, ...prev]);
    setIdeaTopic('');
    showToast(`Generated 2 new SEO ideas for "${topic}".`);
  }

  function toggleIntegration(id: string) {
    setIntegrations((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        const next = !i.connected;
        showToast(`${i.name} ${next ? 'connected' : 'disconnected'}.`);
        return { ...i, connected: next };
      })
    );
  }

  function rerunScan() {
    setScanProgress(30);
    setTimeout(() => setScanProgress(72), 350);
    setTimeout(() => {
      setScanProgress(100);
      showToast('Keyword scan completed!');
    }, 850);
  }

  const avgSeo = Math.round(
    blogs.reduce((sum, b) => sum + b.seoScore, 0) / Math.max(1, blogs.length)
  );
  const scheduledCount = blogs.filter((b) => b.status === 'Scheduled').length;
  const chartBars =
    timeframe === '7d'
      ? [42, 58, 64, 71, 69, 85, 92]
      : timeframe === '30d'
        ? [30, 44, 48, 52, 61, 59, 74, 82, 79, 88, 91, 96]
        : [18, 25, 34, 42, 55, 63, 72, 78, 84, 90, 94, 98];

  return (
    <div className="ab-dash-shell">
      {/* Top Bar */}
      <header className="ab-dash-topbar">
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
          <img
            src="/images/autoblog-official-logo.jpg"
            alt="AutoBlog"
            style={{ height: '38px', width: 'auto', objectFit: 'contain' }}
          />
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#2b44e7',
              backgroundColor: '#eef2ff',
              padding: '6px 12px',
              borderRadius: '999px',
              border: '1px solid rgba(43, 68, 231, 0.2)',
            }}
          >
            {quotaUsed} / {quotaLimit} Blogs Used
          </span>

          <button
            type="button"
            onClick={() => setPayModalOpen(true)}
            className="ab-btn-blue"
            style={{ padding: '8px 14px', fontSize: '12.5px' }}
          >
            <CreditCard size={14} />
            <span>{paidPlan ? `Plan: ${paidPlan.toUpperCase()}` : 'Pay Now'}</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              await fetch('/api/client/logout', { method: 'POST' });
              window.location.href = '/';
            }}
            className="ab-btn-ghost"
            style={{ padding: '8px 12px', fontSize: '12.5px' }}
          >
            Logout
          </button>

          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                backgroundColor: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#475569',
                position: 'relative',
              }}
              title="Notifications"
            >
              <Bell size={16} />
              <span style={{ position: 'absolute', top: '7px', right: '8px', width: '7px', height: '7px', borderRadius: '9999px', backgroundColor: '#ef4444' }} />
            </button>

            {notifOpen && (
              <div
                className="ab-dash-card"
                style={{
                  position: 'absolute',
                  right: 0,
                  marginTop: '8px',
                  width: '300px',
                  padding: '14px',
                  zIndex: 60,
                  boxShadow: '0 16px 36px rgba(10,25,47,0.14)',
                }}
              >
                <div style={{ fontWeight: 800, fontSize: '13px', marginBottom: '10px' }}>Notifications</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', color: '#475569' }}>
                  <div style={{ padding: '8px', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
                    ● <strong>{scheduledCount} blogs</strong> scheduled for auto-publishing.
                  </div>
                  <div style={{ padding: '8px', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
                    ● <strong>{integrations.filter((i) => i.connected).length} CMS</strong> integration(s) active.
                  </div>
                </div>
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '5px 12px 5px 6px',
              borderRadius: '9999px',
              border: '1px solid #e2e8f0',
              backgroundColor: '#f8fafc',
            }}
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '9999px',
                backgroundColor: '#2b44e7',
                color: '#fff',
                fontSize: '11px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {wsName.slice(0, 2).toUpperCase()}
            </div>
            <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#0a192f' }}>
              {wsName}
            </span>
          </div>
        </div>
      </header>

      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 90,
            backgroundColor: '#0a192f',
            color: '#fff',
            padding: '11px 18px',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: 600,
            boxShadow: '0 12px 28px rgba(10,25,47,0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <CheckCircle2 size={16} color="#10b981" />
          <span>{toast}</span>
        </div>
      )}

      <div className="ab-dash-body">
        {/* Left Sidebar */}
        <aside className="ab-dash-sidebar">
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 10px 16px',
                borderBottom: '1px solid #f1f5f9',
                marginBottom: '12px',
              }}
            >
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  backgroundColor: '#eef2ff',
                  color: '#2b44e7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                }}
              >
                <Sparkles size={16} />
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#0a192f' }}>{wsName}</div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>Organization</div>
              </div>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`ab-dash-nav-btn ${activeTab === item.id ? 'active' : ''}`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div
            style={{
              marginTop: '20px',
              padding: '14px',
              borderRadius: '14px',
              backgroundColor: '#eef2ff',
              border: '1px solid #dbeafe',
            }}
          >
            <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#1e35c8' }}>
              AI-Powered Blog Automation
            </div>
            <p style={{ fontSize: '11.5px', color: '#475569', marginTop: '4px', lineHeight: 1.5 }}>
              Create, optimize and schedule SEO blogs automatically.
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="ab-dash-main">
          {(activeTab === 'dashboard' || activeTab === 'blogs') && (
            <div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '16px',
                  marginBottom: '22px',
                }}
              >
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0a192f' }}>
                    {activeTab === 'dashboard' ? 'Dashboard' : 'All Blogs'}
                  </h1>
                  <p style={{ fontSize: '13.5px', color: '#64748b', marginTop: '2px' }}>
                    Manage and automate your SEO blog content for {wsName}.
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 14px',
                    borderRadius: '14px',
                    backgroundColor: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    flexWrap: 'wrap',
                  }}
                >
                  <Zap size={16} color="#059669" />
                  <div>
                    <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#065f46' }}>
                      Automation is running for your blog
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#047857' }}>
                      {scheduledCount} blogs scheduled this week. Keep your pipeline growing!
                    </div>
                  </div>
                  <span className="ab-pill" style={{ backgroundColor: '#d1fae5', color: '#065f46' }}>
                    ● Active
                  </span>
                  <button type="button" onClick={() => setNewBlogOpen(true)} className="ab-btn-blue">
                    <Plus size={14} />
                    <span>Create New Blog</span>
                  </button>
                </div>
              </div>

              {/* 4 KPI Cards + Overview (Dashboard tab only) */}
              {activeTab === 'dashboard' && (
                <>
                  <div className="ab-dash-kpi-grid">
                    <div className="ab-dash-card">
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Total Blogs</div>
                      <div style={{ fontSize: '28px', fontWeight: 800, marginTop: '6px' }}>{blogs.length}</div>
                      <div style={{ fontSize: '11.5px', color: '#059669', marginTop: '4px', fontWeight: 600 }}>
                        ↑ 12 more than last week
                      </div>
                    </div>
                    <div className="ab-dash-card" style={{ borderColor: '#bbf7d0', backgroundColor: '#f0fdf4' }}>
                      <div style={{ fontSize: '12px', color: '#15803d', fontWeight: 600 }}>Scheduled</div>
                      <div style={{ fontSize: '28px', fontWeight: 800, marginTop: '6px', color: '#14532d' }}>
                        {scheduledCount}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#15803d', marginTop: '4px', fontWeight: 600 }}>
                        ↑ 3 more this week
                      </div>
                    </div>
                    <div className="ab-dash-card">
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Average SEO Score</div>
                      <div style={{ fontSize: '28px', fontWeight: 800, marginTop: '6px', color: '#2b44e7' }}>
                        {avgSeo}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#059669', marginTop: '4px', fontWeight: 600 }}>
                        ↑ 21 more than last week
                      </div>
                    </div>
                    <div className="ab-dash-card">
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Average Views</div>
                      <div style={{ fontSize: '28px', fontWeight: 800, marginTop: '6px' }}>49.5k</div>
                      <div style={{ fontSize: '11.5px', color: '#059669', marginTop: '4px', fontWeight: 600 }}>
                        ↑ 2% more than last week
                      </div>
                    </div>
                  </div>

                  {/* Dashboard 2-Column Overview */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)', gap: '18px' }}>
                    <div className="ab-dash-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#0a192f', margin: 0 }}>
                          Recent &amp; Top Performing Blogs
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab('blogs')}
                          style={{
                            border: 'none',
                            background: '#eef2ff',
                            color: '#2b44e7',
                            fontSize: '12px',
                            fontWeight: 700,
                            padding: '6px 12px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                          }}
                        >
                          View All Blogs →
                        </button>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {blogs.slice(0, 4).map((b) => (
                          <div
                            key={b.id}
                            onClick={() => setPreviewBlog(b)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '12px',
                              padding: '12px',
                              borderRadius: '12px',
                              border: '1px solid #f1f5f9',
                              backgroundColor: '#f8fafc',
                              cursor: 'pointer',
                              transition: 'transform 0.16s ease, box-shadow 0.16s ease',
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {b.title}
                              </div>
                              <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '3px' }}>
                                {b.category} · {b.date} · {b.views} views
                              </div>
                            </div>
                            <span
                              style={{
                                fontSize: '11.5px',
                                fontWeight: 700,
                                padding: '4px 10px',
                                borderRadius: '999px',
                                backgroundColor: b.status === 'Published' ? '#dcfce7' : b.status === 'Scheduled' ? '#eef2ff' : '#f1f5f9',
                                color: b.status === 'Published' ? '#15803d' : b.status === 'Scheduled' ? '#2b44e7' : '#475569',
                                flexShrink: 0,
                              }}
                            >
                              {b.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="ab-dash-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
                      <div>
                        <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#0a192f', margin: '0 0 12px 0' }}>
                          Quick Actions &amp; Pipeline
                        </h3>
                        <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.6, margin: '0 0 16px 0' }}>
                          Your automated SEO pipeline for <strong>{wsName}</strong> is active. Jump to any workspace tool below:
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          <button type="button" onClick={() => setActiveTab('automations')} className="ab-btn-ghost" style={{ justifyContent: 'center' }}>
                            Automations
                          </button>
                          <button type="button" onClick={() => setActiveTab('calendar')} className="ab-btn-ghost" style={{ justifyContent: 'center' }}>
                            Calendar
                          </button>
                          <button type="button" onClick={() => setActiveTab('ideas')} className="ab-btn-ghost" style={{ justifyContent: 'center' }}>
                            Content Ideas
                          </button>
                          <button type="button" onClick={() => setActiveTab('analytics')} className="ab-btn-ghost" style={{ justifyContent: 'center' }}>
                            Analytics
                          </button>
                        </div>
                      </div>
                      <button type="button" onClick={() => setNewBlogOpen(true)} className="ab-btn-blue" style={{ width: '100%', justifyContent: 'center' }}>
                        + Create New Blog
                      </button>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'blogs' && (
                <>
              {/* Filter + Bulk Action Bar */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '16px', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
                  <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    value={blogSearch}
                    onChange={(e) => setBlogSearch(e.target.value)}
                    placeholder="Search by title or keyword..."
                    style={{
                      width: '100%',
                      padding: '9px 12px 9px 36px',
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      backgroundColor: '#fff',
                      fontSize: '13px',
                      outline: 'none',
                    }}
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  style={{ padding: '9px 12px', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#fff', fontSize: '13px' }}
                >
                  <option>All Status</option>
                  <option>Scheduled</option>
                  <option>Published</option>
                  <option>Draft</option>
                </select>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  style={{ padding: '9px 12px', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#fff', fontSize: '13px' }}
                >
                  <option>All Category</option>
                  <option>SEO Growth</option>
                  <option>CMS Guide</option>
                  <option>Strategy</option>
                  <option>Keywords</option>
                  <option>Technical SEO</option>
                </select>
                {selectedIds.length > 0 && (
                  <button type="button" onClick={bulkPublishSelected} className="ab-btn-blue">
                    Publish Selected ({selectedIds.length})
                  </button>
                )}
              </div>

              {/* Blogs Table */}
              <div className="ab-dash-card" style={{ padding: 0, overflowX: 'auto' }}>
                <table className="ab-dash-table">
                  <thead>
                    <tr>
                      <th style={{ width: '36px' }}>
                        <input
                          type="checkbox"
                          checked={selectedIds.length === filteredBlogs.length && filteredBlogs.length > 0}
                          onChange={(e) =>
                            setSelectedIds(e.target.checked ? filteredBlogs.map((b) => b.id) : [])
                          }
                        />
                      </th>
                      <th>Title (Click to Preview)</th>
                      <th>Category</th>
                      <th>Source Automation</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Views</th>
                      <th>SEO Score</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBlogs.map((blog) => (
                      <tr key={blog.id}>
                        <td>
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(blog.id)}
                            onChange={(e) =>
                              setSelectedIds((prev) =>
                                e.target.checked ? [...prev, blog.id] : prev.filter((x) => x !== blog.id)
                              )
                            }
                          />
                        </td>
                        <td style={{ maxWidth: '280px', cursor: 'pointer' }} onClick={() => setPreviewBlog(blog)}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <img
                              src={blog.thumb}
                              alt={blog.title}
                              style={{ width: '48px', height: '32px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }}
                            />
                            <span style={{ fontWeight: 700, color: '#0a192f', fontSize: '13px' }}>{blog.title}</span>
                          </div>
                        </td>
                        <td>
                          <span className="ab-pill" style={{ backgroundColor: '#eef2ff', color: '#2b44e7' }}>
                            {blog.category}
                          </span>
                        </td>
                        <td style={{ color: '#475569' }}>{blog.source}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() => cycleBlogStatus(blog.id)}
                            className="ab-pill"
                            style={{
                              border: 'none',
                              cursor: 'pointer',
                              backgroundColor:
                                blog.status === 'Published'
                                  ? '#d1fae5'
                                  : blog.status === 'Scheduled'
                                    ? '#ecfdf5'
                                    : '#eef2ff',
                              color: blog.status === 'Draft' ? '#2b44e7' : '#059669',
                            }}
                          >
                            ● {blog.status}
                          </button>
                        </td>
                        <td style={{ color: '#64748b' }}>{blog.date}</td>
                        <td style={{ fontWeight: 600 }}>{blog.views}</td>
                        <td>
                          <span className="ab-pill" style={{ backgroundColor: '#ecfdf5', color: '#059669' }}>
                            {blog.seoScore}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div className="ab-row-actions">
                            <button
                              type="button"
                              onClick={() => setPreviewBlog(blog)}
                              className="ab-btn-outline"
                              style={{ padding: '4px 9px', fontSize: '11.5px' }}
                            >
                              Preview
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteBlog(blog.id)}
                              className="ab-btn-outline"
                              style={{ padding: '4px 8px', color: '#dc2626' }}
                              title="Delete"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'automations' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: 800 }}>Blog Automation</h1>
                  <p style={{ fontSize: '13.5px', color: '#64748b' }}>
                    Let AutoBlog research, plan and publish SEO blogs automatically.
                  </p>
                </div>
                <button type="button" onClick={rerunScan} className="ab-btn-blue">
                  <RefreshCw size={14} />
                  <span>Re-run AI Scan</span>
                </button>
              </div>

              {/* 4-Step Stepper */}
              <div className="ab-dash-card" style={{ marginBottom: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                {[
                  { n: 1, title: 'Keyword Research', sub: 'Find trending keywords' },
                  { n: 2, title: 'Content Planning', sub: 'Create monthly plan' },
                  { n: 3, title: 'Review & Edit', sub: 'Approve content' },
                  { n: 4, title: 'Publish & Schedule', sub: 'Go live automatically' },
                ].map((s) => (
                  <button
                    key={s.n}
                    type="button"
                    onClick={() => setActiveStep(s.n)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px',
                      borderRadius: '12px',
                      border: activeStep === s.n ? '1px solid #2b44e7' : '1px solid transparent',
                      backgroundColor: activeStep === s.n ? '#eef2ff' : 'transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '9999px',
                        backgroundColor: activeStep === s.n ? '#2b44e7' : '#e2e8f0',
                        color: activeStep === s.n ? '#fff' : '#475569',
                        fontWeight: 800,
                        fontSize: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {s.n}
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#0a192f' }}>{s.title}</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{s.sub}</div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Progress + Top Keywords */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '20px' }}>
                <div className="ab-dash-card">
                  <h2 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '6px' }}>
                    Finding trending keywords for you
                  </h2>
                  <p style={{ fontSize: '12.5px', color: '#64748b', marginBottom: '16px' }}>
                    Analyzing search trends, competitor content and user intent.
                  </p>
                  <div style={{ height: '10px', borderRadius: '9999px', backgroundColor: '#e2e8f0', overflow: 'hidden', marginBottom: '8px' }}>
                    <div style={{ height: '100%', width: `${scanProgress}%`, background: 'linear-gradient(90deg, #2b44e7, #06b6d4)', transition: 'width 0.3s ease' }} />
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#2b44e7' }}>{scanProgress}% Completed</div>
                </div>

                <div className="ab-dash-card" style={{ padding: 0, overflowX: 'auto' }}>
                  <div style={{ padding: '16px 18px', borderBottom: '1px solid #f1f5f9', fontWeight: 800, fontSize: '14px' }}>
                    Top Keywords Found
                  </div>
                  <table className="ab-dash-table">
                    <thead>
                      <tr>
                        <th>Keyword</th>
                        <th>Volume</th>
                        <th>Opportunity</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {keywords.map((kw) => (
                        <tr key={kw.rank}>
                          <td style={{ fontWeight: 600 }}>{kw.keyword}</td>
                          <td>{kw.volume}</td>
                          <td>
                            <span
                              className="ab-pill"
                              style={{
                                backgroundColor: kw.opportunity === 'High' ? '#ecfdf5' : '#fef3c7',
                                color: kw.opportunity === 'High' ? '#059669' : '#b45309',
                              }}
                            >
                              {kw.opportunity}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => addBlogToSchedule(`Complete Guide: ${kw.keyword}`, 'Keywords', 'Keyword Scanner')}
                              className="ab-btn-outline"
                              style={{ padding: '4px 9px', fontSize: '11.5px' }}
                            >
                              + Queue
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Monthly Content Plan Preview */}
              <div className="ab-dash-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div>
                    <h2 style={{ fontSize: '16px', fontWeight: 800 }}>Monthly Content Plan (Preview)</h2>
                    <p style={{ fontSize: '12.5px', color: '#64748b' }}>Auto-scheduled weekly articles based on discovered keywords.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPlanSeed((s) => s + 1);
                      showToast('Regenerated monthly content plan!');
                    }}
                    className="ab-btn-outline"
                  >
                    <RefreshCw size={13} /> Regenerate Plan
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px' }}>
                  {blogs.slice(0, 4).map((b, idx) => (
                    <div key={`${b.id}_${planSeed}`} style={{ padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                      <div style={{ fontSize: '11px', fontWeight: 800, color: '#2b44e7', marginBottom: '6px' }}>
                        Week {((idx + planSeed) % 4) + 1}
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#0a192f', marginBottom: '10px', lineHeight: 1.4 }}>
                        {b.title}
                      </div>
                      <span className="ab-pill" style={{ backgroundColor: '#d1fae5', color: '#065f46' }}>
                        ● Planned
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ideas' && (
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '6px' }}>Content Ideas</h1>
              <p style={{ fontSize: '13.5px', color: '#64748b', marginBottom: '18px' }}>
                Generate AI-researched blog topics and add them directly to your publishing queue.
              </p>

              <form onSubmit={handleGenerateIdeas} className="ab-dash-card" style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <input
                  value={ideaTopic}
                  onChange={(e) => setIdeaTopic(e.target.value)}
                  placeholder="Enter a niche or keyword (e.g. Shopify SEO, D2C skincare)..."
                  style={{ flex: 1, minWidth: '220px', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}
                />
                <button type="submit" className="ab-btn-blue">
                  <Sparkles size={14} /> Generate Ideas
                </button>
              </form>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                {ideas.map((idea) => (
                  <div key={idea.id} className="ab-dash-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
                    <div>
                      <span className="ab-pill" style={{ backgroundColor: '#eef2ff', color: '#2b44e7', marginBottom: '8px' }}>
                        {idea.category}
                      </span>
                      <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0a192f', lineHeight: 1.4 }}>{idea.title}</div>
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px' }}>
                        Search Volume: <strong>{idea.volume}</strong> · Difficulty: <strong>{idea.difficulty}</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addBlogToSchedule(idea.title, idea.category, 'Content Ideas')}
                      className="ab-btn-blue"
                      style={{ justifyContent: 'center' }}
                    >
                      <Plus size={14} /> Add to Schedule
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'calendar' && (
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '6px' }}>Publishing Calendar</h1>
              <p style={{ fontSize: '13.5px', color: '#64748b', marginBottom: '18px' }}>
                7-column monthly schedule — click any blog pill to preview or edit.
              </p>
              <div className="ab-dash-card" style={{ padding: '16px', overflowX: 'auto' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(110px, 1fr))', gap: '8px', marginBottom: '8px' }}>
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                    <div key={d} style={{ fontSize: '11.5px', fontWeight: 800, color: '#64748b', textAlign: 'center', padding: '4px 0' }}>
                      {d}
                    </div>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(110px, 1fr))', gap: '8px' }}>
                  {Array.from({ length: 28 }, (_, i) => {
                    const day = i + 1;
                    const blogForDay = blogs[i % Math.max(1, blogs.length)] && day % 5 === 2 ? blogs[(day / 5) | 0] : null;
                    return (
                      <div
                        key={day}
                        style={{
                          minHeight: '86px',
                          borderRadius: '10px',
                          border: '1px solid #e2e8f0',
                          backgroundColor: blogForDay ? '#f8fafc' : '#ffffff',
                          padding: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                        }}
                      >
                        <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748b' }}>{day}</span>
                        {blogForDay && (
                          <button
                            type="button"
                            onClick={() => setPreviewBlog(blogForDay)}
                            style={{
                              border: 'none',
                              borderRadius: '6px',
                              padding: '5px 6px',
                              backgroundColor: '#eef2ff',
                              color: '#2b44e7',
                              fontSize: '11px',
                              fontWeight: 700,
                              textAlign: 'left',
                              cursor: 'pointer',
                              lineHeight: 1.3,
                            }}
                          >
                            {blogForDay.title.slice(0, 34)}…
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'templates' && (
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '6px' }}>SEO Blog Templates</h1>
              <p style={{ fontSize: '13.5px', color: '#64748b', marginBottom: '18px' }}>
                Choose a proven structure to draft your next high-ranking article.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                {templates.map((tpl) => (
                  <div key={tpl.id} className="ab-dash-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
                    <div>
                      <div style={{ fontSize: '16px', fontWeight: 800, marginBottom: '6px' }}>{tpl.name}</div>
                      <p style={{ fontSize: '12.5px', color: '#64748b', lineHeight: 1.5 }}>{tpl.desc}</p>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#2b44e7', marginTop: '8px' }}>{tpl.words}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setNewBlogCat(tpl.category);
                        setNewBlogTitle(`${tpl.name}: `);
                        setNewBlogOpen(true);
                      }}
                      className="ab-btn-blue"
                      style={{ justifyContent: 'center' }}
                    >
                      Use Template →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'integrations' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: 800 }}>Integrations</h1>
                  <p style={{ fontSize: '13.5px', color: '#64748b' }}>
                    Connect your favorite tools to automate and publish blogs effortlessly.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid #e2e8f0', marginBottom: '16px', overflowX: 'auto' }}>
                {INTEGRATION_TABS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setIntTab(t)}
                    style={{
                      padding: '10px 4px',
                      border: 'none',
                      background: 'none',
                      borderBottom: intTab === t ? '2px solid #2b44e7' : '2px solid transparent',
                      color: intTab === t ? '#2b44e7' : '#64748b',
                      fontWeight: intTab === t ? 700 : 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div style={{ marginBottom: '18px', maxWidth: '360px', position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  value={intSearch}
                  onChange={(e) => setIntSearch(e.target.value)}
                  placeholder="Search integrations..."
                  style={{
                    width: '100%',
                    padding: '9px 12px 9px 36px',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    backgroundColor: '#fff',
                    fontSize: '13px',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
                {filteredIntegrations.map((item) => (
                  <div key={item.id} className="ab-dash-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                        <img src={item.icon} alt={item.name} style={{ width: '34px', height: '34px', borderRadius: '8px', objectFit: 'cover' }} />
                        <div style={{ fontWeight: 800, fontSize: '15px' }}>{item.name}</div>
                      </div>
                      <p style={{ fontSize: '12.5px', color: '#64748b', lineHeight: 1.5 }}>{item.description}</p>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span
                        className="ab-pill"
                        style={{
                          backgroundColor: item.connected ? '#ecfdf5' : '#f1f5f9',
                          color: item.connected ? '#059669' : '#64748b',
                        }}
                      >
                        {item.connected ? '● Connected' : '○ Not Connected'}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleIntegration(item.id)}
                        className={item.connected ? 'ab-btn-outline' : 'ab-btn-blue'}
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        {item.connected ? 'Manage' : 'Connect'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: 800 }}>Organic Analytics</h1>
                  <p style={{ fontSize: '13.5px', color: '#64748b' }}>Track compounding traffic and average SEO quality.</p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {(['7d', '30d', '90d'] as const).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTimeframe(tf)}
                      className={timeframe === tf ? 'ab-btn-blue' : 'ab-btn-outline'}
                      style={{ padding: '7px 14px', fontSize: '12px' }}
                    >
                      {tf.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ab-dash-card">
                <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '16px' }}>
                  Organic Traffic Growth ({timeframe.toUpperCase()})
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '180px', paddingTop: '12px' }}>
                  {chartBars.map((val, idx) => (
                    <div
                      key={idx}
                      style={{
                        flex: 1,
                        height: `${val}%`,
                        borderRadius: '8px 8px 0 0',
                        background: 'linear-gradient(180deg, #2b44e7 0%, #60a5fa 100%)',
                        transition: 'height 0.3s ease',
                      }}
                      title={`${val * 120} views`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="ab-dash-card" style={{ maxWidth: '580px' }}>
              <h1 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '16px' }}>Workspace Settings</h1>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  showToast('Workspace settings saved!');
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
              >
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px' }}>Organization Name</label>
                  <input value={wsName} onChange={(e) => setWsName(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #cbd5e1' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px' }}>Website / Store URL</label>
                  <input value={wsUrl} onChange={(e) => setWsUrl(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #cbd5e1' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px' }}>Publishing Cadence</label>
                  <select value={wsFreq} onChange={(e) => setWsFreq(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
                    <option>3 blogs / week</option>
                    <option>5 blogs / week</option>
                    <option>Daily (30 / month)</option>
                  </select>
                </div>
                <div>
                  <button type="submit" className="ab-btn-blue">Save Settings</button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Blog Preview Slide-Over Drawer */}
      {previewBlog && (
        <div className="ab-glass-backdrop" style={{ justifyContent: 'flex-end', padding: 0 }} onClick={() => setPreviewBlog(null)}>
          <div
            style={{
              width: '100%',
              maxWidth: '460px',
              height: '100%',
              backgroundColor: '#fff',
              padding: '28px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="ab-pill" style={{ backgroundColor: '#eef2ff', color: '#2b44e7' }}>{previewBlog.category}</span>
              <button type="button" onClick={() => setPreviewBlog(null)} className="ab-btn-outline" style={{ padding: '6px' }}>
                <X size={15} />
              </button>
            </div>
            <img src={previewBlog.thumb} alt={previewBlog.title} style={{ width: '100%', borderRadius: '12px', border: '1px solid #e2e8f0' }} />
            <h2 style={{ fontSize: '19px', fontWeight: 800, lineHeight: 1.35 }}>{previewBlog.title}</h2>
            <div style={{ display: 'flex', gap: '10px', fontSize: '12.5px', color: '#64748b' }}>
              <span>SEO Score: <strong style={{ color: '#059669' }}>{previewBlog.seoScore}/100</strong></span>
              <span>·</span>
              <span>Status: <strong>{previewBlog.status}</strong></span>
            </div>
            <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: 1.65 }}>
              AutoBlog generated this structured SEO article with optimized H1-H3 hierarchy, internal links, and JSON-LD schema markup ready for 1-click CMS publishing.
            </p>
            <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
              <button
                type="button"
                onClick={() => {
                  cycleBlogStatus(previewBlog.id);
                  setPreviewBlog(null);
                }}
                className="ab-btn-blue"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Toggle Status
              </button>
              <button
                type="button"
                onClick={() => deleteBlog(previewBlog.id)}
                className="ab-btn-outline"
                style={{ color: '#dc2626' }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create New Blog Modal */}
      {newBlogOpen && (
        <div className="ab-glass-backdrop" onClick={() => setNewBlogOpen(false)}>
          <form
            onSubmit={handleCreateBlog}
            className="ab-dash-card"
            style={{ width: '100%', maxWidth: '460px', display: 'flex', flexDirection: 'column', gap: '14px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 800 }}>Create New AI Blog</h3>
              <button type="button" onClick={() => setNewBlogOpen(false)} className="ab-btn-outline" style={{ padding: '6px' }}>
                <X size={15} />
              </button>
            </div>
            <input
              required
              placeholder="Enter target topic or keyword..."
              value={newBlogTitle}
              onChange={(e) => setNewBlogTitle(e.target.value)}
              style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}
            />
            <select
              value={newBlogCat}
              onChange={(e) => setNewBlogCat(e.target.value)}
              style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}
            >
              <option>SEO Growth</option>
              <option>CMS Guide</option>
              <option>Strategy</option>
              <option>Keywords</option>
            </select>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setNewBlogOpen(false)} className="ab-btn-outline">Cancel</button>
              <button type="submit" className="ab-btn-blue">Add to Schedule</button>
            </div>
          </form>
        </div>
      )}

      {/* Glassmorphism Pay Now Modal (All 3 Cards Open Side-by-Side) */}
      {payModalOpen && (
        <div className="ab-glass-backdrop">
          <div className="ab-glass-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '22px' }}>
              <div>
                <span className="ab-pill" style={{ backgroundColor: '#eef2ff', color: '#2b44e7', marginBottom: '8px' }}>
                  AutoBlog Workspace Activation
                </span>
                <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#0a192f' }}>
                  Choose Your Plan to Activate Automation
                </h2>
                <p style={{ fontSize: '13.5px', color: '#475569', marginTop: '4px' }}>
                  Select any of the 3 plans below to unlock automated keyword discovery and 1-click CMS publishing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                className="ab-btn-outline"
                style={{ padding: '7px 12px', fontSize: '12px' }}
              >
                Preview Dashboard
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '22px' }}>
              {plans.map((plan) => {
                const isSelected = selectedPlan === plan.id;
                return (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan.id)}
                    style={{
                      cursor: 'pointer',
                      borderRadius: '18px',
                      padding: '20px',
                      backgroundColor: isSelected ? '#ffffff' : 'rgba(255,255,255,0.72)',
                      border: isSelected ? '2px solid #2b44e7' : '1px solid #cbd5e1',
                      boxShadow: isSelected ? '0 14px 32px rgba(43, 68, 231, 0.16)' : 'none',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '16px', fontWeight: 800, color: '#0a192f' }}>{plan.name}</span>
                      {plan.recommended && (
                        <span className="ab-pill" style={{ backgroundColor: '#2b44e7', color: '#fff' }}>
                          Recommended
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '6px' }}>
                      <span style={{ fontSize: '28px', fontWeight: 800, color: '#0a192f' }}>{plan.price}</span>
                      <span style={{ fontSize: '13px', color: '#64748b' }}>{plan.period}</span>
                    </div>
                    <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#2b44e7', marginBottom: '10px' }}>
                      {plan.blogs}
                    </div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {plan.features.map((f) => (
                        <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12px', color: '#475569' }}>
                          <Check size={13} color="#10b981" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              {paidPlan ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#059669', fontWeight: 700, fontSize: '13.5px' }}>
                  <CheckCircle2 size={18} />
                  <span>Selected {paidPlan.toUpperCase()} plan! Ready for checkout integration.</span>
                </div>
              ) : (
                <div style={{ fontSize: '12.5px', color: '#64748b' }}>
                  Selected: <strong style={{ color: '#0a192f' }}>{plans.find((p) => p.id === selectedPlan)?.name}</strong>
                </div>
              )}

              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await fetch('/api/payments/dodo/checkout', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ planId: selectedPlan, name: wsName }),
                    });
                    const data = await res.json();
                    if (data?.checkout_url) {
                      window.location.href = data.checkout_url;
                      return;
                    }
                    showToast(data?.error || 'Dodo Payments keys not configured yet.');
                  } catch {
                    showToast('Unable to start Dodo checkout.');
                  }
                }}
                className="ab-btn-blue"
                style={{ padding: '12px 26px', fontSize: '14px' }}
              >
                <CreditCard size={16} />
                <span>Pay Now →</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
