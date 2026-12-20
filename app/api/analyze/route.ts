import { NextResponse } from 'next/server';
import { detectExecutionGaps } from '@/lib/domain/engine';
import { enrichFindingsWithGemini } from '@/lib/server/gemini';
import {
  appendAuditEvent,
  getConfigStatus,
  getWorkspaceState,
  updateWorkspaceState,
} from '@/lib/server/store';

export async function POST() {
  const current = getWorkspaceState();
  const nowIso = new Date().toISOString();

  // Preserve status of already-verified or rejected proposals for the same finding/issue hash
  const existingById = new Map(current.proposals.map((p) => [p.id, p]));
  const { findings, proposals } = detectExecutionGaps(
    current.decisions,
    current.issues,
    nowIso
  );

  const mergedProposals = proposals.map((prop) => {
    const existing = existingById.get(prop.id);
    if (existing && existing.expectedRevisionHash === prop.expectedRevisionHash) {
      return existing;
    }
    return prop;
  });

  const aiResult = await enrichFindingsWithGemini({
    decisions: current.decisions,
    issues: current.issues,
    findings,
  });

  const enrichedFindings = findings.map((finding) => {
    const aiItem = aiResult.interpretations.get(finding.id);
    if (!aiItem) return finding;
    return {
      ...finding,
      analysisEngine: 'gemini_with_deterministic_checks' as const,
      aiInterpretations: [
        aiItem.semanticSummary,
        `Potential delivery impact: ${aiItem.businessImpact}`,
      ],
      unknowns: Array.from(new Set([...finding.unknowns, ...aiItem.additionalUnknowns])),
    };
  });

  const workspace = updateWorkspaceState((state) => {
    state.lastAnalyzedAt = nowIso;
    state.lastAnalysisEngine = aiResult.usedGemini
      ? 'gemini_with_deterministic_checks'
      : 'deterministic';
    state.lastAnalysisNote = aiResult.note;
    state.findings = enrichedFindings;
    state.proposals = mergedProposals;
    appendAuditEvent(state, {
      eventType: 'analysis_completed',
      actor: aiResult.usedGemini
        ? 'Gemini + Deterministic Evidence Engine'
        : 'Deterministic Evidence Engine',
      summary: `${aiResult.usedGemini ? 'Gemini-enriched' : 'Deterministic'} analysis completed: ${enrichedFindings.length} finding(s), ${mergedProposals.length} proposal(s). ${aiResult.note}`,
      sourceReferences: enrichedFindings.map((f) => f.id),
      outcome: 'info',
    });
    return state;
  });

  return NextResponse.json({ workspace, config: getConfigStatus(), aiResult: { usedGemini: aiResult.usedGemini, note: aiResult.note } });
}
