'use client';

import { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import type { Decision, WorkspaceState } from '@/lib/domain/types';
import { confidenceTextClass, safeExternalHref } from '../helpers';

interface DecisionsViewProps {
  workspace: WorkspaceState;
  onInspectIssueFinding: (decisionId: string) => void;
}

export default function DecisionsView({
  workspace,
  onInspectIssueFinding,
}: DecisionsViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [ownerFilter, setOwnerFilter] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string>(workspace.decisions[0]?.id ?? '');

  const owners = useMemo(
    () => Array.from(new Set(workspace.decisions.map((d) => d.owner))).sort(),
    [workspace.decisions]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return workspace.decisions.filter((d) => {
      if (statusFilter !== 'All' && d.status !== statusFilter) return false;
      if (ownerFilter !== 'All' && d.owner !== ownerFilter) return false;
      if (!q) return true;
      return (
        d.code.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.owner.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q)
      );
    });
  }, [workspace.decisions, query, statusFilter, ownerFilter]);

  const selected: Decision | undefined =
    filtered.find((d) => d.id === selectedId) ?? filtered[0] ?? undefined;

  const relatedIssues = selected
    ? workspace.issues.filter((i) => selected.relatedIssueKeys.includes(i.key))
    : [];
  const supersededBy = selected?.supersededById
    ? workspace.decisions.find((d) => d.id === selected.supersededById)
    : undefined;
  const supersedes = selected?.supersedesId
    ? workspace.decisions.find((d) => d.id === selected.supersedesId)
    : undefined;
  const externalUrl = selected ? safeExternalHref(selected.source.url) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-[#0B1220]">Decision Explorer</h1>
        <p className="text-sm text-slate-600">
          Search architectural and compliance decisions extracted from Confluence, inspect evidence
          excerpts, and trace linked Jira work.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by code, title, owner, or description..."
            aria-label="Search decisions"
            className="w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md" role="group" aria-label="Filter by status">
            {['All', 'Approved', 'Superseded', 'Proposed'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === status
                    ? 'bg-white text-[#0B1220] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            aria-label="Filter by owner"
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27]"
          >
            <option value="All">All owners</option>
            {owners.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Split view */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-lg border border-slate-200 bg-white divide-y divide-slate-200 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No decisions match your current filters.
            </div>
          ) : (
            filtered.map((d) => {
              const isSelected = selected?.id === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedId(d.id)}
                  className={`w-full text-left px-5 py-4 transition-colors ${
                    isSelected ? 'bg-[#FFF7ED]' : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  <p className="text-xs text-slate-500">
                    <span className="font-mono font-semibold text-[#0B1220]">{d.code}</span>
                    <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                    <span className={d.status === 'Superseded' ? 'text-slate-500' : 'text-[#15803D] font-medium'}>
                      {d.status}
                    </span>
                    <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                    <span className="tabular-nums">{d.decisionDate}</span>
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#0B1220] leading-snug">{d.title}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Owner: {d.owner}
                    <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                    {d.relatedIssueKeys.length} linked issue(s)
                  </p>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-7 rounded-lg border border-slate-200 bg-white">
          {!selected ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Select a decision to inspect evidence and linked execution work.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              <div className="p-6">
                <p className="text-xs text-slate-500 mb-1.5">
                  <span className="font-mono font-semibold text-[#0B1220]">{selected.code}</span>
                  <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                  <span>{selected.status}</span>
                  <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                  <span>Owner: {selected.owner}</span>
                  <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                  <span className={confidenceTextClass(selected.confidence)}>
                    Confidence: {selected.confidence}
                  </span>
                </p>
                <h2 className="text-xl font-semibold text-[#0B1220]">{selected.title}</h2>
                <p className="mt-3 text-sm text-slate-700 leading-relaxed">{selected.description}</p>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
                  {externalUrl ? (
                    <a
                      href={externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-[#C25A18] hover:text-[#9F4610]"
                    >
                      Open Confluence document
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-slate-500">
                      Source: {selected.source.title} (Space {selected.source.spaceKey} · Fixture)
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onInspectIssueFinding(selected.id)}
                    className="font-medium text-[#0B1220] underline underline-offset-4 hover:text-[#C25A18]"
                  >
                    View related findings
                  </button>
                </div>
              </div>

              {/* Lineage */}
              {(supersededBy || supersedes) && (
                <div className="px-6 py-4 bg-slate-50 text-xs text-slate-700 space-y-1">
                  {supersedes && (
                    <p>
                      <strong className="font-semibold text-[#0B1220]">Supersedes:</strong>{' '}
                      <span className="font-mono">{supersedes.code}</span> — {supersedes.title}
                    </p>
                  )}
                  {supersededBy && (
                    <p>
                      <strong className="font-semibold text-[#B45309]">Superseded by:</strong>{' '}
                      <span className="font-mono">{supersededBy.code}</span> — {supersededBy.title}
                    </p>
                  )}
                </div>
              )}

              {/* Source Excerpt & Facts */}
              <div className="p-6 space-y-5">
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 mb-2">
                    Observed Source Excerpt (Confluence Page {selected.source.documentId})
                  </h3>
                  <blockquote className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-md p-4 leading-relaxed">
                    {selected.source.excerpt}
                  </blockquote>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 mb-2">Extracted Facts</h3>
                    <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                      {selected.evidenceFacts.map((fact) => (
                        <li key={fact}>{fact}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 mb-2">Unknowns & Limits</h3>
                    {selected.unknowns.length === 0 ? (
                      <p className="text-sm text-slate-500">No material unknowns recorded.</p>
                    ) : (
                      <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-4">
                        {selected.unknowns.map((u) => (
                          <li key={u}>{u}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>

              {/* Related Jira Issues */}
              <div className="p-6">
                <h3 className="text-xs font-semibold text-slate-500 mb-3">
                  Related Jira Issues ({relatedIssues.length})
                </h3>
                {relatedIssues.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    No linked Jira implementation tickets discovered in synced context.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                    {relatedIssues.map((issue) => (
                      <div key={issue.key} className="p-4 flex flex-col gap-1">
                        <p className="text-xs text-slate-500">
                          <span className="font-mono font-semibold text-[#0B1220]">{issue.key}</span>
                          <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                          <span>{issue.status}</span>
                          <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                          <span>Assignee: {issue.assignee ?? 'Unassigned'}</span>
                        </p>
                        <p className="text-sm font-medium text-[#0B1220]">{issue.summary}</p>
                        <p className="text-xs text-slate-600 mt-1 line-clamp-2">{issue.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
