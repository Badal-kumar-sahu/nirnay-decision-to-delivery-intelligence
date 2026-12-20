'use client';

import { ArrowRight, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import type { WorkspaceState } from '@/lib/domain/types';
import { formatShortTimestamp, severityTextClass } from '../helpers';

export type NavSection =
  | 'overview'
  | 'decisions'
  | 'findings'
  | 'approvals'
  | 'verification'
  | 'audit'
  | 'forge';

interface OverviewViewProps {
  workspace: WorkspaceState;
  onNavigate: (section: NavSection, targetId?: string) => void;
}

export default function OverviewView({ workspace, onNavigate }: OverviewViewProps) {
  const activeDecisions = workspace.decisions.filter((d) => d.status === 'Approved').length;
  const openFindings = workspace.findings.filter((f) => f.verificationStatus !== 'verified').length;
  const criticalFindings = workspace.findings.filter(
    (f) => f.severity === 'Critical' && f.verificationStatus !== 'verified'
  ).length;
  const pendingApprovals = workspace.proposals.filter((p) => p.status === 'pending_review').length;
  const readyToExecute = workspace.proposals.filter((p) => p.status === 'approved').length;
  const verifiedCount = workspace.verifications.filter((v) => v.status === 'verified').length;

  // Signature traceability spotlight: prioritize ADR-042 -> ENG-214 or first finding
  const primaryFinding =
    workspace.findings.find((f) => f.decisionCode === 'ADR-042') ?? workspace.findings[0] ?? null;
  const primaryDecision = primaryFinding
    ? workspace.decisions.find((d) => d.id === primaryFinding.decisionId) ?? null
    : null;
  const primaryProposal = primaryFinding
    ? workspace.proposals.find((p) => p.findingId === primaryFinding.id) ?? null
    : null;
  const primaryApproval = primaryProposal
    ? workspace.approvals.find((a) => a.proposalId === primaryProposal.id) ?? null
    : null;
  const primaryVerification = primaryProposal
    ? workspace.verifications.find((v) => v.proposalId === primaryProposal.id) ?? null
    : null;

  const chainSteps = primaryFinding
    ? [
        {
          label: 'Original decision',
          detail: primaryDecision ? `${primaryDecision.code} · ${primaryDecision.owner}` : primaryFinding.decisionCode,
          complete: true,
        },
        {
          label: 'Connected work',
          detail: primaryFinding.affectedIssueKey ?? 'No linked issue',
          complete: Boolean(primaryFinding.affectedIssueKey),
        },
        {
          label: 'Inconsistency & evidence',
          detail: `${primaryFinding.severity} · ${primaryFinding.evidence.length} source record(s)`,
          complete: true,
        },
        {
          label: 'Human approval',
          detail: primaryApproval
            ? `${primaryApproval.decision === 'APPROVE' ? 'Approved' : 'Rejected'} by ${primaryApproval.actorName}`
            : 'Awaiting review',
          complete: Boolean(primaryApproval && primaryApproval.decision === 'APPROVE'),
        },
        {
          label: 'Verified outcome',
          detail: primaryVerification
            ? primaryVerification.status === 'verified'
              ? 'Re-fetch verified'
              : 'Verification failed'
            : 'Not yet executed',
          complete: primaryVerification?.status === 'verified',
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      {/* Core headline */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#C25A18] mb-2">
            Decision-to-Delivery Intelligence
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B1220]">
            Connect approved decisions to verified engineering execution
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Every important Confluence decision should carry an accountable owner, linked Jira work,
            traceable evidence when specifications drift, explicit human approval, and independent
            re-fetch verification.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('findings')}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
          >
            Inspect Findings
          </button>
          <button
            type="button"
            onClick={() => onNavigate('approvals')}
            className="inline-flex items-center gap-2 rounded-md bg-[#D96B27] px-4 py-2 text-sm font-medium text-white hover:bg-[#C25A18] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220]"
          >
            Open Approval Centre
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Metrics grid — single elevation, hairline divided */}
      <section
        aria-label="Workspace metrics"
        className="grid grid-cols-2 lg:grid-cols-5 border border-slate-200 bg-white divide-y lg:divide-y-0 lg:divide-x divide-slate-200 rounded-lg overflow-hidden"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Active Decisions</p>
          <p className="mt-2 text-3xl font-semibold text-[#0B1220] tabular-nums">{activeDecisions}</p>
          <p className="mt-1 text-xs text-slate-500">Approved in Confluence</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Open Execution Gaps</p>
          <p className="mt-2 text-3xl font-semibold text-[#0B1220] tabular-nums">{openFindings}</p>
          <p className="mt-1 text-xs text-slate-500">Awaiting verified closure</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Critical Findings</p>
          <p
            className={`mt-2 text-3xl font-semibold tabular-nums ${
              criticalFindings > 0 ? 'text-[#B91C1C]' : 'text-[#15803D]'
            }`}
          >
            {criticalFindings}
          </p>
          <p className="mt-1 text-xs text-slate-500">Direct spec contradictions</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Pending Approvals</p>
          <p className="mt-2 text-3xl font-semibold text-[#C25A18] tabular-nums">
            {pendingApprovals}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {readyToExecute > 0 ? `${readyToExecute} approved, awaiting run` : 'Human sign-off required'}
          </p>
        </div>
        <div className="p-5 col-span-2 lg:col-span-1">
          <p className="text-xs font-medium text-slate-500">Verified Resolutions</p>
          <p className="mt-2 text-3xl font-semibold text-[#15803D] tabular-nums">{verifiedCount}</p>
          <p className="mt-1 text-xs text-slate-500">Confirmed via re-fetch</p>
        </div>
      </section>

      {/* Flagship Decision-to-Delivery Traceability Chain */}
      {primaryFinding && (
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-6 py-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-[#0B1220]">
                Decision-to-Delivery Traceability Chain
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {primaryFinding.decisionCode}
                <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                {primaryFinding.affectedIssueKey ?? 'Unlinked'}
                <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                <span className={severityTextClass(primaryFinding.severity)}>
                  {primaryFinding.severity}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                primaryProposal
                  ? onNavigate('approvals', primaryProposal.id)
                  : onNavigate('findings', primaryFinding.id)
              }
              className="text-sm font-medium text-[#C25A18] hover:text-[#9F4610] transition-colors whitespace-nowrap shrink-0"
            >
              {primaryVerification?.status === 'verified'
                ? 'View verification record'
                : primaryApproval?.decision === 'APPROVE'
                  ? 'Execute & verify update'
                  : 'Review evidence & approve'}
              {' ->'}
            </button>
          </div>

          <div className="p-6">
            <p className="text-sm font-medium text-[#0B1220] mb-5">{primaryFinding.title}</p>
            <ol className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {chainSteps.map((step, index) => (
                <li
                  key={step.label}
                  className="flex flex-col justify-between pt-3 border-t-2 border-slate-200"
                  style={{ borderTopColor: step.complete ? '#15803D' : '#D96B27' }}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                      <span className="font-mono tabular-nums">0{index + 1}</span>
                      {step.complete ? (
                        <CheckCircle2 className="w-4 h-4 text-[#15803D]" aria-label="Completed" />
                      ) : (
                        <Clock className="w-4 h-4 text-[#C25A18]" aria-label="Pending" />
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[#0B1220]">{step.label}</p>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Lower two-column operational split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Priority Findings Snapshot */}
        <section className="lg:col-span-7 rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-[#0B1220]">Active Execution Gaps</h2>
            <button
              type="button"
              onClick={() => onNavigate('findings')}
              className="text-xs font-medium text-[#C25A18] hover:text-[#9F4610] whitespace-nowrap shrink-0"
            >
              View all ({workspace.findings.length})
            </button>
          </div>
          {workspace.findings.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-600">No execution gaps detected in current context.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {workspace.findings.slice(0, 5).map((finding) => (
                <button
                  key={finding.id}
                  type="button"
                  onClick={() => onNavigate('findings', finding.id)}
                  className="w-full text-left px-6 py-4 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0B1220] truncate">{finding.title}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      <span className={severityTextClass(finding.severity)}>{finding.severity}</span>
                      <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                      <span className="font-mono">{finding.decisionCode}</span>
                      {finding.affectedIssueKey && (
                        <>
                          <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                          <span className="font-mono">{finding.affectedIssueKey}</span>
                        </>
                      )}
                      <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                      <span>Confidence: {finding.confidence}</span>
                    </p>
                  </div>
                  <span
                    className={`text-xs whitespace-nowrap shrink-0 ${
                      finding.verificationStatus === 'verified'
                        ? 'text-[#15803D] font-semibold'
                        : 'text-slate-600'
                    }`}
                  >
                    {finding.verificationStatus === 'verified' ? 'Verified' : 'Inspect'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Recent Audit Activity */}
        <section className="lg:col-span-5 rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-[#0B1220]">Recent Activity</h2>
            <button
              type="button"
              onClick={() => onNavigate('audit')}
              className="text-xs font-medium text-[#C25A18] hover:text-[#9F4610] whitespace-nowrap shrink-0"
            >
              Audit trail
            </button>
          </div>
          <div className="divide-y divide-slate-200">
            {workspace.auditTrail.slice(0, 6).map((event) => (
              <div key={event.id} className="px-6 py-3.5">
                <p className="text-xs text-slate-500 font-mono tabular-nums">
                  {formatShortTimestamp(event.timestamp)}
                  <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                  <span className="font-sans text-slate-700 font-medium">{event.actor}</span>
                </p>
                <p className="text-sm text-slate-700 mt-1 leading-snug">{event.summary}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Analysis Engine note */}
      {workspace.lastAnalysisNote && (
        <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-5 py-3.5 text-xs text-slate-600">
          <ShieldAlert className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="font-semibold text-slate-800">Analysis note:</strong>{' '}
            {workspace.lastAnalysisNote}
          </p>
        </div>
      )}
    </div>
  );
}
