# Security

## Phase 5 • 20 December 2026

**Production deployed · 2.0.0.** Forge deployment history reports major 2 Success at 14:03:54.687 UTC. Environment inspection recorded 14:04:14.936 UTC. Development 3.3.0 remained unchanged. No NIR-1 mutation or reset. Initial installation is read-only. No production variables were configured. Deployment does not prove runtime startup. Consult docs/FINAL_CHECKLIST.md for distribution and clean-install evidence. Historical entries below describe earlier builds.

Read [production control review](RELEASE_SECURITY.md). Treat audit reasons as potentially personal information. Review [Atlassian privacy duties](https://developer.atlassian.com/platform/forge/user-privacy-guidelines/) before wider use. No automated personal data reporting or erasure process has been verified.

Loopback fixture use only. Actor fields are user input, no proof of identity. Preview routes share a file, lack tenant isolation and may call external services with server credentials. Do not configure live credentials on a shared server.
The .nirnay-data directory can retain feedback and source text indefinitely. Reset preserves feedback and replaces history. No automatic purge exists. Restrict access and obtain explicit approval before deletion. A write failure can leave changes only in memory. Require server identity, permission rechecks, atomic claims and append-only events before live execution.

## Forge 3.0.0
Forge scopes storage to the installation. Reviews are keyed by actor hash and proposal fingerprint. Claim and outcome records are shared per proposal for duplicate prevention. History reads recheck both sources and return only the current actor’s records. Reviews retain source IDs, account ID, reason, revision and hashes. Avoid sensitive review reasons. Latest scan metrics overwrite prior metrics. Feedback persists a digest key, status, reference and timestamps. No automatic deletion or purge interface exists. Retention and authorized deletion need a policy before wider distribution.
KVS claims use FAIL_IF_EXISTS. A crash after claiming requires manual reconciliation. Do not clear a claim or retry on ambiguous outcomes. A concurrent Jira edit between the final read and PUT remains possible. Write capability is disabled by default. Approval controls cover supported description edits only.
Resend egress makes this release ineligible for Runs on Atlassian per forge eligibility. No external AI egress is enabled.

## Phase 3 local changes
In addition to the default-off write switch, the local resolver requires NIRNAY_TEST_REVIEWER, NIRNAY_TEST_PAGE and NIRNAY_TEST_ISSUE to match the authenticated principal and exact source pair. Never enable the unrestricted earlier release. Additional detection rules cannot generate an edit. No new egress was added.
Feedback sends name, email, optional phone, category and text to Resend for delivery to the creator only when configured and submitted. Keep organizational secrets out of free text. The app does not track provider delivery. Review retention, access requests and deletion procedures with the site owner before rollout.

