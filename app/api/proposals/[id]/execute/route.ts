import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { verifyUpdatedIssue, withRevisionHash } from '@/lib/domain/engine';
import {
  fetchSingleJiraIssueLive,
  updateJiraIssueDescriptionLive,
} from '@/lib/server/atlassian';
import {
  appendAuditEvent,
  getConfigStatus,
  getWorkspaceState,
  updateWorkspaceState,
} from '@/lib/server/store';

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const current = getWorkspaceState();

  const proposal = current.proposals.find((p) => p.id === id);
  if (!proposal) {
    return NextResponse.json({ error: 'Proposal not found.' }, { status: 404 });
  }

  // Enforce Stage E Human Approval Authority strictly on server
  const approval = current.approvals.find(
    (a) => a.proposalId === proposal.id && a.decision === 'APPROVE'
  );
  if (!approval) {
    return NextResponse.json(
      { error: 'Execution denied: explicit human approval is required before modifying Jira issues.' },
      { status: 403 }
    );
  }

  if (approval.consumed || proposal.status === 'verified' || proposal.status === 'verification_failed') {
    return NextResponse.json(
      { error: 'Execution blocked: approval has already been consumed (duplicate execution prevented).' },
      { status: 409 }
    );
  }

  const decision = current.decisions.find((d) => d.id === proposal.decisionId);
  if (!decision) {
    return NextResponse.json({ error: 'Linked decision not found.' }, { status: 404 });
  }

  const nowIso = new Date().toISOString();
  const executionId = `exec-${crypto.randomUUID().slice(0, 8)}`;

  if (current.mode === 'live_atlassian') {
    try {
      // Recheck latest live Jira issue before mutating (stale-state protection)
      const latestLive = await fetchSingleJiraIssueLive(proposal.targetIssueKey);
      if (latestLive.revisionHash !== proposal.expectedRevisionHash) {
        const workspace = updateWorkspaceState((state) => {
          const targetProp = state.proposals.find((p) => p.id === id);
          if (targetProp) {
            targetProp.status = 'stale_conflict';
            targetProp.updatedAt = nowIso;
          }
          state.executions.unshift({
            id: executionId,
            proposalId: proposal.id,
            approvalId: approval.id,
            targetIssueKey: proposal.targetIssueKey,
            mode: 'live_atlassian',
            executedAt: nowIso,
            status: 'blocked_stale',
            beforeHash: latestLive.revisionHash,
            errorMessage: `Expected revision ${proposal.expectedRevisionHash}, found ${latestLive.revisionHash}.`,
          });
          appendAuditEvent(state, {
            eventType: 'execution_blocked',
            actor: approval.actorName,
            summary: `Live execution blocked on ${proposal.targetIssueKey} due to stale Jira state.`,
            decisionId: proposal.decisionId,
            findingId: proposal.findingId,
            proposalId: proposal.id,
            issueKey: proposal.targetIssueKey,
            sourceReferences: [executionId, proposal.targetIssueKey],
            outcome: 'warning',
          });
          return state;
        });
        return NextResponse.json(
          { error: 'Target Jira issue changed since proposal was created. Re-sync required.', workspace },
          { status: 409 }
        );
      }

      // 1. Execute approved update
      const updateRes = await updateJiraIssueDescriptionLive(
        proposal.targetIssueKey,
        proposal.proposedValue
      );

      // 2. Independent re-fetch (HTTP 200 alone is NEVER proof of resolution)
      const refetchedIssue = await fetchSingleJiraIssueLive(proposal.targetIssueKey);
      const verification = verifyUpdatedIssue({
        decision,
        refetchedIssue,
        proposal,
        executionId,
        nowIso,
      });

      const workspace = updateWorkspaceState((state) => {
        const targetProp = state.proposals.find((p) => p.id === id);
        const targetApproval = state.approvals.find((a) => a.id === approval.id);
        const targetIssueIdx = state.issues.findIndex((i) => i.key === proposal.targetIssueKey);
        const targetFinding = state.findings.find((f) => f.id === proposal.findingId);

        if (targetApproval) {
          targetApproval.consumed = true;
          targetApproval.consumedAt = nowIso;
        }
        if (targetProp) {
          targetProp.status = verification.status === 'verified' ? 'verified' : 'verification_failed';
          targetProp.updatedAt = nowIso;
        }
        if (targetIssueIdx >= 0) {
          state.issues[targetIssueIdx] = refetchedIssue;
        }
        if (targetFinding) {
          targetFinding.verificationStatus = verification.status;
        }

        state.executions.unshift({
          id: executionId,
          proposalId: proposal.id,
          approvalId: approval.id,
          targetIssueKey: proposal.targetIssueKey,
          mode: 'live_atlassian',
          httpStatus: updateRes.httpStatus,
          executedAt: nowIso,
          status: 'succeeded',
          beforeHash: latestLive.revisionHash,
          afterHash: refetchedIssue.revisionHash,
        });
        state.verifications.unshift(verification);

        appendAuditEvent(state, {
          eventType: 'execution_completed',
          actor: approval.actorName,
          summary: `Executed live Jira update on ${proposal.targetIssueKey} (HTTP ${updateRes.httpStatus}) using approval ${approval.id}.`,
          decisionId: proposal.decisionId,
          findingId: proposal.findingId,
          proposalId: proposal.id,
          issueKey: proposal.targetIssueKey,
          sourceReferences: [executionId, approval.id, proposal.targetIssueKey],
          outcome: 'info',
        });
        appendAuditEvent(state, {
          eventType: verification.status === 'verified' ? 'verification_passed' : 'verification_failed',
          actor: 'Independent Verification Engine',
          summary: verification.summary,
          decisionId: proposal.decisionId,
          findingId: proposal.findingId,
          proposalId: proposal.id,
          issueKey: proposal.targetIssueKey,
          sourceReferences: [verification.id, executionId, proposal.targetIssueKey],
          outcome: verification.status === 'verified' ? 'verified' : 'error',
        });
        return state;
      });

      return NextResponse.json({ workspace, config: getConfigStatus(), verification });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Live Jira execution failed.';
      updateWorkspaceState((state) => {
        state.executions.unshift({
          id: executionId,
          proposalId: proposal.id,
          approvalId: approval.id,
          targetIssueKey: proposal.targetIssueKey,
          mode: 'live_atlassian',
          executedAt: nowIso,
          status: 'failed',
          errorMessage: errMsg,
          beforeHash: proposal.expectedRevisionHash,
        });
        appendAuditEvent(state, {
          eventType: 'execution_failed',
          actor: approval.actorName,
          summary: `Live Jira execution failed for ${proposal.targetIssueKey}: ${errMsg}`,
          decisionId: proposal.decisionId,
          findingId: proposal.findingId,
          proposalId: proposal.id,
          issueKey: proposal.targetIssueKey,
          sourceReferences: [executionId, proposal.targetIssueKey],
          outcome: 'error',
        });
        return state;
      });
      return NextResponse.json({ error: errMsg }, { status: 502 });
    }
  }

  // Demonstration Fixture Execution + Independent Store Re-fetch Verification
  const fixtureIssue = current.issues.find((i) => i.key === proposal.targetIssueKey);
  if (!fixtureIssue) {
    return NextResponse.json({ error: 'Fixture target issue not found.' }, { status: 404 });
  }

  if (fixtureIssue.revisionHash !== proposal.expectedRevisionHash) {
    const workspace = updateWorkspaceState((state) => {
      const targetProp = state.proposals.find((p) => p.id === id);
      if (targetProp) {
        targetProp.status = 'stale_conflict';
        targetProp.updatedAt = nowIso;
      }
      state.executions.unshift({
        id: executionId,
        proposalId: proposal.id,
        approvalId: approval.id,
        targetIssueKey: proposal.targetIssueKey,
        mode: 'fixture',
        executedAt: nowIso,
        status: 'blocked_stale',
        beforeHash: fixtureIssue.revisionHash,
        errorMessage: `Fixture state changed (expected ${proposal.expectedRevisionHash}, found ${fixtureIssue.revisionHash}).`,
      });
      appendAuditEvent(state, {
        eventType: 'execution_blocked',
        actor: approval.actorName,
        summary: `Blocked fixture execution for ${proposal.targetIssueKey} due to stale state hash.`,
        decisionId: proposal.decisionId,
        findingId: proposal.findingId,
        proposalId: proposal.id,
        issueKey: proposal.targetIssueKey,
        sourceReferences: [executionId, proposal.targetIssueKey],
        outcome: 'warning',
      });
      return state;
    });
    return NextResponse.json(
      { error: 'Stale issue state detected; re-sync required.', workspace },
      { status: 409 }
    );
  }

  const updatedIssue = withRevisionHash({
    ...fixtureIssue,
    description: proposal.proposedValue,
    updatedAt: nowIso,
  });

  // First persist execution write
  updateWorkspaceState((state) => {
    const targetApproval = state.approvals.find((a) => a.id === approval.id);
    const targetIssueIdx = state.issues.findIndex((i) => i.key === proposal.targetIssueKey);
    if (targetApproval) {
      targetApproval.consumed = true;
      targetApproval.consumedAt = nowIso;
    }
    if (targetIssueIdx >= 0) {
      state.issues[targetIssueIdx] = updatedIssue;
    }
    state.executions.unshift({
      id: executionId,
      proposalId: proposal.id,
      approvalId: approval.id,
      targetIssueKey: proposal.targetIssueKey,
      mode: 'fixture',
      httpStatus: 204,
      executedAt: nowIso,
      status: 'succeeded',
      beforeHash: fixtureIssue.revisionHash,
      afterHash: updatedIssue.revisionHash,
    });
    appendAuditEvent(state, {
      eventType: 'execution_completed',
      actor: approval.actorName,
      summary: `Executed approved update on fixture issue ${proposal.targetIssueKey} (approval ${approval.id}).`,
      decisionId: proposal.decisionId,
      findingId: proposal.findingId,
      proposalId: proposal.id,
      issueKey: proposal.targetIssueKey,
      sourceReferences: [executionId, approval.id, proposal.targetIssueKey],
      outcome: 'info',
    });
    return state;
  });

  // Second step: independently re-read persisted store before declaring resolution
  const persistedAfterWrite = getWorkspaceState();
  const refetchedIssue = persistedAfterWrite.issues.find(
    (i) => i.key === proposal.targetIssueKey
  );
  if (!refetchedIssue) {
    return NextResponse.json(
      { error: 'Verification failed: updated issue could not be re-fetched.' },
      { status: 500 }
    );
  }

  const verification = verifyUpdatedIssue({
    decision,
    refetchedIssue,
    proposal,
    executionId,
    nowIso,
  });

  const finalWorkspace = updateWorkspaceState((state) => {
    const targetProp = state.proposals.find((p) => p.id === id);
    const targetFinding = state.findings.find((f) => f.id === proposal.findingId);
    if (targetProp) {
      targetProp.status = verification.status === 'verified' ? 'verified' : 'verification_failed';
      targetProp.updatedAt = nowIso;
    }
    if (targetFinding) {
      targetFinding.verificationStatus = verification.status;
    }
    state.verifications.unshift(verification);
    appendAuditEvent(state, {
      eventType: verification.status === 'verified' ? 'verification_passed' : 'verification_failed',
      actor: 'Independent Verification Engine',
      summary: verification.summary,
      decisionId: proposal.decisionId,
      findingId: proposal.findingId,
      proposalId: proposal.id,
      issueKey: proposal.targetIssueKey,
      sourceReferences: [verification.id, executionId, proposal.targetIssueKey],
      outcome: verification.status === 'verified' ? 'verified' : 'error',
    });
    return state;
  });

  return NextResponse.json({
    workspace: finalWorkspace,
    config: getConfigStatus(),
    verification,
  });
}
