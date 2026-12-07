'use client';

/**
 * Contact Us Section & Interactive Inquiry Form.
 * 
 * Replaces the previous CTA title with "Contact Us" and provides a full
 * interactive contact form for leads, inquiries, and customer outreach.
 * Fields: Full Name, Email Address, Mobile Number, Website/Company, Message.
 */

import React, { useState } from 'react';
import { ClientLoginModal } from './Modals';
import {
  Send,
  User,
  Mail,
  Phone,
  Globe,
  MessageSquare,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

interface CtaSectionProps {
  onOpenTrial?: () => void;
}

export default function CtaSection({ onOpenTrial }: CtaSectionProps) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    website: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [calendarUrl, setCalendarUrl] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.mobile.trim()) {
      setErrorMessage('Please fill in your name, email, and mobile number.');
      return;
    }
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit inquiry. Please try again.');
      }

      if (data.calendarLink) {
        setCalendarUrl(data.calendarLink);
      }
      setIsSubmitted(true);
    } catch (err: any) {
      console.error('Contact submission error:', err);
      setErrorMessage(err.message || 'Error submitting contact form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact-us"
      style={{
        backgroundColor: '#ffffff',
        padding: 'clamp(64px, 8vw, 96px) 0',
      }}
    >
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 24px' }}>
        <div
          style={{
            background: 'linear-gradient(135deg, #0a192f 0%, #1e35c8 50%, #2b44e7 100%)',
            borderRadius: 'var(--radius-2xl)',
            padding: 'clamp(40px, 6vw, 68px) clamp(24px, 5vw, 48px)',
            color: '#ffffff',
            boxShadow: '0 30px 70px -15px rgba(43, 68, 231, 0.35)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Subtle Ambient Radial Glow */}
          <div
            style={{
              position: 'absolute',
              top: '-30%',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '600px',
              height: '300px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(6, 182, 212, 0.25) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          {/* Section Header */}
          <div style={{ textAlign: 'center', marginBottom: '32px', position: 'relative', zIndex: 10 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 14px',
                borderRadius: '999px',
                backgroundColor: 'rgba(56, 189, 248, 0.15)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                color: '#38bdf8',
                fontSize: '12px',
                fontWeight: 800,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                marginBottom: '14px',
              }}
            >
              <Sparkles size={13} />
              <span>Get In Touch</span>
            </div>

            <h2
              style={{
                fontSize: 'clamp(32px, 4.5vw, 48px)',
                fontWeight: 800,
                letterSpacing: '-0.035em',
                lineHeight: 1.15,
                margin: '0 0 12px 0',
                color: '#ffffff',
              }}
            >
              Client Portal &amp; Onboarding
            </h2>

            <p
              style={{
                fontSize: '16px',
                lineHeight: 1.7,
                color: 'rgba(255, 255, 255, 0.85)',
                maxWidth: '560px',
                margin: '0 auto 24px',
              }}
            >
              Login with your details to launch your AutoBlog dashboard, view planned blogs, and activate your plan.
            </p>

            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '14px 28px',
                borderRadius: '9999px',
                border: 'none',
                backgroundColor: '#ffffff',
                color: '#1e35c8',
                fontSize: '15px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 10px 28px rgba(15, 23, 42, 0.25)',
                marginBottom: '28px',
              }}
            >
              <span>Login</span>
              <span>→</span>
            </button>
            <ClientLoginModal isOpen={loginOpen} onClose={() => setLoginOpen(false)} />
          </div>

          {/* Contact Form or Success State */}
          <div style={{ position: 'relative', zIndex: 10 }}>
            {isSubmitted ? (
              <div
                style={{
                  padding: '36px 24px',
                  borderRadius: '16px',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  border: '1.5px solid rgba(56, 189, 248, 0.4)',
                  textAlign: 'center',
                  maxWidth: '560px',
                  margin: '0 auto',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <div
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(34, 197, 94, 0.2)',
                    color: '#22c55e',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px',
                  }}
                >
                  <CheckCircle2 size={32} />
                </div>
                <h3 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 10px 0', color: '#ffffff' }}>
                  Message Sent Successfully!
                </h3>
                <p style={{ fontSize: '15px', color: 'rgba(255, 255, 255, 0.9)', margin: '0 0 20px 0', lineHeight: 1.6 }}>
                  Thank you for reaching out, <strong>{formData.name}</strong>. Your inquiry has been logged, and we have sent a confirmation email to <strong>{formData.email}</strong> from <code>sales@notify.mommantum.com</code>.
                </p>

                {/* Instant Google Calendar Booking Button */}
                {calendarUrl && (
                  <div style={{ marginBottom: '24px' }}>
                    <a
                      href={calendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-shine"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '13px 28px',
                        borderRadius: '999px',
                        backgroundColor: '#ffffff',
                        color: 'var(--color-brand-primary)',
                        fontSize: '14.5px',
                        fontWeight: 800,
                        textDecoration: 'none',
                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
                        transition: 'transform 0.2s ease',
                      }}
                    >
                      <span>📅 Book Strategy Meeting (10 AM - 6 PM IST)</span>
                      <Sparkles size={15} color="var(--color-brand-primary)" />
                    </a>
                    <p style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.75)', marginTop: '8px' }}>
                      Choose your preferred 20-min slot over the next 4 business days.
                    </p>
                  </div>
                )}

                {/* Direct Connect / Quick Issue Notes */}
                <div
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    borderRadius: '10px',
                    padding: '14px 18px',
                    marginBottom: '20px',
                    fontSize: '12.5px',
                    color: 'rgba(255, 255, 255, 0.85)',
                    textAlign: 'left',
                    lineHeight: 1.6,
                  }}
                >
                  <p style={{ margin: '0 0 6px 0', fontWeight: 700, color: '#ffffff' }}>
                    👥 Meeting Participants &amp; Direct Leadership Support:
                  </p>
                  <ul style={{ margin: '0 0 8px 0', paddingLeft: '18px', fontSize: '12px' }}>
                    <li>Kuldeep Ahir: <code>ahirkuldeep1709@gmail.com</code> / <code>kuldeep@mommantum.com</code></li>
                    <li>Saurabh Sharma: <code>sharnasaurabh2604@gmail.com</code></li>
                  </ul>
                  <p style={{ margin: 0, fontSize: '11.5px', color: 'rgba(255, 255, 255, 0.7)' }}>
                    If you have any urgent issues or want to connect immediately, reply directly to the confirmation email.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setFormData({ name: '', email: '', mobile: '', website: '', message: '' });
                  }}
                  style={{
                    padding: '9px 22px',
                    borderRadius: '8px',
                    backgroundColor: 'transparent',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                style={{
                  maxWidth: '720px',
                  margin: '0 auto',
                  textAlign: 'left',
                }}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '18px',
                    marginBottom: '18px',
                  }}
                >
                  {/* Full Name */}
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13px',
                        fontWeight: 700,
                        marginBottom: '6px',
                        color: 'rgba(255, 255, 255, 0.9)',
                      }}
                    >
                      Full Name *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <User
                        size={16}
                        style={{
                          position: 'absolute',
                          left: '14px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#94a3b8',
                        }}
                      />
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="e.g. Rahul Sharma"
                        required
                        style={{
                          width: '100%',
                          padding: '13px 14px 13px 40px',
                          borderRadius: '10px',
                          border: '1.5px solid rgba(255, 255, 255, 0.2)',
                          backgroundColor: '#ffffff',
                          color: 'var(--color-text-main)',
                          fontSize: '14px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                  </div>

                  {/* Email Address */}
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13px',
                        fontWeight: 700,
                        marginBottom: '6px',
                        color: 'rgba(255, 255, 255, 0.9)',
                      }}
                    >
                      Email Address *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Mail
                        size={16}
                        style={{
                          position: 'absolute',
                          left: '14px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#94a3b8',
                        }}
                      />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="rahul@example.com"
                        required
                        style={{
                          width: '100%',
                          padding: '13px 14px 13px 40px',
                          borderRadius: '10px',
                          border: '1.5px solid rgba(255, 255, 255, 0.2)',
                          backgroundColor: '#ffffff',
                          color: 'var(--color-text-main)',
                          fontSize: '14px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13px',
                        fontWeight: 700,
                        marginBottom: '6px',
                        color: 'rgba(255, 255, 255, 0.9)',
                      }}
                    >
                      Mobile Number *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Phone
                        size={16}
                        style={{
                          position: 'absolute',
                          left: '14px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#94a3b8',
                        }}
                      />
                      <input
                        type="tel"
                        name="mobile"
                        value={formData.mobile}
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                        required
                        style={{
                          width: '100%',
                          padding: '13px 14px 13px 40px',
                          borderRadius: '10px',
                          border: '1.5px solid rgba(255, 255, 255, 0.2)',
                          backgroundColor: '#ffffff',
                          color: 'var(--color-text-main)',
                          fontSize: '14px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                  </div>

                  {/* Website / Company */}
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13px',
                        fontWeight: 700,
                        marginBottom: '6px',
                        color: 'rgba(255, 255, 255, 0.9)',
                      }}
                    >
                      Website / Company (Optional)
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Globe
                        size={16}
                        style={{
                          position: 'absolute',
                          left: '14px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#94a3b8',
                        }}
                      />
                      <input
                        type="text"
                        name="website"
                        value={formData.website}
                        onChange={handleChange}
                        placeholder="yourstore.com"
                        style={{
                          width: '100%',
                          padding: '13px 14px 13px 40px',
                          borderRadius: '10px',
                          border: '1.5px solid rgba(255, 255, 255, 0.2)',
                          backgroundColor: '#ffffff',
                          color: 'var(--color-text-main)',
                          fontSize: '14px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Message Area */}
                <div style={{ marginBottom: '22px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '13px',
                      fontWeight: 700,
                      marginBottom: '6px',
                      color: 'rgba(255, 255, 255, 0.9)',
                    }}
                  >
                    Message
                  </label>
                  <div style={{ position: 'relative' }}>
                    <MessageSquare
                      size={16}
                      style={{
                        position: 'absolute',
                        left: '14px',
                        top: '15px',
                        color: '#94a3b8',
                      }}
                    />
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell us what you are looking to achieve..."
                      rows={4}
                      style={{
                        width: '100%',
                        padding: '13px 14px 13px 40px',
                        borderRadius: '10px',
                        border: '1.5px solid rgba(255, 255, 255, 0.2)',
                        backgroundColor: '#ffffff',
                        color: 'var(--color-text-main)',
                        fontSize: '14px',
                        outline: 'none',
                        resize: 'vertical',
                        boxSizing: 'border-box',
                        fontFamily: 'inherit',
                      }}
                    />
                  </div>
                </div>

                {/* Error Banner */}
                {errorMessage && (
                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(239, 68, 68, 0.2)',
                      border: '1px solid #ef4444',
                      color: '#fecaca',
                      fontSize: '13px',
                      fontWeight: 600,
                      marginBottom: '18px',
                      textAlign: 'center',
                    }}
                  >
                    {errorMessage}
                  </div>
                )}

                {/* Submit Action */}
                <div style={{ textAlign: 'center' }}>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-shine"
                    style={{
                      padding: '15px 44px',
                      borderRadius: '10px',
                      backgroundColor: '#ffffff',
                      color: 'var(--color-brand-primary)',
                      fontSize: '16px',
                      fontWeight: 800,
                      border: 'none',
                      cursor: isSubmitting ? 'not-allowed' : 'pointer',
                      boxShadow: '0 8px 26px rgba(0,0,0,0.2)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '10px',
                      transition: 'all 0.2s ease',
                      opacity: isSubmitting ? 0.7 : 1,
                    }}
                  >
                    <span>{isSubmitting ? 'Sending Message...' : 'Send Message'}</span>
                    <Send size={16} />
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Guarantee / Trust Badges */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '24px',
              marginTop: '36px',
              paddingTop: '28px',
              borderTop: '1px solid rgba(255, 255, 255, 0.12)',
              fontSize: '13px',
              color: 'rgba(255, 255, 255, 0.75)',
              position: 'relative',
              zIndex: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={16} color="var(--color-accent-cyan)" />
              <span>⚡ Fast 24-hour response</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={16} color="var(--color-accent-cyan)" />
              <span>🔒 100% Privacy guaranteed</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={16} color="var(--color-accent-cyan)" />
              <span>🤝 Direct consultation from our experts</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
