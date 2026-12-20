import crypto from 'node:crypto';
import type {
  ConfidenceLevel,
  Decision,
  Evidence,
  Finding,
  IssueReference,
  Proposal,
  Verification,
} from './types';

export const MAX_FEEDBACK_WORDS = 1000;

export function computeRevisionHash(input: {
  key: string;
  summary: string;
  description: string;
  status: string;
  assignee: string | null;
}): string {
  const payload = JSON.stringify({
    key: input.key,
    summary: input.summary,
    description: input.description,
    status: input.status,
    assignee: input.assignee ?? null,
  });
  return crypto.createHash('sha256').update(payload).digest('hex').slice(0, 16);
}

export function withRevisionHash(
  issue: Omit<IssueReference, 'revisionHash'>
): IssueReference {
  return {
    ...issue,
    revisionHash: computeRevisionHash(issue),
  };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function findMatchedTerms(text: string, terms: string[]): string[] {
  const lower = text.toLowerCase();
  return terms.filter((term) => term.trim().length > 0 && lower.includes(term.toLowerCase()));
}

export function assessConfidence(params: {
  hasBothSources: boolean;
  hasDirectProhibitedTermMatch: boolean;
  missingRequiredTerms: boolean;
  hasExplicitUnknowns: boolean;
}): { level: ConfidenceLevel; rationale: string } {
  if (params.hasBothSources && params.hasDirectProhibitedTermMatch) {
    return {
      level: 'High',
      rationale:
        'Direct lexical conflict verified across both the Confluence decision text and the linked Jira issue description.',
    };
  }
  if (params.hasBothSources && params.missingRequiredTerms && !params.hasExplicitUnknowns) {
    return {
      level: 'Medium',
      rationale:
        'Both records were inspected; required terminology is absent from the Jira description, though semantic wording may differ.',
    };
  }
  if (!params.hasBothSources) {
    return {
      level: 'Medium',
      rationale:
        'Confluence decision exists without a confirmed Jira issue link; related work could exist under an unlinked project or repository.',
    };
  }
  return {
    level: 'Low',
    rationale:
      'Insufficient or ambiguous source evidence; human review is required before taking corrective action.',
  };
}

function buildProposedCorrection(decision: Decision, issue: IssueReference): string {
  const baseDesc = issue.description.trim();
  if (decision.code === 'ADR-042') {
    return [
      baseDesc
        .replace(/MongoDB Atlas cluster/gi, 'PostgreSQL 16 primary database instance')
        .replace(/Mongoose schema adapters/gi, 'PostgreSQL SQL migrations and transactional repository adapters'),
      '',
      `[NIRNAY Alignment Note — ${decision.code}]: Updated to enforce mandatory PostgreSQL 16 persistence with ACID transactions and row-level security. MongoDB is prohibited for core transactional session and billing records.`,
    ].join('\n');
  }
  if (decision.code === 'ADR-047') {
    return [
      baseDesc
        .replace(/5-second REST polling loop using setInterval polling/gi, 'Server-Sent Events (SSE) subscription with exponential reconnect backoff')
        .replace(/as described in ADR-019/gi, 'per ADR-047 (superseding ADR-019)'),
      '',
      `[NIRNAY Alignment Note — ${decision.code}]: Replaced superseded REST polling requirement with Server-Sent Events (SSE) to align with ADR-047.`,
    ].join('\n');
  }

  return [
    baseDesc,
    '',
    `[NIRNAY Alignment Note — ${decision.code}]: Align implementation strictly with approved decision requirement: ${decision.mandatoryRequirement}`,
  ].join('\n');
}

export function detectExecutionGaps(
  decisions: Decision[],
  issues: IssueReference[],
  nowIso: string = new Date().toISOString()
): { findings: Finding[]; proposals: Proposal[] } {
  const issueMap = new Map<string, IssueReference>();
  for (const issue of issues) {
    issueMap.set(issue.key, issue);
  }

  const findings: Finding[] = [];
  const proposals: Proposal[] = [];

  for (const decision of decisions) {
    if (decision.status !== 'Approved') continue;

    // Case 1: Decision has zero connected implementation issues
    if (decision.relatedIssueKeys.length === 0) {
      const confidence = assessConfidence({
        hasBothSources: false,
        hasDirectProhibitedTermMatch: false,
        missingRequiredTerms: false,
        hasExplicitUnknowns: true,
      });
      const findingId = `fnd-${decision.id}-missing-work`;
      const decisionEvidence: Evidence = {
        id: `ev-${decision.id}-doc`,
        sourceSystem: 'confluence',
        sourceId: decision.source.documentId,
        sourceTitle: decision.source.title,
        sourceUrl: decision.source.url,
        excerpt: decision.source.excerpt,
        category: 'observed_fact',
        capturedAt: nowIso,
      };
      findings.push({
        id: findingId,
        title: `${decision.code} has no linked Jira implementation issues`,
        type: 'missing_implementation',
        severity: 'Medium',
        decisionId: decision.id,
        decisionCode: decision.code,
        decisionSourceId: decision.source.id,
        affectedIssueKey: null,
        evidence: [decisionEvidence],
        observedFacts: [
          `Confluence decision ${decision.code} (${decision.source.title}) is Approved.`,
          `Zero Jira issues in synced projects reference ${decision.code} or link back to this decision.`,
        ],
        confirmedRelationships: [],
        aiInterpretations: [],
        unknowns: [
          ...decision.unknowns,
          'Work may exist in an external system or a Jira project outside current permissions.',
        ],
        explanation:
          'An approved organizational decision has no connected Jira implementation record in the discovered workspace context, creating risk of missed delivery commitments.',
        recommendedCorrection: `Confirm ownership with ${decision.owner} and create or link tracked Jira implementation tickets under project ${decision.relatedProjectKeys.join(', ') || 'appropriate project'}.`,
        confidence: confidence.level,
        confidenceRationale: confidence.rationale,
        detectedAt: nowIso,
        verificationStatus: 'not_applicable',
        analysisEngine: 'deterministic',
      });
      continue;
    }

    for (const issueKey of decision.relatedIssueKeys) {
      const issue = issueMap.get(issueKey);
      if (!issue) continue;

      const combinedIssueText = `${issue.summary}\n${issue.description}`;
      const matchedProhibited = findMatchedTerms(combinedIssueText, decision.prohibitedTerms);
      const matchedRequired = findMatchedTerms(combinedIssueText, decision.requiredTerms);
      const isSupersededFollow =
        Boolean(decision.supersedesId) &&
        (matchedProhibited.length > 0 ||
          combinedIssueText.toLowerCase().includes('adr-019'));

      const decisionEvidence: Evidence = {
        id: `ev-${decision.id}-${issue.key}-doc`,
        sourceSystem: 'confluence',
        sourceId: decision.source.documentId,
        sourceTitle: decision.source.title,
        sourceUrl: decision.source.url,
        excerpt: decision.source.excerpt,
        category: 'observed_fact',
        capturedAt: nowIso,
      };
      const issueEvidence: Evidence = {
        id: `ev-${decision.id}-${issue.key}-jira`,
        sourceSystem: 'jira',
        sourceId: issue.key,
        sourceTitle: `${issue.key}: ${issue.summary}`,
        sourceUrl: issue.url,
        excerpt: issue.description,
        category: 'observed_fact',
        capturedAt: nowIso,
      };

      // Case 2: Direct contradiction or superseded decision followed
      if (matchedProhibited.length > 0) {
        const findingId = `fnd-${decision.id}-${issue.key.toLowerCase()}`;
        const confidence = assessConfidence({
          hasBothSources: true,
          hasDirectProhibitedTermMatch: true,
          missingRequiredTerms: matchedRequired.length === 0,
          hasExplicitUnknowns: decision.unknowns.length > 0,
        });
        const proposedValue = buildProposedCorrection(decision, issue);

        findings.push({
          id: findingId,
          title: isSupersededFollow
            ? `${issue.key} still implements superseded approach prohibited by ${decision.code}`
            : `${issue.key} conflicts with approved decision ${decision.code}`,
          type: isSupersededFollow ? 'superseded_implementation' : 'contradiction',
          severity: isSupersededFollow ? 'High' : 'Critical',
          decisionId: decision.id,
          decisionCode: decision.code,
          decisionSourceId: decision.source.id,
          affectedIssueKey: issue.key,
          evidence: [decisionEvidence, issueEvidence],
          observedFacts: [
            `Approved decision ${decision.code} mandates: "${decision.mandatoryRequirement}"`,
            `Jira issue ${issue.key} (status: ${issue.status}) contains conflicting term(s): ${matchedProhibited.join(', ')}.`,
            matchedRequired.length === 0
              ? `Jira issue ${issue.key} does not reference required term(s): ${decision.requiredTerms.join(', ')}.`
              : `Jira issue ${issue.key} references required term(s): ${matchedRequired.join(', ')}.`,
          ],
          confirmedRelationships: [
            `Decision ${decision.code} links to project ${issue.projectKey} and issue ${issue.key}.`,
          ],
          aiInterpretations: [],
          unknowns: [
            ...decision.unknowns,
            'Any unrecorded verbal agreement or pull-request changes outside Jira descriptions are not visible here.',
          ],
          explanation: isSupersededFollow
            ? `${issue.key} references a superseded architecture approach (${matchedProhibited.join(', ')}) instead of the approved replacement defined in ${decision.code}.`
            : `${issue.key} specifies prohibited technology (${matchedProhibited.join(', ')}) that directly contradicts the approved requirement in ${decision.code}.`,
          recommendedCorrection: `Update ${issue.key} description to replace ${matchedProhibited.join(', ')} references with ${decision.requiredTerms[0] ?? 'the approved standard'} and cite ${decision.code}.`,
          confidence: confidence.level,
          confidenceRationale: confidence.rationale,
          detectedAt: nowIso,
          verificationStatus: 'pending',
          analysisEngine: 'deterministic',
        });

        proposals.push({
          id: `prop-${decision.id}-${issue.key.toLowerCase()}`,
          findingId,
          decisionId: decision.id,
          decisionCode: decision.code,
          targetIssueKey: issue.key,
          targetField: 'description',
          actionSummary: `Update ${issue.key} description to align with ${decision.code}`,
          originalValue: issue.description,
          proposedValue,
          expectedOutcome: `Jira issue ${issue.key} removes conflicting ${matchedProhibited.join(', ')} language and explicitly records ${decision.requiredTerms[0] ?? 'approved requirement'} requirements from ${decision.code}.`,
          limitations: [
            'Updating the Jira ticket description does not modify code repositories, infrastructure provisioning, or open pull requests.',
            'Requires explicit human approval and a live re-fetch verification after execution.',
          ],
          expectedRevisionHash: issue.revisionHash,
          status: 'pending_review',
          createdAt: nowIso,
          updatedAt: nowIso,
          idempotencyKey: `idem-${decision.id}-${issue.key}-${issue.revisionHash}`,
        });
        continue;
      }

      // Case 3: Unassigned or blocked priority commitment
      if (!issue.assignee || issue.status === 'Blocked' || issue.blockedBy.length > 0) {
        const findingId = `fnd-${decision.id}-${issue.key.toLowerCase()}-owner`;
        const isUnassigned = !issue.assignee;
        findings.push({
          id: findingId,
          title: `${issue.key} is ${isUnassigned ? 'unassigned' : 'assigned'} and ${issue.status.toLowerCase()} for approved ${decision.code}`,
          type: isUnassigned ? 'unassigned_commitment' : 'blocked_priority',
          severity: 'High',
          decisionId: decision.id,
          decisionCode: decision.code,
          decisionSourceId: decision.source.id,
          affectedIssueKey: issue.key,
          evidence: [decisionEvidence, issueEvidence],
          observedFacts: [
            `Approved decision ${decision.code} depends on delivery of ${issue.key}.`,
            isUnassigned
              ? `Jira issue ${issue.key} currently has no assignee.`
              : `Jira issue ${issue.key} is assigned to ${issue.assignee}.`,
            issue.blockedBy.length > 0
              ? `Jira issue ${issue.key} reports blocker(s): ${issue.blockedBy.join(', ')}.`
              : `Jira issue ${issue.key} status is "${issue.status}".`,
          ],
          confirmedRelationships: [
            `Decision ${decision.code} directly references ${issue.key}.`,
          ],
          aiInterpretations: [],
          unknowns: [
            'Current blocker resolution ETA is not present in the synced Jira metadata.',
          ],
          explanation: `An approved compliance or engineering decision (${decision.code}) lacks an active, unblocked execution owner in Jira.`,
          recommendedCorrection: `Assign an accountable owner to ${issue.key} and record blocker resolution ownership (${issue.blockedBy.join(', ') || 'status triage'}).`,
          confidence: 'High',
          confidenceRationale:
            'Assignee nullability and Blocked status fields are deterministic metadata directly read from Jira.',
          detectedAt: nowIso,
          verificationStatus: 'pending',
          analysisEngine: 'deterministic',
        });

        proposals.push({
          id: `prop-${decision.id}-${issue.key.toLowerCase()}-owner`,
          findingId,
          decisionId: decision.id,
          decisionCode: decision.code,
          targetIssueKey: issue.key,
          targetField: 'assignee_note',
          actionSummary: `Append ownership & blocker escalation note to ${issue.key}`,
          originalValue: issue.description,
          proposedValue: `${issue.description.trim()}\n\n[NIRNAY Governance Note — ${decision.code}]: Escalated to decision owner ${decision.owner} because this commitment is ${isUnassigned ? 'unassigned' : 'blocked'}${issue.blockedBy.length ? ` by ${issue.blockedBy.join(', ')}` : ''}.`,
          expectedOutcome: `${issue.key} records explicit escalation context linked to ${decision.code} so delivery owners can clear blockers before the target window.`,
          limitations: [
            'Escalation note does not automatically assign a Jira user account or resolve external blocker tickets.',
          ],
          expectedRevisionHash: issue.revisionHash,
          status: 'pending_review',
          createdAt: nowIso,
          updatedAt: nowIso,
          idempotencyKey: `idem-${decision.id}-${issue.key}-${issue.revisionHash}`,
        });
      }
    }
  }

  // Sort findings by severity
  const rank: Record<Finding['severity'], number> = {
    Critical: 0,
    High: 1,
    Medium: 2,
    Low: 3,
  };
  findings.sort((a, b) => rank[a.severity] - rank[b.severity]);

  return { findings, proposals };
}

export function verifyUpdatedIssue(params: {
  decision: Decision;
  refetchedIssue: IssueReference;
  proposal: Proposal;
  executionId: string;
  nowIso?: string;
}): Verification {
  const nowIso = params.nowIso ?? new Date().toISOString();
  const text = `${params.refetchedIssue.summary}\n${params.refetchedIssue.description}`;
  const lower = text.toLowerCase();

  const remainingProhibited = findMatchedTerms(text, params.decision.prohibitedTerms);
  const foundRequired = findMatchedTerms(text, params.decision.requiredTerms);

  // Special care: if an alignment note literally mentions "MongoDB is prohibited", exclude that negative prohibition clause when checking active specification contradictions.
  const sanitizedForContradiction = lower.replace(/mongodb is prohibited[^.\n]*/gi, '');
  const activeProhibited = findMatchedTerms(
    sanitizedForContradiction,
    params.decision.prohibitedTerms
  );

  const requiredTermsPresent =
    params.decision.requiredTerms.length === 0 || foundRequired.length > 0;
  const prohibitedTermsAbsent =
    params.decision.prohibitedTerms.length === 0 || activeProhibited.length === 0;
  const notePresent = lower.includes(`[nirnay alignment note — ${params.decision.code.toLowerCase()}]`) ||
    lower.includes(`[nirnay governance note — ${params.decision.code.toLowerCase()}]`);

  const matchesProposal = params.refetchedIssue.key === params.proposal.targetIssueKey &&
    params.decision.id === params.proposal.decisionId &&
    params.refetchedIssue.description === params.proposal.proposedValue;
  const passed = matchesProposal && (
    params.proposal.targetField === 'assignee_note'
      ? notePresent
      : requiredTermsPresent && prohibitedTermsAbsent);

  const evidence: Evidence[] = [
    {
      id: `ev-ver-${params.executionId}-jira`,
      sourceSystem: 'jira',
      sourceId: params.refetchedIssue.key,
      sourceTitle: `Re-fetched ${params.refetchedIssue.key} (hash ${params.refetchedIssue.revisionHash})`,
      sourceUrl: params.refetchedIssue.url,
      excerpt: params.refetchedIssue.description,
      category: 'observed_fact',
      capturedAt: nowIso,
    },
    {
      id: `ev-ver-${params.executionId}-doc`,
      sourceSystem: 'confluence',
      sourceId: params.decision.source.documentId,
      sourceTitle: params.decision.source.title,
      sourceUrl: params.decision.source.url,
      excerpt: params.decision.source.excerpt,
      category: 'confirmed_relationship',
      capturedAt: nowIso,
    },
  ];

  return {
    id: `ver-${params.executionId}`,
    executionId: params.executionId,
    proposalId: params.proposal.id,
    findingId: params.proposal.findingId,
    decisionId: params.decision.id,
    targetIssueKey: params.refetchedIssue.key,
    verifiedAt: nowIso,
    status: passed ? 'verified' : 'failed',
    intendedCondition:
      params.proposal.targetField === 'assignee_note'
        ? `Governance escalation note referencing ${params.decision.code} persisted in ${params.refetchedIssue.key}.`
        : `Required terms (${params.decision.requiredTerms.join(', ')}) present and prohibited active specifications (${params.decision.prohibitedTerms.join(', ') || 'none'}) removed from ${params.refetchedIssue.key}.`,
    observedStateAfterRefetch: passed
      ? `Independent re-fetch confirmed ${params.refetchedIssue.key} now matches ${params.decision.code} (hash ${params.refetchedIssue.revisionHash}).`
      : `Independent re-fetch detected mismatch on ${params.refetchedIssue.key}: remaining prohibited=${activeProhibited.join(', ') || 'none'}, required present=${requiredTermsPresent}.`,
    contradictionCleared: prohibitedTermsAbsent,
    requiredTermsPresent,
    prohibitedTermsAbsent,
    evidence,
    summary: passed
      ? `Verified resolution: ${params.refetchedIssue.key} matches approved decision ${params.decision.code} upon independent re-fetch.${remainingProhibited.length > 0 && activeProhibited.length === 0 ? ' Only explicit prohibition disclaimer retained.' : ''}`
      : `Verification failed: re-fetched state of ${params.refetchedIssue.key} does not satisfy ${params.decision.code}. Manual inspection required.`,
  };
}

export function extractDecisionsFromConfluenceText(params: {
  pageId: string;
  title: string;
  spaceKey: string;
  url: string;
  plainText: string;
  lastModified: string;
}): Decision | null {
  const clean = params.plainText.trim();
  if (!clean) return null;

  const isDecisionLike =
    /\b(adr[- ]?\d+|decision|approved|mandatory|must use|superseded|sec[- ]?\d+)\b/i.test(
      `${params.title} ${clean}`
    );
  if (!isDecisionLike) return null;

  const codeMatch = params.title.match(/\b(ADR|SEC|RFC|DEC)[- ]?\d+\b/i);
  const code = codeMatch ? codeMatch[0].toUpperCase().replace(/\s+/g, '-') : `CONF-${params.pageId.slice(-4)}`;
  const status = /\bsuperseded\b/i.test(clean)
    ? 'Superseded'
    : /\bapproved\b/i.test(clean)
      ? 'Approved'
      : 'Proposed';

  const requiredTerms: string[] = [];
  const prohibitedTerms: string[] = [];
  if (/\bpostgresql|postgres\b/i.test(clean)) requiredTerms.push('postgresql');
  if (/\bmongodb\b/i.test(clean) && /\b(prohibit|avoid|not use|replace|instead of)\b/i.test(clean)) {
    prohibitedTerms.push('mongodb');
  }
  if (/\bsse|server-sent events\b/i.test(clean)) requiredTerms.push('sse');
  if (/\bpolling\b/i.test(clean) && /\b(supersed|remove|replace|deprecat)\b/i.test(clean)) {
    prohibitedTerms.push('polling');
  }

  return {
    id: `dec-conf-${params.pageId}`,
    code,
    title: params.title,
    description: clean.slice(0, 600),
    decisionDate: params.lastModified.slice(0, 10),
    owner: 'Confluence Author (check page history)',
    status,
    mandatoryRequirement: clean.slice(0, 220),
    requiredTerms,
    prohibitedTerms,
    source: {
      id: `src-conf-${params.pageId}`,
      system: 'confluence',
      documentId: params.pageId,
      title: params.title,
      spaceKey: params.spaceKey,
      url: params.url,
      excerpt: clean.slice(0, 320),
      lastModified: params.lastModified,
      isFixture: false,
    },
    relatedProjectKeys: [],
    relatedIssueKeys: Array.from(new Set(clean.match(/\b[A-Z]{2,8}-\d+\b/g) ?? [])),
    dependencies: [],
    evidenceFacts: [`Extracted from Confluence REST API v2 page ${params.pageId}.`],
    unknowns: ['Decision owner identity requires Confluence author lookup.'],
    confidence: 'Medium',
    createdAt: params.lastModified,
  };
}

