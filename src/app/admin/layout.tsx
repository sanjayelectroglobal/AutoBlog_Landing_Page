'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Building2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  History,
  Inbox,
  LayoutDashboard,
  LogOut,
  Map,
  Package,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import NotificationBell from './_components/NotificationBell';
import './admin.css';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  exact?: boolean;
}

const NAV_GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', href: '/admin', icon: <LayoutDashboard size={17} />, exact: true },
    ],
  },
  {
    title: 'Content',
    items: [
      { label: 'Pages & SEO', href: '/admin/pages', icon: <Globe size={17} /> },
      { label: 'Pricing & Sections', href: '/admin/products', icon: <Package size={17} /> },
    ],
  },
  {
    title: 'SEO',
    items: [
      { label: 'SEO Report', href: '/admin/seo/report', icon: <BarChart3 size={17} /> },
      { label: 'Sitemap', href: '/admin/sitemap', icon: <Map size={17} /> },
    ],
  },
  {
    title: 'Growth',
    items: [
      { label: 'Leads', href: '/admin/leads', icon: <Inbox size={17} /> },
    ],
  },
  {
    title: 'Administration',
    items: [
      { label: 'Users & Roles', href: '/admin/users', icon: <Users size={17} /> },
      { label: 'Clients', href: '/admin/clients', icon: <Building2 size={17} /> },
      { label: 'Audit Log', href: '/admin/audit', icon: <History size={17} /> },
      { label: 'Security', href: '/admin/security', icon: <ShieldCheck size={17} /> },
      { label: 'Settings', href: '/admin/settings', icon: <Settings size={17} /> },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [initialNotifs, setInitialNotifs] = useState<any[]>([]);
  const [initialUnread, setInitialUnread] = useState(0);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem('admin_sidebar_collapsed') === 'true');
    } catch {
      // ignore
    }

    fetch('/api/auth/me?include=notifications', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) {
          router.replace('/admin-login');
          return;
        }
        const data = await res.json();
        setEmail(data.email || 'admin@autoblog.in');
        if (Array.isArray(data.notifications)) setInitialNotifs(data.notifications);
        if (typeof data.unread === 'number') setInitialUnread(data.unread);
        setChecked(true);
      })
      .catch(() => router.replace('/admin-login'));
  }, [router]);

  function toggle() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('admin_sidebar_collapsed', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/admin-login');
  }

  function isActive(item: NavItem) {
    return item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  if (!checked) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0b0f17',
          color: '#94a3b8',
          fontSize: '13px',
          gap: '10px',
        }}
      >
        Checking your session…
      </div>
    );
  }

  return (
    <div className="m-admin-root">
      <aside className={`m-sidebar ${collapsed ? 'collapsed' : ''}`}>
        <button
          type="button"
          onClick={toggle}
          className="m-collapse-btn"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
        </button>

        <div className="m-brand-row">
          <div className="m-brand-badge">A</div>
          {!collapsed && (
            <div style={{ lineHeight: 1.2 }}>
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#fff' }}>AutoBlog</p>
              <p style={{ fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#64748b' }}>
                Admin
              </p>
            </div>
          )}
        </div>

        <nav className="m-nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              {!collapsed && <p className="m-nav-group-label">{group.title}</p>}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {group.items.map((item) => {
                  const active = isActive(item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      className={`m-nav-item ${active ? 'active' : ''}`}
                    >
                      <span style={{ color: active ? '#60a5fa' : 'inherit', display: 'inline-flex' }}>
                        {item.icon}
                      </span>
                      {!collapsed && <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="m-sidebar-footer">
          <Link href="/" target="_blank" className="m-nav-item" title="View website">
            <ExternalLink size={15} />
            {!collapsed && <span>View website</span>}
          </Link>
          <button
            type="button"
            onClick={logout}
            className="m-nav-item"
            style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer' }}
            title="Sign out"
          >
            <LogOut size={15} />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      <div className={`m-main-col ${collapsed ? 'collapsed' : ''}`}>
        <header className="m-topbar">
          <NotificationBell initialItems={initialNotifs} initialUnread={initialUnread} />
          <div className="m-user-pill">
            <div className="m-user-avatar">{(email || 'A').charAt(0)}</div>
            <div style={{ lineHeight: 1.2 }}>
              <p style={{ fontSize: '12px', fontWeight: 600, color: '#fff', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {email}
              </p>
              <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#60a5fa' }}>
                Admin
              </p>
            </div>
          </div>
        </header>

        <main className="m-content">{children}</main>
      </div>
    </div>
  );
}
