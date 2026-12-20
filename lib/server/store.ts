import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { detectExecutionGaps, withRevisionHash } from '@/lib/domain/engine';
import {
  FIXTURE_DECISIONS,
  FIXTURE_ISSUES_RAW,
  FIXTURE_PROJECTS,
} from '@/lib/domain/fixtures';
import type {
  AuditEvent,
  ConfigStatus,
  FeedbackSubmission,
  WorkspaceState,
} from '@/lib/domain/types';

interface PersistedEnvelope {
  workspace: WorkspaceState;
  feedbacks: FeedbackSubmission[];
}

const runId = process.env.NIRNAY_FIXTURE_RUN;
const DATA_DIR = path.resolve(process.cwd(), '.nirnay-data',
  runId && /^[a-f0-9-]{36}$/.test(runId) ? runId : '.');
const DATA_FILE = path.resolve(DATA_DIR, 'state.json');

function assertSafePath(target: string): void {
  const normalizedBase = DATA_DIR.endsWith(path.sep) ? DATA_DIR : `${DATA_DIR}${path.sep}`;
  if (!target.startsWith(normalizedBase)) {
    throw new Error('Unsafe storage path blocked.');
  }
}

let memoryEnvelope: PersistedEnvelope | null = null;

export function buildInitialFixtureWorkspace(): WorkspaceState {
  const nowIso = '2026-12-19T06:00:00Z';
  const issues = FIXTURE_ISSUES_RAW.map(withRevisionHash);
  const { findings, proposals } = detectExecutionGaps(FIXTURE_DECISIONS, issues, nowIso);

  const initialAudit: AuditEvent[] = [
    {
      id: `aud-init-1`,
      timestamp: nowIso,
      eventType: 'context_synced',
      actor: 'System (Demonstration Fixture Loader)',
      summary:
        'Loaded labeled demonstration fixtures: 2 projects, 6 Confluence decisions (5 approved, 1 superseded), and 4 Jira issues.',
      sourceReferences: ['src-conf-4201', 'src-conf-4209', 'iss-214', 'iss-229', 'iss-118', 'iss-198'],
      outcome: 'info',
    },
    {
      id: `aud-init-2`,
      timestamp: '2026-12-19T06:00:05Z',
      eventType: 'analysis_completed',
      actor: 'Deterministic Evidence Engine',
      summary: `Completed baseline execution-gap analysis: ${findings.length} finding(s) detected and ${proposals.length} human-approval proposal(s) prepared.`,
      sourceReferences: findings.map((f) => f.id),
      outcome: 'warning',
    },
  ];

  return {
    version: 1,
    mode: 'fixture',
    lastSyncedAt: nowIso,
    lastAnalyzedAt: '2026-12-19T06:00:05Z',
    lastAnalysisEngine: 'deterministic',
    lastAnalysisNote:
      'Deterministic checks completed on labeled demonstration fixtures. Trigger "Run AI Analysis" to add Gemini semantic reasoning when configured.',
    projects: FIXTURE_PROJECTS,
    decisions: FIXTURE_DECISIONS,
    issues,
    findings,
    proposals,
    approvals: [],
    executions: [],
    verifications: [],
    auditTrail: initialAudit,
    feedbackCount: 0,
  };
}

function readEnvelope(): PersistedEnvelope {
  if (memoryEnvelope) {
    return memoryEnvelope;
  }

  try {
    assertSafePath(DATA_FILE);
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as PersistedEnvelope;
      if (parsed && parsed.workspace && Array.isArray(parsed.feedbacks)) {
        memoryEnvelope = parsed;
        return memoryEnvelope;
      } else {
        throw new Error('Invalid workspace format');
      }
    }
  } catch {
    throw new Error('Workspace unavailable. Preserve state.json and check file access and JSON integrity.')
  }

  memoryEnvelope = {
    workspace: buildInitialFixtureWorkspace(),
    feedbacks: [],
  };
  persistEnvelope(memoryEnvelope);
  return memoryEnvelope;
}

function persistEnvelope(envelope: PersistedEnvelope): void {
  memoryEnvelope = envelope;
  try {
    assertSafePath(DATA_FILE);
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = path.resolve(DATA_DIR, `state.${crypto.randomUUID()}.tmp`);
    assertSafePath(tmpFile);
    fs.writeFileSync(tmpFile, JSON.stringify(envelope, null, 2), 'utf8');
    fs.renameSync(tmpFile, DATA_FILE);
  } catch {
    // Keep operating cleanly in memory if the container filesystem is ephemeral/read-only
  }
}

export function getWorkspaceState(): WorkspaceState {
  const env = readEnvelope();
  return {
    ...env.workspace,
    feedbackCount: env.feedbacks.length,
  };
}

export function updateWorkspaceState(
  updater: (current: WorkspaceState) => WorkspaceState
): WorkspaceState {
  const env = readEnvelope();
  const nextWorkspace = updater(structuredClone(env.workspace));
  nextWorkspace.version = env.workspace.version + 1;
  nextWorkspace.feedbackCount = env.feedbacks.length;
  persistEnvelope({
    workspace: nextWorkspace,
    feedbacks: env.feedbacks,
  });
  return nextWorkspace;
}

export function resetWorkspaceState(): WorkspaceState {
  const env = readEnvelope();
  const fresh = buildInitialFixtureWorkspace();
  fresh.auditTrail.unshift({
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    timestamp: new Date().toISOString(),
    eventType: 'workspace_reset',
    actor: 'Workspace Operator',
    summary: 'Reset workspace back to clean baseline demonstration fixtures.',
    sourceReferences: [],
    outcome: 'info',
  });
  fresh.feedbackCount = env.feedbacks.length;
  persistEnvelope({
    workspace: fresh,
    feedbacks: env.feedbacks,
  });
  return fresh;
}

export function appendAuditEvent(
  state: WorkspaceState,
  event: Omit<AuditEvent, 'id' | 'timestamp'>
): void {
  state.auditTrail.unshift({
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    timestamp: new Date().toISOString(),
    ...event,
  });
}

export function getFeedbackByIdempotencyKey(key: string): FeedbackSubmission | undefined {
  const env = readEnvelope();
  return env.feedbacks.find((f) => f.idempotencyKey === key);
}

export function saveFeedbackSubmission(submission: FeedbackSubmission): void {
  const env = readEnvelope();
  const updatedFeedbacks = [submission, ...env.feedbacks];
  const nextWorkspace = structuredClone(env.workspace);
  nextWorkspace.feedbackCount = updatedFeedbacks.length;
  appendAuditEvent(nextWorkspace, {
    eventType: 'feedback_recorded',
    actor: submission.username,
    summary: `Feedback ${submission.referenceId} (${submission.category}, ${submission.wordCount} words) recorded with delivery status: ${submission.deliveryStatus}.`,
    sourceReferences: [submission.referenceId],
    outcome: submission.deliveryStatus === 'failed' ? 'error' : 'info',
  });
  persistEnvelope({
    workspace: nextWorkspace,
    feedbacks: updatedFeedbacks,
  });
}

export function listFeedbackSummaries(): Array<{
  referenceId: string;
  category: string;
  wordCount: number;
  deliveryStatus: string;
  createdAt: string;
}> {
  const env = readEnvelope();
  return env.feedbacks.map((f) => ({
    referenceId: f.referenceId,
    category: f.category,
    wordCount: f.wordCount,
    deliveryStatus: f.deliveryStatus,
    createdAt: f.createdAt,
  }));
}

export function getConfigStatus(): ConfigStatus {
  const baseUrl = process.env.ATLASSIAN_BASE_URL?.trim() || '';
  const email = process.env.ATLASSIAN_EMAIL?.trim() || '';
  const token = process.env.ATLASSIAN_API_TOKEN?.trim() || '';
  let host: string | null = null;
  if (baseUrl) {
    try {
      const parsed = new URL(baseUrl);
      if (parsed.protocol === 'https:' && parsed.hostname.endsWith('.atlassian.net')) {
        host = parsed.hostname;
      }
    } catch {
      host = null;
    }
  }

  return {
    atlassianConfigured: Boolean(host && email && token),
    atlassianBaseUrlHost: host,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    emailProviderConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
    emailDestination: process.env.FEEDBACK_TO_EMAIL?.trim() || 'badalsahu200ns@gmail.com',
    teamworkGraphStatus: 'unavailable_requires_forge_tenant',
    rovoStatus: 'blueprint_ready_requires_forge_deploy',
    mcpStatus: 'blueprint_ready_requires_forge_deploy',
  };
}


