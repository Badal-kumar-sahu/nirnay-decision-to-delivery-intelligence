'use client';

import { useMemo, useState } from 'react';
import type { WorkspaceState } from '@/lib/domain/types';
import { formatShortTimestamp } from '../helpers';

interface AuditTrailViewProps {
  workspace: WorkspaceState;
}

export default function AuditTrailView({ workspace }: AuditTrailViewProps) {
  const [outcomeFilter, setOutcomeFilter] = useState<string>('All');

  const filtered = useMemo(() => {
    return workspace.auditTrail.filter((ev) =>
      outcomeFilter === 'All' ? true : ev.outcome === outcomeFilter
    );
  }, [workspace.auditTrail, outcomeFilter]);

  function outcomeStyle(outcome: string): string {
    switch (outcome) {
      case 'verified':
      case 'approved':
        return 'text-[#15803D] font-semibold';
      case 'rejected':
      case 'error':
        return 'text-[#B91C1C] font-semibold';
      case 'warning':
        return 'text-[#B45309] font-semibold';
      default:
        return 'text-slate-600 font-medium';
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0B1220]">Audit Trail</h1>
          <p className="text-sm text-slate-600 mt-1">
            Append-only operational ledger recording discovery runs, analyses, human approvals,
            executions, verifications, and feedback references.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md" role="group" aria-label="Filter audit trail by outcome">
          {['All', 'approved', 'verified', 'warning', 'rejected', 'error'].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setOutcomeFilter(item)}
              className={`px-2.5 py-1 text-xs font-medium rounded capitalize transition-colors whitespace-nowrap shrink-0 ${
                outcomeFilter === item
                  ? 'bg-white text-[#0B1220] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4">Event</th>
              <th className="py-3 px-4">Actor</th>
              <th className="py-3 px-4">Outcome</th>
              <th className="py-3 px-4">Summary & References</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500">
                  No audit events match this filter.
                </td>
              </tr>
            ) : (
              filtered.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-50/70 align-top">
                  <td className="py-3 px-4 text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
                    {formatShortTimestamp(ev.timestamp)}
                  </td>
                  <td className="py-3 px-4 text-xs font-mono text-[#0B1220] whitespace-nowrap">
                    {ev.eventType.replace(/_/g, ' ')}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">
                    {ev.actor}
                  </td>
                  <td className={`py-3 px-4 text-xs capitalize whitespace-nowrap ${outcomeStyle(ev.outcome)}`}>
                    {ev.outcome}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-700 leading-relaxed">
                    <p>{ev.summary}</p>
                    {ev.sourceReferences.length > 0 && (
                      <p className="mt-1 font-mono text-[11px] text-slate-500">
                        Refs: {ev.sourceReferences.slice(0, 6).join(' · ')}
                      </p>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
