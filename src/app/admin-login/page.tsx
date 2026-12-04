'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter both email and password');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok) {
        const params = new URLSearchParams(window.location.search);
        const next = params.get('next');
        window.location.href = next && next.startsWith('/admin') ? next : '/admin';
      } else {
        setError(data.error || 'Wrong email or password');
      }
    } catch {
      setError('Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        display: 'flex',
        minHeight: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f3f4f6',
        padding: '24px',
        fontFamily: 'var(--font-sans)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          borderRadius: '24px',
          backgroundColor: '#ffffff',
          padding: '32px',
          boxShadow: '0 18px 50px rgba(0, 0, 0, 0.08)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              backgroundColor: '#0e2547',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ fontSize: '20px', fontWeight: 800, color: '#ffffff' }}>A</span>
          </div>
          <div>
            <p style={{ fontSize: '16px', fontWeight: 800, color: '#0e2547' }}>AutoBlog</p>
            <p style={{ fontSize: '12px', color: '#94a3b8' }}>Admin Panel</p>
          </div>
        </div>

        <h1 style={{ fontSize: '26px', fontWeight: 800, letterSpacing: '-0.04em', color: '#0e2547' }}>
          Welcome back
        </h1>
        <p style={{ marginTop: '4px', fontSize: '14px', color: '#475569' }}>
          Sign in with your admin credentials
        </p>

        {error && (
          <div
            style={{
              marginTop: '16px',
              borderRadius: '12px',
              border: '1px solid #fecaca',
              backgroundColor: '#fef2f2',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 600,
              color: '#dc2626',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0e2547', marginBottom: '6px' }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@autoblog.in"
              autoComplete="email"
              style={{
                width: '100%',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                backgroundColor: '#f9f9fb',
                padding: '11px 14px',
                fontSize: '14px',
                color: '#0e2547',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0e2547', marginBottom: '6px' }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              style={{
                width: '100%',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                backgroundColor: '#f9f9fb',
                padding: '11px 14px',
                fontSize: '14px',
                color: '#0e2547',
                outline: 'none',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: '4px',
              width: '100%',
              borderRadius: '12px',
              border: 'none',
              backgroundColor: '#2b44e7',
              padding: '12px 16px',
              fontSize: '14px',
              fontWeight: 700,
              color: '#ffffff',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.65 : 1,
            }}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center' }}>
          <Link href="/" style={{ fontSize: '13px', fontWeight: 600, color: '#64748b', textDecoration: 'none' }}>
            ← Back to AutoBlog
          </Link>
        </div>
      </div>
    </main>
  );
}
