'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck } from 'lucide-react';

interface AdminNotification {
  id: string;
  type: 'lead' | 'seo' | 'system';
  title: string;
  body: string;
  link: string | null;
  read_at: string | null;
  created_at: string;
}

const DOT_COLOR: Record<string, string> = {
  lead: '#34d399',
  seo: '#a855f7',
  system: '#38bdf8',
};

function timeAgo(iso: string): string {
  const minutes = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export default function NotificationBell({
  initialItems,
  initialUnread,
}: {
  initialItems?: AdminNotification[];
  initialUnread?: number;
}) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AdminNotification[]>(initialItems || []);
  const [unread, setUnread] = useState(initialUnread || 0);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialItems) setItems(initialItems);
    if (typeof initialUnread === 'number') setUnread(initialUnread);
  }, [initialItems, initialUnread]);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/notifications', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setItems(data.notifications || []);
      setUnread(data.unread || 0);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 60_000);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  async function markAllRead() {
    await fetch('/api/admin/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ all: true }),
    });
    setUnread(0);
    setItems((prev) =>
      prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() }))
    );
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        style={{
          position: 'relative',
          width: '40px',
          height: '40px',
          borderRadius: '12px',
          border: '1px solid #243044',
          backgroundColor: '#131b2b',
          color: '#cbd5e1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
        }}
      >
        <Bell size={17} />
        {unread > 0 && (
          <span
            style={{
              position: 'absolute',
              right: '-4px',
              top: '-4px',
              minWidth: '20px',
              height: '20px',
              borderRadius: '9999px',
              backgroundColor: '#2b44e7',
              color: '#fff',
              fontSize: '10px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 4px',
            }}
          >
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            marginTop: '8px',
            width: '360px',
            borderRadius: '16px',
            border: '1px solid #243044',
            backgroundColor: '#070a10',
            boxShadow: '0 24px 48px rgba(0, 0, 0, 0.55)',
            overflow: 'hidden',
            zIndex: 80,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              borderBottom: '1px solid #243044',
            }}
          >
            <p style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>Notifications</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: 'none',
                  border: 'none',
                  color: '#60a5fa',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <CheckCheck size={13} /> Mark all read
              </button>
            )}
          </div>

          <div style={{ maxHeight: '380px', overflowY: 'auto' }}>
            {items.length === 0 ? (
              <p style={{ padding: '24px 16px', textAlign: 'center', fontSize: '12.5px', color: '#94a3b8' }}>
                You are all caught up.
              </p>
            ) : (
              items.map((n) => (
                <Link
                  key={n.id}
                  href={n.link || '/admin'}
                  onClick={() => setOpen(false)}
                  style={{
                    display: 'flex',
                    gap: '10px',
                    padding: '12px 16px',
                    borderBottom: '1px solid #131b2b',
                    textDecoration: 'none',
                    backgroundColor: n.read_at ? 'transparent' : 'rgba(43, 68, 231, 0.08)',
                  }}
                >
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '9999px',
                      marginTop: '6px',
                      flexShrink: 0,
                      backgroundColor: DOT_COLOR[n.type] || '#38bdf8',
                    }}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#fff' }}>{n.title}</span>
                      <span style={{ fontSize: '10.5px', color: '#64748b', whiteSpace: 'nowrap' }}>
                        {timeAgo(n.created_at)}
                      </span>
                    </div>
                    <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{n.body}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
