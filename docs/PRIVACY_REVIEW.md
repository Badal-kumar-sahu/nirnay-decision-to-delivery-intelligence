# Privacy and security review • 20 December 2026

**Release blocker.** Production 2.0.0 has no automated reporting cycle. The local candidate is disabled by default and needs a major scope upgrade. No protected records were reported or erased. The [published notice](https://nirnay-privacy-notice.mirroredolive2.chatgpt.site) describes the deployed handling. Preserve it until a reviewed replacement is ready.

[Atlassian Forge user privacy guidelines](https://developer.atlassian.com/platform/forge/user-privacy-guidelines/) apply to personal data kept in Forge storage. A direct account identifier is the supported identifier. The audit links it to actions and free text. Treat those records as personal data. Pseudonymous keys can remain linkable.

| Data | Location and purpose | Handling |
|---|---|---|
| Administrator, reviewer, revision, time, issue and page | Installation policy, authorization | Disable and remove identifiers on erasure. Developer-only targeting variables need separate operator review. |
| Actor, reason, timestamps, status, references and content fingerprints | Review, claim and result in KVS | Recheck source access for personal history. Remove affected history, preserve only a replay lock subject to reidentification review. |
| Hashed actor, selected project/page, counts and times | Scope and scan in KVS | Delete both for the subject. Candidate adds the scan actor for discovery. |
| Owner, assignee, account, page, description, comments | Product requests with user access, UI and optional Rovo context | No dedicated owner directory or full source archive in app storage. Review source permissions and provider records separately. |
| Feedback name, address, phone, message, category | Optional Resend transfer to operator when configured | KVS holds fingerprint, reference and processing metadata. Candidate also links the actor. Coordinate provider and mailbox requests separately. No live delivery tested. |
| Reporting queue, account, cursor, due hash, retry time | Local candidate only | Restrict to worker, clear completed subjects and expire orphan metadata before rollout. |

Report stored subjects to Atlassian through POST /app/report-accounts with report:personal-data. Exclude unknown. Use oldest applicable updatedAt, at most 90 accounts, default seven days, respect Cycle-Period and Retry-After. Closed requires erasure. For updated, erase stale data or refresh from an authorized source. No automatic audit TTL exists. Minimize collection, document purpose-specific expiry and remove unneeded records including on termination. Do not rely on uninstall as evidence of immediate removal.

For access, rectification or erasure, use the support channel in the notice. Verify the requester and tenant, enumerate policy, hashed keys, linked records, free-text mentions and optional mail, redact other subjects, provide an accessible copy, correct or delete as applicable, confirm completion and retain minimal evidence. Review administrator-held variables and third-party retention. Never solicit tokens. Manual process has not been exercised end to end.

## Before activation

1. Reconcile legacy hashed-only records and other people named in reasons. Resolve orphan keys and retention. Prove deduplication and oldest date across pages and installations without exposing tenant data.
2. Test pagination under concurrent changes, lock preservation, authorization, real cycle header units, queue recovery, rate limits, timing under load and deletion during uninstall. Current hourly worker is gated to one approved installation and can stall on an unfamiliar interval. Confirm live API routing and monitor failures. Do not enable on the preserved demonstration.
3. Validate using disposable data, review new consent, obtain rollout approval and publish revised disclosures before activation. Proposed wording follows.

> NIRNAY links scan and feedback status records to your Atlassian account. To keep personal data current, it periodically sends account identifiers and record timestamps to Atlassian. It queues affected records for removal when Atlassian reports a closed or changed account. Removal can disable the configured review policy and remove review history. A duplicate-prevention marker may remain. Contact support for access, correction or deletion, including requests about separately delivered feedback.

Production security review found server-side administrator and exact reviewer checks, user-scoped source retrieval and separate explicit execution. The read-to-write race and free-text disclosure risk remain. Static scan of bundled UI and runtime source found no matches for the development hostname, demo page number, space key, localhost, loopback or selected key patterns. This is limited static evidence.
