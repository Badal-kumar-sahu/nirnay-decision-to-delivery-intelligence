# NIRNAY • From Decision to Outcome

English review cut • 4 minutes 30 seconds • 1920 × 1080 • 30 fps

The supplied brief ends during scene 11. The last two narration sections and the closing graphics were written for this cut. Preserve the historical labels. Original live captures were unavailable. Local UI replays use the actual Forge frontend with a test bridge populated from the development report. The approval reason and Rovo answer are paraphrased. UI selections and workspace counts are illustrative. The recorded targeted scan took 585 ms for five pages and one issue, excluding UI overhead. The film avoids presenting that observation as a benchmark.

## 0:00–0:25 • The decision gap

Every software team makes important decisions. Architecture choices, security requirements, product commitments and engineering standards are documented in Confluence. But as work moves into Jira, those decisions can become disconnected from execution. Requirements drift, contradictions appear, and teams may discover the problem only after costly rework.

## 0:25–0:45 • NIRNAY overview

Introducing NIRNAY, Decision-to-Delivery Intelligence. Built on Atlassian Forge, NIRNAY connects approved decisions with engineering work, detects inconsistencies, recommends evidence-backed corrections, and helps teams verify that their work items remain aligned with organizational decisions.

## 0:45–1:05 • Workflow and review

NIRNAY transforms disconnected project information into a structured decision-to-delivery workflow. It discovers decisions, connects related work, detects execution gaps, explains the evidence, and recommends corrective actions. Every supported change requires human approval, followed by independent verification and persistent audit evidence.

## 1:05–1:30 • ADR-042

Consider a real demonstration scenario. In Confluence, architecture decision ADR-042 establishes PostgreSQL as the approved database technology. The decision contains its rationale, ownership and implementation requirements. It represents the documented architectural agreement that the engineering team is expected to follow.

## 1:30–1:50 • Historical NIR-1

However, the linked Jira issue originally instructed engineers to implement MongoDB. The work item contradicted the approved architecture decision. Without a systematic connection between decisions and execution, this inconsistency could remain unnoticed until implementation or review.

## 1:50–2:15 • Source evidence

NIRNAY scans the selected workspace, retrieves the decision and its linked Jira issue, and identifies the contradiction. Instead of producing an unexplained alert, it presents evidence from both sources, connects the finding to the original decision, and explains exactly why the implementation requirement is inconsistent.

## 2:15–2:45 • Restricted approval

NIRNAY generates a precise correction proposal, replacing MongoDB with PostgreSQL while preserving unrelated issue content. The system does not silently modify engineering work. An authorized human reviews the evidence and approves the proposed change. Only then can NIRNAY execute the restricted Jira update, with authorization, freshness and duplicate-execution safeguards.

## 2:45–3:10 • Verification and audit

After execution, NIRNAY independently retrieves the updated Jira issue and verifies the resulting description. In the demonstrated workflow, the expected and observed document hashes matched, the database contradiction disappeared, and the audit history persisted after refresh and deployment. This verifies requirement consistency, rather than claiming that the underlying source code has changed.

## 3:10–3:30 • Rovo investigation summary

NIRNAY also integrates with Atlassian Rovo. Its Decision Investigator agent helps teams investigate decision gaps through natural language, using connected evidence. In the live demonstration, Rovo examined the decision and Jira issue and confirmed their PostgreSQL alignment.

## 3:30–3:50 • Forge architecture

NIRNAY combines Forge Custom UI, permission-aware Jira and Confluence integrations, deterministic intelligence, persistent Forge storage, and a Rovo agent. Its governance layer controls supported mutations through authorization, human approval, freshness checks and independent verification, while production installations begin in read-only mode.

## 3:50–4:15 • Business value

For an engineering lead, the value is catching drift while a requirement is still easy to change. An architect can trace the decision to a specific task. A reviewer can show exactly what changed, and why. And the team can see what still needs attention. Here, the issue still needs an owner.

## 4:15–4:30 • Closing credit

One decision. One carefully reviewed change. A record that survives the next deployment. NIRNAY. From decision to outcome. Built by Badal Kumar Sahu for Atlassian Codegeist.

## Publication checks

Replace the replay with rights-cleared screen recordings where available. Open only Confluence, Jira history and current task, NIRNAY and the saved Rovo conversation. Capture the application region at 1080p 30 fps. Redact account details, addresses, private navigation, tokens and unrelated records. Keep the prior change historical. Never issue a new write for footage. Use the verified audit and labelled transcripts for missing history. If footage is unavailable, retain this as a private review copy.

Confirm speech and captions by ear. Use 48 kHz audio with headroom. Review model and font licenses and third-party marks. Get explicit permission before public YouTube upload and check playback while signed out.
