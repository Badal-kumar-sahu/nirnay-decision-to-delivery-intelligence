'use client';

import type { ConfidenceLevel, ProposalStatus, Severity, VerificationStatus } from '@/lib/domain/types';

const utcFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
  timeZone: 'UTC',
});

export function formatShortTimestamp(iso: string | null): string {
  if (!iso) return 'Not yet recorded';
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return `${utcFormatter.format(date)} UTC`;
  } catch {
    return iso;
  }
}

export function severityTextClass(severity: Severity): string {
  switch (severity) {
    case 'Critical':
      return 'text-[#B91C1C] font-semibold';
    case 'High':
      return 'text-[#B45309] font-semibold';
    case 'Medium':
      return 'text-[#0F172A] font-medium';
    case 'Low':
      return 'text-[#475569] font-medium';
  }
}

export function proposalStatusLabel(status: ProposalStatus): string {
  switch (status) {
    case 'pending_review':
      return 'Pending Review';
    case 'approved':
      return 'Approved — Ready to Execute';
    case 'rejected':
      return 'Rejected';
    case 'executing':
      return 'Executing';
    case 'verified':
      return 'Verified Resolution';
    case 'verification_failed':
      return 'Verification Failed';
    case 'stale_conflict':
      return 'Blocked — Stale State';
  }
}

export function proposalStatusTextClass(status: ProposalStatus): string {
  switch (status) {
    case 'verified':
      return 'text-[#15803D] font-semibold';
    case 'approved':
      return 'text-[#C25A18] font-semibold';
    case 'rejected':
    case 'verification_failed':
      return 'text-[#B91C1C] font-semibold';
    case 'stale_conflict':
      return 'text-[#B45309] font-semibold';
    default:
      return 'text-[#334155] font-medium';
  }
}

export function verificationStatusText(status: VerificationStatus): {
  label: string;
  className: string;
} {
  switch (status) {
    case 'verified':
      return { label: 'Verified', className: 'text-[#15803D] font-semibold' };
    case 'failed':
      return { label: 'Verification Failed', className: 'text-[#B91C1C] font-semibold' };
    case 'pending':
      return { label: 'Unverified', className: 'text-[#B45309] font-medium' };
    case 'not_applicable':
      return { label: 'Manual Follow-up', className: 'text-[#475569] font-medium' };
  }
}

export function confidenceTextClass(confidence: ConfidenceLevel): string {
  switch (confidence) {
    case 'High':
      return 'text-[#0F172A] font-semibold';
    case 'Medium':
      return 'text-[#475569] font-medium';
    case 'Low':
      return 'text-[#B45309] font-medium';
  }
}

export function safeExternalHref(url: string): string | null {
  if (!url || url.startsWith('#')) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
