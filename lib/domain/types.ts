export type DataSourceMode = 'fixture' | 'live_atlassian';

export type EpistemicCategory =
  | 'observed_fact'
  | 'confirmed_relationship'
  | 'ai_interpretation'
  | 'unknown';

export type DecisionStatus = 'Approved' | 'Proposed' | 'Superseded' | 'Deprecated';

export type FindingType =
  | 'contradiction'
  | 'superseded_implementation'
  | 'missing_implementation'
  | 'unassigned_commitment'
  | 'blocked_priority';

export type Severity = 'Critical' | 'High' | 'Medium' | 'Low';

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export type ProposalStatus =
  | 'pending_review'
  | 'approved'
  | 'rejected'
  | 'executing'
  | 'verified'
  | 'verification_failed'
  | 'stale_conflict';

export type VerificationStatus = 'pending' | 'verified' | 'failed' | 'not_applicable';

export type FeedbackCategory =
  | 'General Feedback'
  | 'Bug Report'
  | 'Feature Request'
  | 'Safety Concern'
  | 'Collaboration'
  | 'Other';

export interface DecisionSource {
  id: string;
  system: 'confluence' | 'jira' | 'manual_fixture';
  documentId: string;
  title: string;
  spaceKey: string;
  url: string;
  excerpt: string;
  lastModified: string;
  isFixture: boolean;
}

export interface Project {
  id: string;
  key: string;
  name: string;
  lead: string;
  url?: string;
}

export interface Decision {
  id: string;
  code: string;
  title: string;
  description: string;
  decisionDate: string;
  owner: string;
  status: DecisionStatus;
  mandatoryRequirement: string;
  requiredTerms: string[];
  prohibitedTerms: string[];
  source: DecisionSource;
  relatedProjectKeys: string[];
  relatedIssueKeys: string[];
  supersededById?: string;
  supersedesId?: string;
  dependencies: string[];
  evidenceFacts: string[];
  unknowns: string[];
  confidence: ConfidenceLevel;
  createdAt: string;
}

export interface IssueReference {
  id: string;
  key: string;
  projectKey: string;
  summary: string;
  description: string;
  status: string;
  priority: 'Highest' | 'High' | 'Medium' | 'Low';
  assignee: string | null;
  url: string;
  labels: string[];
  blockedBy: string[];
  updatedAt: string;
  revisionHash: string;
  isFixture: boolean;
}

export interface Evidence {
  id: string;
  sourceSystem: 'confluence' | 'jira';
  sourceId: string;
  sourceTitle: string;
  sourceUrl: string;
  excerpt: string;
  category: EpistemicCategory;
  capturedAt: string;
}

export interface Finding {
  id: string;
  title: string;
  type: FindingType;
  severity: Severity;
  decisionId: string;
  decisionCode: string;
  decisionSourceId: string;
  affectedIssueKey: string | null;
  evidence: Evidence[];
  observedFacts: string[];
  confirmedRelationships: string[];
  aiInterpretations: string[];
  unknowns: string[];
  explanation: string;
  recommendedCorrection: string;
  confidence: ConfidenceLevel;
  confidenceRationale: string;
  detectedAt: string;
  verificationStatus: VerificationStatus;
  analysisEngine: 'deterministic' | 'gemini_with_deterministic_checks';
}

export interface Proposal {
  id: string;
  findingId: string;
  decisionId: string;
  decisionCode: string;
  targetIssueKey: string;
  targetField: 'description' | 'assignee_note' | 'create_issue_draft';
  actionSummary: string;
  originalValue: string;
  proposedValue: string;
  expectedOutcome: string;
  limitations: string[];
  expectedRevisionHash: string;
  status: ProposalStatus;
  createdAt: string;
  updatedAt: string;
  idempotencyKey: string;
}

export interface Approval {
  id: string;
  proposalId: string;
  decision: 'APPROVE' | 'REJECT';
  actorName: string;
  actorRole: string;
  reason: string;
  approvedAt: string;
  consumed: boolean;
  consumedAt?: string;
}

export interface Execution {
  id: string;
  proposalId: string;
  approvalId: string;
  targetIssueKey: string;
  mode: DataSourceMode;
  httpStatus?: number;
  executedAt: string;
  status: 'succeeded' | 'failed' | 'blocked_stale' | 'blocked_duplicate';
  errorMessage?: string;
  beforeHash: string;
  afterHash?: string;
}

export interface Verification {
  id: string;
  executionId: string;
  proposalId: string;
  findingId: string;
  decisionId: string;
  targetIssueKey: string;
  verifiedAt: string;
  status: 'verified' | 'failed';
  intendedCondition: string;
  observedStateAfterRefetch: string;
  contradictionCleared: boolean;
  requiredTermsPresent: boolean;
  prohibitedTermsAbsent: boolean;
  evidence: Evidence[];
  summary: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  eventType:
    | 'context_synced'
    | 'analysis_completed'
    | 'proposal_generated'
    | 'approval_granted'
    | 'approval_rejected'
    | 'execution_blocked'
    | 'execution_completed'
    | 'execution_failed'
    | 'verification_passed'
    | 'verification_failed'
    | 'feedback_recorded'
    | 'workspace_reset';
  actor: string;
  summary: string;
  decisionId?: string;
  findingId?: string;
  proposalId?: string;
  issueKey?: string;
  sourceReferences: string[];
  outcome: 'info' | 'approved' | 'rejected' | 'verified' | 'warning' | 'error';
}

export interface FeedbackSubmission {
  id: string;
  referenceId: string;
  username: string;
  email: string;
  phone?: string;
  category: FeedbackCategory;
  message: string;
  wordCount: number;
  deliveryStatus: 'accepted' | 'delivered' | 'queued_no_provider' | 'failed';
  deliveryProvider?: 'resend' | 'none';
  deliveryDetail: string;
  idempotencyKey: string;
  createdAt: string;
}

export interface ConfigStatus {
  atlassianConfigured: boolean;
  atlassianBaseUrlHost: string | null;
  geminiConfigured: boolean;
  emailProviderConfigured: boolean;
  emailDestination: string;
  teamworkGraphStatus: 'unavailable_requires_forge_tenant';
  rovoStatus: 'blueprint_ready_requires_forge_deploy';
  mcpStatus: 'blueprint_ready_requires_forge_deploy';
}

export interface WorkspaceState {
  version: number;
  mode: DataSourceMode;
  lastSyncedAt: string | null;
  lastAnalyzedAt: string | null;
  lastAnalysisEngine: 'deterministic' | 'gemini_with_deterministic_checks' | null;
  lastAnalysisNote: string | null;
  projects: Project[];
  decisions: Decision[];
  issues: IssueReference[];
  findings: Finding[];
  proposals: Proposal[];
  approvals: Approval[];
  executions: Execution[];
  verifications: Verification[];
  auditTrail: AuditEvent[];
  feedbackCount: number;
}

