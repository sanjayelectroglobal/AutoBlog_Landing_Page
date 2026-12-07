'use client';

/**
 * Modals Component Suite for AutoBlog Landing Page.
 * 
 * WHY THIS IMPLEMENTATION EXISTS:
 * Encapsulates the 3 interactive dialog overlays:
 * 1. Fullscreen High-Resolution Screenshot Inspector.
 * 2. 14-Day Free Trial Onboarding Modal with interactive submission state.
 * 3. Video Demo Walkthrough Player Modal (triggered by hero video play button & CTAs).
 */

import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  ExternalLink,
  ArrowRight,
  Play,
  Volume2,
  Maximize2,
  Pause,
  RotateCcw,
} from 'lucide-react';

/* ──────────────────────────────────────────────────────────────────────────
   1. SCREENSHOT LIGHTBOX MODAL
   ────────────────────────────────────────────────────────────────────────── */
interface LightboxModalProps {
  imageSrc: string | null;
  onClose: () => void;
}

export function LightboxModal({ imageSrc, onClose }: LightboxModalProps) {
  if (!imageSrc) return null;

  return (
    <div className="autoblog-modal-overlay" onClick={onClose}>
      <div className="autoblog-lightbox-card" onClick={(e) => e.stopPropagation()}>
        {/* Lightbox Header Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 24px',
            borderBottom: '1px solid var(--color-border-light)',
            backgroundColor: 'var(--color-bg-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--color-text-main)' }}>
              AutoBlog High-Resolution Screen Inspector
            </span>
            <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
              — Production Interface Preview
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: '#e2e8f0',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--color-text-main)',
            }}
            aria-label="Close Lightbox"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Image Area */}
        <div style={{ overflowY: 'auto', padding: '20px', backgroundColor: '#f1f5f9', maxHeight: '76vh' }}>
          <img
            src={imageSrc}
            alt="Enlarged Platform Screenshot"
            style={{
              width: '100%',
              height: 'auto',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border-light)',
              boxShadow: 'var(--shadow-card)',
            }}
          />
        </div>

        {/* Footer Actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 24px',
            backgroundColor: '#ffffff',
            borderTop: '1px solid var(--color-border-light)',
          }}
        >
          <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
            Direct AutoBlog software capture.
          </span>
          <div style={{ display: 'flex', gap: '10px' }}>
            <a
              href="/contact-us"
              onClick={onClose}
              style={{
                padding: '8px 18px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--color-brand-primary)',
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: 700,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>Get Started</span>
              <ExternalLink size={12} />
            </a>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '8px 18px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--color-bg-subtle)',
                color: 'var(--color-text-main)',
                fontSize: '13px',
                fontWeight: 700,
                border: '1px solid var(--color-border-light)',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   2. 14-DAY FREE TRIAL ONBOARDING MODAL
   ────────────────────────────────────────────────────────────────────────── */
interface TrialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TrialModal({ isOpen, onClose }: TrialModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [storeName, setStoreName] = useState('');
  const [domain, setDomain] = useState('');
  const [email, setEmail] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 2800);
  };

  return (
    <div className="autoblog-modal-overlay" onClick={onClose}>
      <div className="autoblog-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-text-muted)',
          }}
          aria-label="Close Trial Modal"
        >
          <X size={20} />
        </button>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: '#ecfdf5',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
              }}
            >
              <CheckCircle2 size={36} />
            </div>

            <h3 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '8px' }}>
              Workspace Ready!
            </h3>
            <p style={{ fontSize: '15px', color: 'var(--color-text-body)', marginBottom: '24px', lineHeight: 1.6 }}>
              Your 14-day AutoBlog trial has been provisioned for <strong>{storeName || 'your store'}</strong>. Initializing dashboard...
            </p>

            <a
              href="/contact-us"
              onClick={onClose}
              style={{
                display: 'inline-block',
                padding: '13px 26px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-brand-primary)',
                color: '#ffffff',
                fontWeight: 700,
                textDecoration: 'none',
                boxShadow: '0 4px 14px var(--color-brand-primary-glow)',
              }}
            >
              Proceed to Contact Us
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  color: 'var(--color-brand-primary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                14-Day Free Trial
              </span>
            </div>

            <h3 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '8px', letterSpacing: '-0.02em' }}>
              Get Started with AutoBlog
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--color-text-body)', marginBottom: '24px', lineHeight: 1.6 }}>
              Automate your blog pipeline with Magic AI. No credit card required.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-main)', display: 'block', marginBottom: '6px' }}>
                  Brand or Company Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Health or MyStore"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--color-border-light)',
                    fontSize: '14px',
                    outline: 'none',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-main)', display: 'block', marginBottom: '6px' }}>
                  Store URL or Domain
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. mystore.com"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--color-border-light)',
                    fontSize: '14px',
                    outline: 'none',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-main)', display: 'block', marginBottom: '6px' }}>
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--color-border-light)',
                    fontSize: '14px',
                    outline: 'none',
                    fontFamily: 'inherit',
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-shine"
              style={{
                width: '100%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-brand-primary)',
                color: '#ffffff',
                fontSize: '15px',
                fontWeight: 800,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 14px var(--color-brand-primary-glow)',
              }}
            >
              <span>Launch 14-Day Free Trial</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   3. VIDEO DEMO WALKTHROUGH MODAL
   ────────────────────────────────────────────────────────────────────────── */
interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function VideoModal({ isOpen, onClose }: VideoModalProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    if (isOpen && videoRef.current) {
      videoRef.current.muted = false;
      videoRef.current.volume = 1.0;
      videoRef.current.play().catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="autoblog-modal-overlay" onClick={onClose}>
      <div
        className="autoblog-lightbox-card"
        style={{ maxWidth: '960px', backgroundColor: '#0a192f' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Video Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 24px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            backgroundColor: '#0d1f3b',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 800,
                backgroundColor: 'var(--color-brand-primary)',
                color: '#ffffff',
                padding: '2px 8px',
                borderRadius: '4px',
              }}
            >
              DEMO
            </span>
            <span style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff' }}>
              AutoBlog Platform Walkthrough Demo
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#ffffff',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Video Screen */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '16 / 9',
            backgroundColor: '#050c18',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <video
            ref={videoRef}
            src="/videos/autoblog-demo.mp4"
            controls
            autoPlay
            loop
            playsInline
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              backgroundColor: '#000000',
              display: 'block',
            }}
          />
        </div>
        
        {/* Modal Bottom Action Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 20px',
            backgroundColor: '#0a192f',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--color-accent-cyan)',
                backgroundColor: 'rgba(6, 182, 212, 0.15)',
                padding: '3px 8px',
                borderRadius: '4px',
              }}
            >
              HD 1080P • FULL DEMO
            </span>
          </div>

          <a
            href="/contact-us"
            onClick={onClose}
            style={{
              fontSize: '12.5px',
              fontWeight: 700,
              color: '#ffffff',
              backgroundColor: 'var(--color-brand-primary)',
              padding: '7px 16px',
              borderRadius: '6px',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>Get Started With AutoBlog</span>
            <span>→</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export function ClientLoginModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<'register' | 'signin' | 'forgot'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [mobile, setMobile] = useState('');
  const [website, setWebsite] = useState('');
  const [cms, setCms] = useState('WordPress');
  const [plan, setPlan] = useState('Growth');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (mode === 'forgot') {
      if (!otpSent) {
        setSubmitting(true);
        try {
          const res = await fetch('/api/client/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
          });
          const data = await res.json();
          if (!res.ok || !data.ok) {
            setError(data.error || 'Unable to send OTP.');
          } else {
            setOtpSent(true);
            setSuccessMsg(data.message || 'OTP sent to your email.');
          }
        } catch {
          setError('Network error while sending OTP.');
        } finally {
          setSubmitting(false);
        }
        return;
      }

      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      setSubmitting(true);
      try {
        const res = await fetch('/api/client/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, otp, newPassword: password }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setError(data.error || 'Unable to reset password.');
        } else {
          setMode('signin');
          setOtpSent(false);
          setOtp('');
          setPassword('');
          setConfirmPassword('');
          setSuccessMsg('Password updated! Please Sign In.');
        }
      } catch {
        setError('Network error while resetting password.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      const payload =
        mode === 'signin'
          ? { mode: 'signin', email, password }
          : { mode: 'register', name, email, password, mobile, website, cms, plan };
      const res = await fetch('/api/client/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Login failed. Please check your details.');
        setSubmitting(false);
        return;
      }
      window.location.href = '/dashboard';
    } catch {
      setError('Network error. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          backgroundColor: '#ffffff',
          borderRadius: '18px',
          border: '1px solid rgba(43, 68, 231, 0.16)',
          boxShadow: '0 24px 64px rgba(15, 23, 42, 0.25)',
          padding: '28px',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-block',
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: '#2b44e7',
                backgroundColor: '#eef2ff',
                padding: '4px 10px',
                borderRadius: '999px',
                marginBottom: '6px',
              }}
            >
              Client Portal
            </span>
            <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>
              Login &amp; Setup Your Dashboard
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              background: '#f8fafc',
              color: '#475569',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 700,
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', backgroundColor: '#f1f5f9', padding: '4px', borderRadius: '10px', marginBottom: '14px' }}>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(null); }}
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              border: 'none',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              backgroundColor: mode === 'register' ? '#ffffff' : 'transparent',
              color: mode === 'register' ? '#2b44e7' : '#64748b',
              boxShadow: mode === 'register' ? '0 2px 6px rgba(15, 23, 42, 0.08)' : 'none',
            }}
          >
            Create Account
          </button>
          <button
            type="button"
            onClick={() => { setMode('signin'); setError(null); }}
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              border: 'none',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              backgroundColor: mode === 'signin' ? '#ffffff' : 'transparent',
              color: mode === 'signin' ? '#2b44e7' : '#64748b',
              boxShadow: mode === 'signin' ? '0 2px 6px rgba(15, 23, 42, 0.08)' : 'none',
            }}
          >
            Already Registered
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {mode === 'register' && (
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
              Full Name / Organization *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Delight Farms"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                fontSize: '14px',
                outline: 'none',
              }}
            />
          </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: mode === 'register' ? '1fr 1fr' : '1fr', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                Work Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>
            {mode === 'register' && (
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 98765 43210"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>
            )}
          </div>

          {(mode !== 'forgot' || otpSent) && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155' }}>
                {mode === 'forgot' ? 'New Password *' : 'Password *'}
              </label>
              {mode === 'signin' && (
                <button
                  type="button"
                  onClick={() => { setMode('forgot'); setError(null); setSuccessMsg(null); setOtpSent(false); }}
                  style={{ border: 'none', background: 'transparent', color: '#2b44e7', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                >
                  Forgot Password?
                </button>
              )}
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' || mode === 'forgot' ? 'Create password (min 6 chars)' : 'Enter your password'}
                style={{
                  width: '100%',
                  padding: '10px 58px 10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: 'transparent',
                  color: '#2b44e7',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          )}

          {(mode === 'register' || (mode === 'forgot' && otpSent)) && (
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
              Confirm Password *
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                fontSize: '14px',
                outline: 'none',
              }}
            />
          </div>
          )}

          {mode === 'forgot' && otpSent && (
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
              6-Digit Email OTP *
            </label>
            <input
              type="text"
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter 6-digit OTP"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                fontSize: '14px',
                outline: 'none',
              }}
            />
          </div>
          )}

          {mode === 'register' && (
          <>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
              Website / Store URL
            </label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://yourstore.com"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                fontSize: '14px',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                CMS / Platform
              </label>
              <select
                value={cms}
                onChange={(e) => setCms(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  backgroundColor: '#ffffff',
                }}
              >
                <option value="WordPress">WordPress</option>
                <option value="Shopify">Shopify</option>
                <option value="Webflow">Webflow</option>
                <option value="Wix">Wix</option>
                <option value="Custom API">Custom API</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                Select Plan
              </label>
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  backgroundColor: '#ffffff',
                }}
              >
                <option value="Starter">Starter</option>
                <option value="Growth">Growth</option>
                <option value="Scale">Scale</option>
              </select>
            </div>
          </div>
          </>
          )}

          {successMsg && (
            <div
              style={{
                fontSize: '13px',
                color: '#15803d',
                backgroundColor: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: '8px',
                padding: '8px 12px',
              }}
            >
              {successMsg}
            </div>
          )}

          {error && (
            <div
              style={{
                fontSize: '13px',
                color: '#dc2626',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '8px',
                padding: '8px 12px',
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              marginTop: '6px',
              width: '100%',
              padding: '12px 18px',
              borderRadius: '10px',
              border: 'none',
              backgroundColor: submitting ? '#94a3b8' : '#2b44e7',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: 700,
              cursor: submitting ? 'not-allowed' : 'pointer',
              boxShadow: '0 8px 20px rgba(43, 68, 231, 0.25)',
            }}
          >
            {submitting ? 'Opening Dashboard...' : 'Continue to Dashboard →'}
          </button>
        </form>
      </div>
    </div>
  );
}
