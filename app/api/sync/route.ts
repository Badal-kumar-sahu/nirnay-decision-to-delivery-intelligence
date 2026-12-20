import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { detectExecutionGaps, withRevisionHash } from '@/lib/domain/engine';
import {
  FIXTURE_DECISIONS,
  FIXTURE_ISSUES_RAW,
  FIXTURE_PROJECTS,
} from '@/lib/domain/fixtures';
import { fetchLiveAtlassianContext } from '@/lib/server/atlassian';
import { appendAuditEvent, getConfigStatus, updateWorkspaceState } from '@/lib/server/store';

const SyncBodySchema = z.object({
  mode: z.enum(['auto', 'live_atlassian', 'fixture']).optional().default('auto'),
});

export async function POST(req: NextRequest) {
  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const parsed = SyncBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid sync request parameters.' },
      { status: 400 }
    );
  }

  const config = getConfigStatus();
  const wantsLive =
    parsed.data.mode === 'live_atlassian' ||
    (parsed.data.mode === 'auto' && config.atlassianConfigured);

  if (wantsLive) {
    try {
      const live = await fetchLiveAtlassianContext();
      const nowIso = new Date().toISOString();
      const { findings, proposals } = detectExecutionGaps(live.decisions, live.issues, nowIso);
      const workspace = updateWorkspaceState((state) => {
        state.mode = 'live_atlassian';
        state.lastSyncedAt = nowIso;
        state.lastAnalyzedAt = nowIso;
        state.lastAnalysisEngine = 'deterministic';
        state.lastAnalysisNote = `Synced ${live.decisions.length} decision document(s) from Confluence REST API v2 and ${live.issues.length} issue(s) from Jira REST API v3.`;
        state.projects = live.projects;
        state.decisions = live.decisions;
        state.issues = live.issues;
        state.findings = findings;
        state.proposals = proposals;
        state.approvals = [];
        state.executions = [];
        state.verifications = [];
        appendAuditEvent(state, {
          eventType: 'context_synced',
          actor: 'Atlassian Cloud Integration',
          summary: `Live sync succeeded from ${config.atlassianBaseUrlHost}: ${live.projects.length} project(s), ${live.decisions.length} decision(s), ${live.issues.length} issue(s).`,
          sourceReferences: live.issues.slice(0, 10).map((i) => i.key),
          outcome: 'info',
        });
        return state;
      });
      return NextResponse.json({ workspace, config });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to sync with Atlassian Cloud.';
      return NextResponse.json(
        {
          error: message,
          hint: 'Verify ATLASSIAN_BASE_URL, ATLASSIAN_EMAIL, and ATLASSIAN_API_TOKEN in Settings > Secrets, or explicitly switch to labeled Demonstration Fixtures.',
        },
        { status: 502 }
      );
    }
  }

  // Explicitly labeled Demonstration Fixture sync
  const nowIso = new Date().toISOString();
  const issues = FIXTURE_ISSUES_RAW.map(withRevisionHash);
  const { findings, proposals } = detectExecutionGaps(FIXTURE_DECISIONS, issues, nowIso);

  const workspace = updateWorkspaceState((state) => {
    state.mode = 'fixture';
    state.lastSyncedAt = nowIso;
    state.lastAnalyzedAt = nowIso;
    state.lastAnalysisEngine = 'deterministic';
    state.lastAnalysisNote = config.atlassianConfigured
      ? 'Loaded labeled demonstration fixtures by explicit selection.'
      : 'Atlassian Cloud credentials are not configured server-side. Synced labeled demonstration fixtures for end-to-end verification.';
    state.projects = FIXTURE_PROJECTS;
    state.decisions = FIXTURE_DECISIONS;
    state.issues = issues;
    state.findings = findings;
    state.proposals = proposals;
    appendAuditEvent(state, {
      eventType: 'context_synced',
      actor: 'Demonstration Fixture Loader',
      summary: `Synchronized labeled demonstration fixtures (${FIXTURE_DECISIONS.length} decisions, ${issues.length} issues) and detected ${findings.length} execution gap(s).`,
      sourceReferences: ['src-conf-4201', 'src-conf-4209', 'ENG-214', 'ENG-229', 'SEC-118'],
      outcome: 'info',
    });
    return state;
  });

  return NextResponse.json({ workspace, config });
}
