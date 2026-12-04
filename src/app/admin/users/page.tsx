'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Search, Shield, Trash2, UserPlus, X } from 'lucide-react';

interface AccountItem {
  id: string;
  email: string;
  role: 'owner' | 'admin' | 'marketer';
  status: 'approved' | 'pending';
  isPrimary: boolean;
  created_at: string;
}

const ROLE_BADGE: Record<string, string> = {
  owner: 'm-badge-brand',
  admin: 'm-badge-sky',
  marketer: 'm-badge-amber',
};

const ROLE_LABEL: Record<string, string> = {
  owner: 'Owner',
  admin: 'Admin',
  marketer: 'Marketer',
};

export default function AdminUsersPage() {
  const [accounts, setAccounts] = useState<AccountItem[]>([]);
  const [currentEmail, setCurrentEmail] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<'owner' | 'admin' | 'marketer'>('marketer');
  const [creating, setCreating] = useState(false);

  const [editing, setEditing] = useState<AccountItem | null>(null);
  const [editRole, setEditRole] = useState<'owner' | 'admin' | 'marketer'>('admin');
  const [editPassword, setEditPassword] = useState('');

  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users', { cache: 'no-store' });
      const data = await res.json();
      setAccounts(data.accounts || []);
      setCurrentEmail(data.currentEmail || '');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setCreating(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newEmail, password: newPassword, role: newRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create user');
        return;
      }
      setNewEmail('');
      setNewPassword('');
      setNotice(`Account ${data.user.email} created.`);
      await loadUsers();
    } finally {
      setCreating(false);
    }
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/admin/users/${editing.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role: editRole,
        ...(editPassword.trim().length >= 6 ? { password: editPassword } : {}),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not update user');
      return;
    }
    setEditing(null);
    setEditPassword('');
    setNotice(`Updated ${editing.email}.`);
    await loadUsers();
  }

  async function handleDelete(item: AccountItem) {
    if (!window.confirm(`Delete admin account "${item.email}"?`)) return;
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/admin/users/${item.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not delete user');
      return;
    }
    setNotice(`Deleted ${item.email}.`);
    await loadUsers();
  }

  const filtered = accounts.filter(
    (a) =>
      a.email.toLowerCase().includes(search.toLowerCase()) ||
      a.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="m-page-header">
        <div>
          <h1 className="m-page-title">User Management</h1>
          <p className="m-page-desc">
            {accounts.length} {accounts.length === 1 ? 'account' : 'accounts'} total · Create, update, and manage administrative user accounts and access roles.
          </p>
        </div>
        <div style={{ position: 'relative', width: '260px' }}>
          <Search size={14} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            type="text"
            className="m-input"
            style={{ paddingLeft: '38px' }}
            placeholder="Search accounts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="m-card" style={{ borderColor: 'rgba(239,68,68,0.4)', color: '#fca5a5', marginBottom: '20px', padding: '12px 16px' }}>
          {error}
        </div>
      )}
      {notice && (
        <div className="m-card" style={{ borderColor: 'rgba(16,185,129,0.4)', color: '#6ee7b7', marginBottom: '20px', padding: '12px 16px' }}>
          {notice}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(290px, 1fr) 2fr', gap: '24px', alignItems: 'start' }}>
        {/* Add New User */}
        <form onSubmit={handleCreate} className="m-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h2 className="m-card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserPlus size={16} color="#60a5fa" />
            <span>Add New User</span>
          </h2>

          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', marginBottom: '6px' }}>
              Email Address
            </label>
            <input
              type="email"
              className="m-input"
              placeholder="team@autoblog.in"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', marginBottom: '6px' }}>
              Password
            </label>
            <input
              type="password"
              className="m-input"
              placeholder="Min 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', marginBottom: '6px' }}>
              Access Role
            </label>
            <select
              className="m-select"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as 'owner' | 'admin' | 'marketer')}
            >
              <option value="marketer">Marketer (SEO, Pages, Leads)</option>
              <option value="admin">Admin (Full CMS, SEO, Leads, Audit)</option>
              <option value="owner">Owner (Full System Access)</option>
            </select>
          </div>

          <button type="submit" disabled={creating} className="m-btn-primary" style={{ justifyContent: 'center', marginTop: '4px' }}>
            <UserPlus size={14} />
            <span>{creating ? 'Creating…' : 'Create User'}</span>
          </button>
        </form>

        {/* System Accounts Table */}
        <section className="m-card" style={{ padding: 0, overflowX: 'auto' }}>
          <div style={{ padding: '18px 22px', borderBottom: '1px solid #243044', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <h2 className="m-card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={16} color="#94a3b8" />
              <span>System Accounts</span>
            </h2>
          </div>

          <table className="m-table">
            <thead>
              <tr>
                <th>Email Address</th>
                <th>Access Role</th>
                <th>Access Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                    Loading accounts…
                  </td>
                </tr>
              ) : (
                filtered.map((acc) => {
                  const isYou = acc.email === currentEmail;
                  return (
                    <tr key={acc.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 700, color: '#fff' }}>{acc.email}</span>
                          {isYou && (
                            <span className="m-badge m-badge-brand" style={{ fontSize: '10px', padding: '2px 7px' }}>
                              YOU
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className={`m-badge ${ROLE_BADGE[acc.role] || 'm-badge-slate'}`}>
                          {ROLE_LABEL[acc.role] || acc.role}
                        </span>
                      </td>
                      <td>
                        <span className="m-badge m-badge-emerald">Approved</span>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button
                            type="button"
                            disabled={acc.isPrimary}
                            onClick={() => {
                              setEditing(acc);
                              setEditRole(acc.role);
                              setEditPassword('');
                            }}
                            className="m-btn-ghost"
                            style={{ padding: '6px 10px', fontSize: '12px' }}
                            title={acc.isPrimary ? 'Managed via .env.local / Vercel' : 'Edit role or password'}
                          >
                            <Edit3 size={12} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            disabled={acc.isPrimary || isYou}
                            onClick={() => handleDelete(acc)}
                            className="m-btn-ghost"
                            style={{ padding: '6px 10px', fontSize: '12px', color: '#f87171' }}
                            title={acc.isPrimary ? 'Primary env admin cannot be deleted' : 'Delete user'}
                          >
                            <Trash2 size={12} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </section>
      </div>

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
            onSubmit={handleUpdate}
            className="m-card"
            style={{ width: '100%', maxWidth: '440px', display: 'flex', flexDirection: 'column', gap: '14px', backgroundColor: '#0b0f17' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#fff' }}>
                Edit User — {editing.email}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="m-btn-ghost" style={{ padding: '6px' }}>
                <X size={15} />
              </button>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Access Role</label>
              <select
                className="m-select"
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as 'owner' | 'admin' | 'marketer')}
              >
                <option value="marketer">Marketer</option>
                <option value="admin">Admin</option>
                <option value="owner">Owner</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                New Password (optional)
              </label>
              <input
                type="password"
                className="m-input"
                placeholder="Leave blank to keep existing password"
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
              <button type="button" onClick={() => setEditing(null)} className="m-btn-ghost">
                Cancel
              </button>
              <button type="submit" className="m-btn-primary">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
