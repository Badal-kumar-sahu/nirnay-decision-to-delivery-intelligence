'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, ExternalLink, Loader2, Mail, X } from 'lucide-react';
import type { FeedbackCategory } from '@/lib/domain/types';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitted?: () => void;
}

const MAX_WORDS = 1000;

const CATEGORIES: FeedbackCategory[] = [
  'General Feedback',
  'Bug Report',
  'Feature Request',
  'Safety Concern',
  'Collaboration',
  'Other',
];

function countWordsClient(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export default function ContactModal({ open, onClose, onSubmitted }: ContactModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<FeedbackCategory>('General Feedback');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    referenceId: string;
    deliveryStatus: string;
    deliveryDetail: string;
  } | null>(null);
  const [attemptKey, setAttemptKey] = useState<string>('');

  const wordCount = useMemo(() => countWordsClient(message), [message]);
  const overLimit = wordCount > MAX_WORDS;

  useEffect(() => {
    if (!open) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      lastFocusedRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setConfirmation(null);

    const trimmedUser = username.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedUser.length < 2) {
      setErrorMsg('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (trimmedMessage.length < 10) {
      setErrorMsg('Please enter a feedback message of at least 10 characters.');
      return;
    }
    if (overLimit) {
      setErrorMsg(`Message exceeds the ${MAX_WORDS}-word limit (${wordCount} words).`);
      return;
    }

    const effectiveKey =
      attemptKey ||
      (typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `fb-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
    if (!attemptKey) {
      setAttemptKey(effectiveKey);
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/feedback', {
        signal: AbortSignal.timeout(30000), method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: trimmedUser,
          email: trimmedEmail,
          phone: phone.trim(),
          category,
          message: trimmedMessage,
          idempotencyKey: effectiveKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data.error ??
            'Submission could not be delivered right now. Your message has been preserved so you can retry.'
        );
        return;
      }

      setConfirmation({
        referenceId: data.submission.referenceId,
        deliveryStatus: data.submission.deliveryStatus,
        deliveryDetail: data.submission.deliveryDetail,
      });
      // Clear form only after confirmed success
      setUsername('');
      setEmail('');
      setPhone('');
      setCategory('General Feedback');
      setMessage('');
      setAttemptKey('');
      onSubmitted?.();
    } catch {
      setErrorMsg(
        'Network error while sending feedback. Acceptance is unknown. Check before resubmitting.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B1220]/60 p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nirnay-contact-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto rounded-t-xl sm:rounded-lg bg-white border border-slate-200 shadow-xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200 sticky top-0 bg-white">
          <div>
            <h2
              id="nirnay-contact-title"
              className="text-lg font-semibold text-[#0B1220]"
            >
              Contact & Feedback
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Reach the creator of NIRNAY or submit structured feedback with server-side reference
              tracking.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          {/* Creator Information */}
          <div className="md:col-span-4 p-6 bg-slate-50 space-y-5">
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">Creator</p>
              <p className="text-base font-semibold text-[#0B1220]">Badal Kumar Sahu</p>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Builder of NIRNAY — Decision-to-Delivery Intelligence for Atlassian Codegeist 2026.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <p className="text-slate-500 mb-1">Email</p>
                <a
                  href="mailto:badalsahu200ns@gmail.com"
                  className="inline-flex items-center gap-1.5 font-medium text-[#C25A18] hover:text-[#9F4610] break-all"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  badalsahu200ns@gmail.com
                </a>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Portfolio</p>
                <a
                  href="https://badalsahu200ns-png.github.io/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[#0B1220] hover:text-[#C25A18] break-all"
                >
                  badalsahu200ns-png.github.io
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
              <div>
                <p className="text-slate-500 mb-1">LinkedIn</p>
                <a
                  href="https://linkedin.com/in/badalsahu200ns"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[#0B1220] hover:text-[#C25A18] break-all"
                >
                  linkedin.com/in/badalsahu200ns
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </div>
          </div>

          {/* Feedback Form */}
          <div className="md:col-span-8 p-6">
            {confirmation && (
              <div
                className="mb-5 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-sm text-[#166534] space-y-1.5"
                role="status"
              >
                <p className="font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Feedback Recorded — Reference{' '}
                  <span className="font-mono">{confirmation.referenceId}</span>
                </p>
                <p className="text-xs leading-relaxed">
                  Status: <strong className="font-semibold">{confirmation.deliveryStatus}</strong>.{' '}
                  {confirmation.deliveryDetail}
                </p>
              </div>
            )}

            {errorMsg && (
              <div
                className="mb-5 rounded-md border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-xs text-[#991B1B]"
                role="alert"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fb-username" className="block text-xs font-medium text-slate-700 mb-1">
                    Username <span className="text-[#B91C1C]">*</span>
                  </label>
                  <input
                    id="fb-username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
                  />
                </div>
                <div>
                  <label htmlFor="fb-email" className="block text-xs font-medium text-slate-700 mb-1">
                    Email address <span className="text-[#B91C1C]">*</span>
                  </label>
                  <input
                    id="fb-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fb-phone" className="block text-xs font-medium text-slate-700 mb-1">
                    Phone number (optional)
                  </label>
                  <input
                    id="fb-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
                  />
                </div>
                <div>
                  <label htmlFor="fb-category" className="block text-xs font-medium text-slate-700 mb-1">
                    Feedback category
                  </label>
                  <select
                    id="fb-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="fb-message" className="block text-xs font-medium text-slate-700">
                    Feedback message <span className="text-[#B91C1C]">*</span>
                  </label>
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      overLimit ? 'text-[#B91C1C] font-semibold' : 'text-slate-500'
                    }`}
                    aria-live="polite"
                  >
                    {wordCount} / {MAX_WORDS} words
                  </span>
                </div>
                <textarea
                  id="fb-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share product feedback, bug reports, security concerns, or collaboration ideas..."
                  className={`w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] ${
                    overLimit ? 'border-[#DC2626]' : 'border-slate-300'
                  }`}
                />
                {overLimit && (
                  <p className="text-xs text-[#B91C1C] mt-1">
                    Please reduce your message by {wordCount - MAX_WORDS} word(s) to stay within the
                    1,000-word limit.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={submitting || overLimit}
                  className="inline-flex items-center gap-2 rounded-md bg-[#D96B27] px-5 py-2 text-sm font-semibold text-white hover:bg-[#C25A18] disabled:opacity-60 transition-colors"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  SEND FEEDBACK
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

