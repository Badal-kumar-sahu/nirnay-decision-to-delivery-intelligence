'use client';

import { useState } from 'react';
import { Check, Loader2, Play, ShieldCheck, X } from 'lucide-react';
import type { ConfigStatus, Proposal, WorkspaceState } from '@/lib/domain/types';
import {
  formatShortTimestamp,
  proposalStatusLabel,
  proposalStatusTextClass,
} from '../helpers';

interface ApprovalCentreViewProps {
  workspace: WorkspaceState;
  config: ConfigStatus;
  initialProposalId?: string;
  onWorkspaceUpdated: (workspace: WorkspaceState, config: ConfigStatus) => void;
  onOpenVerification: () => void;
}

export default function ApprovalCentreView({
  workspace,
  config,
  initialProposalId,
  onWorkspaceUpdated,
  onOpenVerification,
}: ApprovalCentreViewProps) {
  const [selectedId, setSelectedId] = useState<string>(
    initialProposalId ?? workspace.proposals[0]?.id ?? ''
  );
  const [actorName, setActorName] = useState('Badal Kumar Sahu');
  const [actorRole, setActorRole] = useState('Engineering Lead');
  const [reason, setReason] = useState('');
  const [busyAction, setBusyAction] = useState<'approve' | 'reject' | 'execute' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const selected: Proposal | undefined =
    workspace.proposals.find((p) => p.id === selectedId) ?? workspace.proposals[0];

  const approval = selected
    ? workspace.approvals.find((a) => a.proposalId === selected.id)
    : undefined;
  const execution = selected
    ? workspace.executions.find((e) => e.proposalId === selected.id)
    : undefined;
  const verification = selected
    ? workspace.verifications.find((v) => v.proposalId === selected.id)
    : undefined;
  const targetIssue = selected
    ? workspace.issues.find((i) => i.key === selected.targetIssueKey)
    : undefined;

  async function handleDecision(decision: 'APPROVE' | 'REJECT') {
    if (!selected) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusyAction(decision === 'APPROVE' ? 'approve' : 'reject');
    try {
      const res = await fetch(`/api/proposals/${encodeURIComponent(selected.id)}/decision`, {
        signal: AbortSignal.timeout(30000), method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, actorName, actorRole, reason }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.workspace) {
          onWorkspaceUpdated(data.workspace, config);
        }
        setErrorMsg(data.error ?? 'Failed to record approval decision.');
        return;
      }
      onWorkspaceUpdated(data.workspace, data.config ?? config);
      setReason('');
      setSuccessMsg(
        decision === 'APPROVE'
          ? `Approval ${data.approvalId} recorded. No Jira issue has been modified yet — click "Execute & Verify Update" below to proceed.`
          : `Proposal rejected (${data.approvalId}) and logged in the immutable audit trail.`
      );
    } catch {
      setErrorMsg('Network error while recording approval decision.');
    } finally {
      setBusyAction(null);
    }
  }

  async function handleExecute() {
    if (!selected) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusyAction('execute');
    try {
      const res = await fetch(`/api/proposals/${encodeURIComponent(selected.id)}/execute`, {
        signal: AbortSignal.timeout(30000), method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.workspace) {
          onWorkspaceUpdated(data.workspace, config);
        }
        setErrorMsg(data.error ?? 'Execution failed.');
        return;
      }
      onWorkspaceUpdated(data.workspace, data.config ?? config);
      setSuccessMsg(
        data.verification?.status === 'verified'
          ? `Execution completed and independently verified via re-fetch: ${selected.targetIssueKey} now aligns with ${selected.decisionCode}.`
          : `Execution finished, but independent verification did not pass. Inspect Verification view.`
      );
    } catch {
      setErrorMsg('Execution outcome unknown. Check Jira and the audit trail before retrying.');
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-[#0B1220]">Approval Centre</h1>
        <p className="text-sm text-slate-600 mt-1">
          Human authority is enforced before any Jira issue mutation. Approving a proposal and
          executing the verified update are explicit, audited steps.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 rounded-lg border border-slate-200 bg-white divide-y divide-slate-200 overflow-hidden">
          {workspace.proposals.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No corrective proposals currently queued.
            </div>
          ) : (
            workspace.proposals.map((prop) => {
              const isSelected = selected?.id === prop.id;
              return (
                <button
                  key={prop.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(prop.id);
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`w-full text-left px-5 py-4 transition-colors ${
                    isSelected ? 'bg-[#FFF7ED]' : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  <p className="text-xs text-slate-500">
                    <span className="font-mono font-semibold text-[#0B1220]">
                      {prop.targetIssueKey}
                    </span>
                    <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                    <span className="font-mono">{prop.decisionCode}</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#0B1220] leading-snug">
                    {prop.actionSummary}
                  </p>
                  <p className={`mt-1.5 text-xs ${proposalStatusTextClass(prop.status)}`}>
                    {proposalStatusLabel(prop.status)}
                  </p>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-8 rounded-lg border border-slate-200 bg-white">
          {!selected ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Select a proposal to review proposed changes and record your decision.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              <div className="p-6">
                <p className="text-xs text-slate-500 mb-1">
                  <span className={proposalStatusTextClass(selected.status)}>
                    {proposalStatusLabel(selected.status)}
                  </span>
                  <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                  <span className="font-mono">{selected.id}</span>
                  <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    Expected rev: {selected.expectedRevisionHash}
                  </span>
                  {targetIssue && (
                    <>
                      <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        Current rev: {targetIssue.revisionHash}
                      </span>
                    </>
                  )}
                </p>
                <h2 className="text-xl font-semibold text-[#0B1220]">{selected.actionSummary}</h2>
                <p className="mt-2 text-sm text-slate-600">{selected.expectedOutcome}</p>
              </div>

              {/* Diff comparison */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-slate-500 mb-2">
                    Original Jira Value ({selected.targetIssueKey})
                  </p>
                  <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                    {selected.originalValue}
                  </pre>
                </div>
                <div className="rounded-md border border-[#FDBA74] bg-[#FFF7ED] p-4">
                  <p className="text-xs font-semibold text-[#9F4610] mb-2">
                    Proposed Update ({selected.targetField})
                  </p>
                  <pre className="text-xs text-[#0B1220] whitespace-pre-wrap font-sans leading-relaxed">
                    {selected.proposedValue}
                  </pre>
                </div>
              </div>

              {/* Limitations */}
              <div className="px-6 py-4 bg-slate-50">
                <p className="text-xs font-semibold text-slate-600 mb-1.5">
                  Scope & Limitations
                </p>
                <ul className="text-xs text-slate-600 list-disc pl-4 space-y-1">
                  {selected.limitations.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                  <li>
                    Current target mode:{' '}
                    {workspace.mode === 'live_atlassian'
                      ? `Live Atlassian Cloud (${config.atlassianBaseUrlHost})`
                      : 'Labeled Demonstration Fixture (does not alter external Jira until live credentials are configured)'}
                    .
                  </li>
                </ul>
              </div>

              {/* Feedback banners */}
              {errorMsg && (
                <div className="px-6 py-3 bg-[#FEF2F2] text-sm text-[#991B1B]" role="alert">
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="px-6 py-3 bg-[#F0FDF4] text-sm text-[#166534]" role="status">
                  {successMsg}
                </div>
              )}

              {/* Action controls */}
              <div className="p-6 space-y-4">
                {selected.status === 'pending_review' && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="approver-name"
                          className="block text-xs font-medium text-slate-700 mb-1"
                        >
                          Reviewer Name
                        </label>
                        <input
                          id="approver-name"
                          type="text"
                          value={actorName}
                          onChange={(e) => setActorName(e.target.value)}
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="approver-role"
                          className="block text-xs font-medium text-slate-700 mb-1"
                        >
                          Role / Authority
                        </label>
                        <input
                          id="approver-role"
                          type="text"
                          value={actorRole}
                          onChange={(e) => setActorRole(e.target.value)}
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="approver-reason"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Decision Rationale (required when rejecting)
                      </label>
                      <textarea
                        id="approver-reason"
                        rows={2}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Record why this evidence-backed correction is approved or rejected..."
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={busyAction !== null}
                        onClick={() => handleDecision('APPROVE')}
                        className="inline-flex items-center gap-2 rounded-md bg-[#D96B27] px-4 py-2 text-sm font-medium text-white hover:bg-[#C25A18] disabled:opacity-60 transition-colors"
                      >
                        {busyAction === 'approve' ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                        Approve Proposal
                      </button>
                      <button
                        type="button"
                        disabled={busyAction !== null}
                        onClick={() => handleDecision('REJECT')}
                        className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors"
                      >
                        {busyAction === 'reject' ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <X className="w-4 h-4" />
                        )}
                        Reject Proposal
                      </button>
                    </div>
                  </>
                )}

                {selected.status === 'approved' && approval && (
                  <div className="space-y-4">
                    <div className="text-sm text-slate-700">
                      <p>
                        <strong className="font-semibold text-[#0B1220]">
                          Approval Recorded ({approval.id}):
                        </strong>{' '}
                        {approval.actorName} ({approval.actorRole}) approved on{' '}
                        <span className="tabular-nums">
                          {formatShortTimestamp(approval.approvedAt)}
                        </span>
                        .
                      </p>
                      <p className="text-xs text-slate-500 mt-1">Rationale: {approval.reason}</p>
                    </div>
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={handleExecute}
                      className="inline-flex items-center gap-2 rounded-md bg-[#0B1220] px-4 py-2 text-sm font-medium text-white hover:bg-[#1B2942] disabled:opacity-60 transition-colors"
                    >
                      {busyAction === 'execute' ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                      Execute & Independently Verify Update
                    </button>
                  </div>
                )}

                {(selected.status === 'verified' || selected.status === 'verification_failed') &&
                  approval && (
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="text-sm text-slate-700 space-y-1">
                        <p className="font-semibold text-[#0B1220] inline-flex items-center gap-2">
                          <ShieldCheck
                            className={`w-4 h-4 ${
                              selected.status === 'verified' ? 'text-[#15803D]' : 'text-[#B91C1C]'
                            }`}
                          />
                          {verification?.summary ?? 'Execution completed.'}
                        </p>
                        <p className="text-xs text-slate-500">
                          Approval {approval.id} consumed · Execution {execution?.id ?? 'N/A'} ·
                          Before hash <span className="font-mono">{execution?.beforeHash}</span> ·
                          After hash <span className="font-mono">{execution?.afterHash}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={onOpenVerification}
                        className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
                      >
                        Open Verification
                      </button>
                    </div>
                  )}

                {selected.status === 'rejected' && approval && (
                  <div className="text-sm text-slate-700">
                    <p className="font-semibold text-[#B91C1C]">
                      Proposal rejected by {approval.actorName} ({approval.actorRole})
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Reason: {approval.reason} · Recorded {formatShortTimestamp(approval.approvedAt)}
                    </p>
                  </div>
                )}

                {selected.status === 'stale_conflict' && (
                  <p className="text-sm text-[#B45309]">
                    Execution blocked because the target Jira issue changed after this proposal was
                    generated. Re-run Sync Context & Analyze to inspect fresh evidence before
                    creating a new proposal.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

