'use client';

import { CheckCircle2, XCircle } from 'lucide-react';
import type { WorkspaceState } from '@/lib/domain/types';
import { formatShortTimestamp } from '../helpers';

interface VerificationViewProps {
  workspace: WorkspaceState;
  onOpenApprovals: () => void;
}

export default function VerificationView({
  workspace,
  onOpenApprovals,
}: VerificationViewProps) {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-[#0B1220]">Verification</h1>
        <p className="text-sm text-slate-600 mt-1">
          An HTTP success code is never accepted as proof of resolution. Every executed update is
          independently re-fetched and evaluated against the approved decision requirement.
        </p>
      </div>

      {workspace.verifications.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center space-y-3">
          <p className="text-base font-semibold text-[#0B1220]">
            No executed updates verified yet
          </p>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Approve and execute a corrective proposal in the Approval Centre to generate an
            independent re-fetch verification record.
          </p>
          <button
            type="button"
            onClick={onOpenApprovals}
            className="mt-2 inline-flex items-center rounded-md bg-[#D96B27] px-4 py-2 text-sm font-medium text-white hover:bg-[#C25A18]"
          >
            Go to Approval Centre
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {workspace.verifications.map((ver) => {
            const decision = workspace.decisions.find((d) => d.id === ver.decisionId);
            const exec = workspace.executions.find((e) => e.id === ver.executionId);
            const passed = ver.status === 'verified';
            return (
              <article
                key={ver.id}
                className="rounded-lg border border-slate-200 bg-white overflow-hidden"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-6 py-4 border-b border-slate-200">
                  <div className="flex items-center gap-2.5">
                    {passed ? (
                      <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-[#B91C1C] shrink-0" />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-[#0B1220]">
                        {passed ? 'Verified Resolution' : 'Verification Failed'} —{' '}
                        <span className="font-mono">{ver.targetIssueKey}</span>
                        <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                        <span className="font-mono">{decision?.code ?? ver.decisionId}</span>
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {formatShortTimestamp(ver.verifiedAt)}
                        <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                        Execution {ver.executionId}
                        {exec?.httpStatus ? ` (HTTP ${exec.httpStatus})` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-slate-500">
                    {exec?.beforeHash ?? '?'} {'->'} {exec?.afterHash ?? '?'}
                  </span>
                </div>

                <div className="p-6 space-y-4">
                  <p className="text-sm text-slate-800 font-medium">{ver.summary}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-b border-slate-200 py-3 text-xs">
                    <div>
                      <p className="text-slate-500">Contradiction Cleared</p>
                      <p
                        className={`mt-0.5 font-semibold ${
                          ver.contradictionCleared ? 'text-[#15803D]' : 'text-[#B91C1C]'
                        }`}
                      >
                        {ver.contradictionCleared ? 'Yes' : 'No'}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Required Terms Present</p>
                      <p
                        className={`mt-0.5 font-semibold ${
                          ver.requiredTermsPresent ? 'text-[#15803D]' : 'text-[#B91C1C]'
                        }`}
                      >
                        {ver.requiredTermsPresent ? 'Yes' : 'No'}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Prohibited Terms Absent</p>
                      <p
                        className={`mt-0.5 font-semibold ${
                          ver.prohibitedTermsAbsent ? 'text-[#15803D]' : 'text-[#B91C1C]'
                        }`}
                      >
                        {ver.prohibitedTermsAbsent ? 'Yes' : 'No'}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="font-semibold text-slate-600 mb-1">Intended Condition</p>
                      <p className="text-slate-700 leading-relaxed">{ver.intendedCondition}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-600 mb-1">
                        Observed State After Independent Re-fetch
                      </p>
                      <p className="text-slate-700 leading-relaxed">
                        {ver.observedStateAfterRefetch}
                      </p>
                    </div>
                  </div>
                  {ver.evidence[0] && (
                    <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-semibold text-slate-600 mb-1">
                        Captured Evidence — {ver.evidence[0].sourceTitle}
                      </p>
                      <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                        {ver.evidence[0].excerpt}
                      </pre>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
