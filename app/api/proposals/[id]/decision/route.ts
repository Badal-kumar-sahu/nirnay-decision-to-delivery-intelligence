import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  appendAuditEvent,
  getConfigStatus,
  getWorkspaceState,
  updateWorkspaceState,
} from '@/lib/server/store';

const ApprovalDecisionSchema = z.object({
  decision: z.enum(['APPROVE', 'REJECT']),
  actorName: z.string().trim().min(2, 'Approver name is required.').max(80),
  actorRole: z.string().trim().min(2, 'Approver role is required.').max(80),
  reason: z.string().trim().max(500).optional().default(''),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = ApprovalDecisionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid approval input.' },
      { status: 400 }
    );
  }

  const { decision, actorName, actorRole, reason } = parsed.data;
  if (decision === 'REJECT' && reason.length < 5) {
    return NextResponse.json(
      { error: 'Please provide a brief rationale (at least 5 characters) when rejecting a proposal.' },
      { status: 400 }
    );
  }

  const current = getWorkspaceState();
  const proposal = current.proposals.find((p) => p.id === id);
  if (!proposal) {
    return NextResponse.json({ error: 'Proposal not found.' }, { status: 404 });
  }

  if (proposal.status !== 'pending_review') {
    return NextResponse.json(
      { error: `Proposal cannot be decided in status "${proposal.status}". Duplicate approval blocked.` },
      { status: 409 }
    );
  }

  // Check for stale issue state prior to approval
  const targetIssue = current.issues.find((i) => i.key === proposal.targetIssueKey);
  if (!targetIssue) {
    return NextResponse.json(
      { error: `Target Jira issue ${proposal.targetIssueKey} is no longer present in workspace context.` },
      { status: 409 }
    );
  }

  if (targetIssue.revisionHash !== proposal.expectedRevisionHash) {
    const workspace = updateWorkspaceState((state) => {
      const targetProp = state.proposals.find((p) => p.id === id);
      if (targetProp) {
        targetProp.status = 'stale_conflict';
        targetProp.updatedAt = new Date().toISOString();
      }
      appendAuditEvent(state, {
        eventType: 'execution_blocked',
        actor: `${actorName} (${actorRole})`,
        summary: `Approval blocked for ${proposal.targetIssueKey}: issue state changed since proposal creation (expected ${proposal.expectedRevisionHash}, found ${targetIssue.revisionHash}).`,
        decisionId: proposal.decisionId,
        findingId: proposal.findingId,
        proposalId: proposal.id,
        issueKey: proposal.targetIssueKey,
        sourceReferences: [proposal.id, proposal.targetIssueKey],
        outcome: 'warning',
      });
      return state;
    });
    return NextResponse.json(
      {
        error: `Stale state detected for ${proposal.targetIssueKey}. Re-run Sync Context & Analysis before approving.`,
        workspace,
      },
      { status: 409 }
    );
  }

  const nowIso = new Date().toISOString();
  const approvalId = `apr-${crypto.randomUUID().slice(0, 8)}`;

  const workspace = updateWorkspaceState((state) => {
    const targetProp = state.proposals.find((p) => p.id === id);
    if (!targetProp) return state;

    state.approvals.unshift({
      id: approvalId,
      proposalId: targetProp.id,
      decision,
      actorName,
      actorRole,
      reason:
        reason ||
        (decision === 'APPROVE'
          ? 'Reviewed supporting Confluence and Jira evidence; approved proposed alignment update.'
          : 'Rejected by reviewer.'),
      approvedAt: nowIso,
      consumed: decision === 'REJECT',
      consumedAt: decision === 'REJECT' ? nowIso : undefined,
    });

    targetProp.status = decision === 'APPROVE' ? 'approved' : 'rejected';
    targetProp.updatedAt = nowIso;

    appendAuditEvent(state, {
      eventType: decision === 'APPROVE' ? 'approval_granted' : 'approval_rejected',
      actor: `${actorName} (${actorRole})`,
      summary:
        decision === 'APPROVE'
          ? `Human approval granted (${approvalId}) for ${targetProp.targetIssueKey} update aligned to ${targetProp.decisionCode}.`
          : `Human reviewer rejected (${approvalId}) proposal for ${targetProp.targetIssueKey}. Reason: ${reason}`,
      decisionId: targetProp.decisionId,
      findingId: targetProp.findingId,
      proposalId: targetProp.id,
      issueKey: targetProp.targetIssueKey,
      sourceReferences: [approvalId, targetProp.id, targetProp.targetIssueKey],
      outcome: decision === 'APPROVE' ? 'approved' : 'rejected',
    });

    return state;
  });

  return NextResponse.json({ workspace, config: getConfigStatus(), approvalId });
}
