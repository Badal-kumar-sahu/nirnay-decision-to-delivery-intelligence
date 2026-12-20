import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { MAX_FEEDBACK_WORDS, countWords } from '@/lib/domain/engine';
import type { FeedbackSubmission } from '@/lib/domain/types';
import {
  getFeedbackByIdempotencyKey,
  listFeedbackSummaries,
  saveFeedbackSubmission,
} from '@/lib/server/store';

const FeedbackSchema = z.object({
  username: z.string().trim().min(2, 'Username must be at least 2 characters.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  phone: z.string().trim().max(40).optional().default(''),
  category: z.enum([
    'General Feedback',
    'Bug Report',
    'Feature Request',
    'Safety Concern',
    'Collaboration',
    'Other',
  ]),
  message: z.string().trim().min(10, 'Feedback message must be at least 10 characters.'),
  idempotencyKey: z.string().trim().min(8).max(120).optional(),
});

export async function GET() {
  return NextResponse.json({
    submissions: listFeedbackSummaries(),
  });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = FeedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid feedback submission.' },
      { status: 400 }
    );
  }

  const wordCount = countWords(parsed.data.message);
  if (wordCount === 0 || wordCount > MAX_FEEDBACK_WORDS) {
    return NextResponse.json(
      {
        error: `Feedback message must be between 1 and ${MAX_FEEDBACK_WORDS} words (received ${wordCount}).`,
      },
      { status: 400 }
    );
  }

  const idempotencyKey =
    parsed.data.idempotencyKey ||
    crypto
      .createHash('sha256')
      .update(`${parsed.data.email}:${parsed.data.category}:${parsed.data.message}`)
      .digest('hex')
      .slice(0, 32);

  const duplicate = getFeedbackByIdempotencyKey(idempotencyKey);
  if (duplicate && duplicate.deliveryStatus !== 'accepted') {
    return NextResponse.json({error: 'Previous submission has no confirmed acceptance. Check its status before resending.', referenceId: duplicate.referenceId}, {status: 409});
  }
  if (duplicate) {
    return NextResponse.json(
      {
        submission: {
          referenceId: duplicate.referenceId,
          deliveryStatus: duplicate.deliveryStatus,
          deliveryDetail: duplicate.deliveryDetail,
          wordCount: duplicate.wordCount,
          duplicate: true,
        },
      },
      { status: 200 }
    );
  }

  const referenceId = `NRN-FB-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto
    .randomBytes(3)
    .toString('hex')
    .toUpperCase()}`;

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.FEEDBACK_FROM_EMAIL?.trim();
  const toEmail = process.env.FEEDBACK_TO_EMAIL?.trim() || 'badalsahu200ns@gmail.com';

  let deliveryStatus: FeedbackSubmission['deliveryStatus'] = 'queued_no_provider';
  let deliveryProvider: FeedbackSubmission['deliveryProvider'] = 'none';
  let deliveryDetail =
    'Feedback saved securely on server. External email delivery is not configured (set RESEND_API_KEY in Settings > Secrets to email badalsahu200ns@gmail.com directly).';

  if (!resendKey || !fromEmail || !z.email().safeParse(fromEmail).success || !z.email().safeParse(toEmail).success) {
    return NextResponse.json({error: 'Feedback email is unavailable. Please contact the creator directly.'}, {status: 503});
  }
  if (resendKey) {
    try {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Idempotency-Key': idempotencyKey,
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: parsed.data.email,
          subject: `[NIRNAY ${referenceId}] ${parsed.data.category} from ${parsed.data.username}`,
          text: [
            `Reference: ${referenceId}`,
            `Category: ${parsed.data.category}`,
            `From: ${parsed.data.username} <${parsed.data.email}>`,
            parsed.data.phone ? `Phone: ${parsed.data.phone}` : 'Phone: Not provided',
            `Words: ${wordCount}`,
            '',
            parsed.data.message,
          ].join('\n'),
        }),
        signal: AbortSignal.timeout(10000),
      });

      if (emailRes.ok) {
        z.object({id: z.string().trim().min(1)}).parse(await emailRes.json());
        deliveryStatus = 'accepted';
        deliveryProvider = 'resend';
        deliveryDetail = `Resend accepted the message. Delivery is unconfirmed.`;
      } else {
        deliveryStatus = 'failed';
        deliveryProvider = 'resend';
        deliveryDetail = `Feedback saved safely on server, but email provider returned HTTP ${emailRes.status}. You may retry or email badalsahu200ns@gmail.com directly.`;
      }
    } catch {
      deliveryStatus = 'failed';
      deliveryProvider = 'resend';
      deliveryDetail =
        'Provider acceptance unknown. Check before resubmitting.';
    }
  }

  const record: FeedbackSubmission = {
    id: `fb-${crypto.randomUUID().slice(0, 8)}`,
    referenceId,
    username: parsed.data.username,
    email: parsed.data.email,
    phone: parsed.data.phone || undefined,
    category: parsed.data.category,
    message: parsed.data.message,
    wordCount,
    deliveryStatus,
    deliveryProvider,
    deliveryDetail,
    idempotencyKey,
    createdAt: new Date().toISOString(),
  };

  saveFeedbackSubmission(record);

  if (deliveryStatus === 'failed') {
    return NextResponse.json(
      {
        error: deliveryDetail,
        referenceId,
        deliveryStatus,
        saved: true,
      },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      submission: {
        referenceId: record.referenceId,
        deliveryStatus: record.deliveryStatus,
        deliveryDetail: record.deliveryDetail,
        wordCount: record.wordCount,
        duplicate: false,
      },
    },
    { status: 201 }
  );
}

