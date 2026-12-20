'use client';

import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Finding, WorkspaceState } from '@/lib/domain/types';
import {
  confidenceTextClass,
  formatShortTimestamp,
  severityTextClass,
  verificationStatusText,
} from '../helpers';

interface FindingsViewProps {
  workspace: WorkspaceState;
  initialFindingId?: string;
  onOpenProposal: (proposalId: string) => void;
}

export default function FindingsView({
  workspace,
  initialFindingId,
  onOpenProposal,
}: FindingsViewProps) {
  const [severityFilter, setSeverityFilter] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string>(
    initialFindingId ?? workspace.findings[0]?.id ?? ''
  );

  const filtered = useMemo(() => {
    return workspace.findings.filter((f) =>
      severityFilter === 'All' ? true : f.severity === severityFilter
    );
  }, [workspace.findings, severityFilter]);

  const selected: Finding | undefined =
    filtered.find((f) => f.id === selectedId) ?? filtered[0] ?? undefined;

  const linkedProposal = selected
    ? workspace.proposals.find((p) => p.findingId === selected.id)
    : undefined;

  const confluenceEvidence = selected?.evidence.find((e) => e.sourceSystem === 'confluence');
  const jiraEvidence = selected?.evidence.find((e) => e.sourceSystem === 'jira');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0B1220]">
            Execution Intelligence
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Compare source evidence side-by-side. Observed facts, confirmed relationships, AI
            interpretations, and unknowns are always separated.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md shrink-0" role="group" aria-label="Filter findings by severity">
          {['All', 'Critical', 'High', 'Medium'].map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setSeverityFilter(level)}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                severityFilter === level
                  ? 'bg-white text-[#0B1220] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-lg border border-slate-200 bg-white divide-y divide-slate-200 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No findings match this severity filter.
            </div>
          ) : (
            filtered.map((finding) => {
              const ver = verificationStatusText(finding.verificationStatus);
              const isSelected = selected?.id === finding.id;
              return (
                <button
                  key={finding.id}
                  type="button"
                  onClick={() => setSelectedId(finding.id)}
                  className={`w-full text-left px-5 py-4 transition-colors ${
                    isSelected ? 'bg-[#FFF7ED]' : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  <p className="text-xs text-slate-500">
                    <span className={severityTextClass(finding.severity)}>{finding.severity}</span>
                    <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                    <span className="font-mono">{finding.decisionCode}</span>
                    {finding.affectedIssueKey && (
                      <>
                        <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                        <span className="font-mono">{finding.affectedIssueKey}</span>
                      </>
                    )}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#0B1220] leading-snug">
                    {finding.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    <span className={ver.className}>{ver.label}</span>
                    <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                    <span>Confidence: {finding.confidence}</span>
                  </p>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-7 rounded-lg border border-slate-200 bg-white">
          {!selected ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Select a finding to inspect evidence comparison and recommendations.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              <div className="p-6">
                <p className="text-xs text-slate-500 mb-1.5">
                  <span className={severityTextClass(selected.severity)}>{selected.severity}</span>
                  <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                  <span className="font-mono">{selected.id}</span>
                  <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                  <span className={confidenceTextClass(selected.confidence)}>
                    Confidence: {selected.confidence}
                  </span>
                  <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatShortTimestamp(selected.detectedAt)}</span>
                </p>
                <h2 className="text-xl font-semibold text-[#0B1220]">{selected.title}</h2>
                <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">{selected.explanation}</p>
                <p className="mt-2 text-xs text-slate-500">
                  Confidence basis: {selected.confidenceRationale}
                </p>
              </div>

              {/* Side-by-side evidence comparison */}
              <div className="p-6">
                <h3 className="text-xs font-semibold text-slate-500 mb-3">
                  Traceable Source Evidence Comparison
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-semibold text-[#0B1220] mb-1">
                      Confluence Decision ({selected.decisionCode})
                    </p>
                    <p className="text-xs text-slate-500 mb-2">
                      {confluenceEvidence?.sourceTitle ?? 'Missing Confluence source'}
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {confluenceEvidence?.excerpt ?? 'No excerpt available.'}
                    </p>
                  </div>
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-semibold text-[#0B1220] mb-1">
                      Jira Issue ({selected.affectedIssueKey ?? 'None linked'})
                    </p>
                    <p className="text-xs text-slate-500 mb-2">
                      {jiraEvidence?.sourceTitle ?? 'No linked Jira issue found'}
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {jiraEvidence?.excerpt ?? 'No Jira evidence captured because no linked issue exists.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Epistemic separation */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 mb-2">Observed Facts</h3>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                    {selected.observedFacts.map((fact) => (
                      <li key={fact}>{fact}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 mb-2">Unknowns & Limits</h3>
                  <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-4">
                    {selected.unknowns.map((u) => (
                      <li key={u}>{u}</li>
                    ))}
                  </ul>
                </div>
                {selected.aiInterpretations.length > 0 && (
                  <div className="md:col-span-2 pt-3 border-t border-slate-200">
                    <h3 className="text-xs font-semibold text-[#C25A18] mb-2">
                      AI-Generated Interpretation (Not Confirmed Fact)
                    </h3>
                    <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                      {selected.aiInterpretations.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Recommended correction */}
              <div className="p-6 bg-slate-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 mb-1">
                    Recommended Correction
                  </h3>
                  <p className="text-sm text-[#0B1220] leading-relaxed">
                    {selected.recommendedCorrection}
                  </p>
                </div>
                {linkedProposal && (
                  <button
                    type="button"
                    onClick={() => onOpenProposal(linkedProposal.id)}
                    className="inline-flex items-center gap-2 rounded-md bg-[#D96B27] px-4 py-2 text-sm font-medium text-white hover:bg-[#C25A18] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220]"
                  >
                    Open Proposal
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
