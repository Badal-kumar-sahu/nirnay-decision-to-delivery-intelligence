# PHASE4

## Current release • development 3.3.0 • 20 December 2026

The live issue-level workflow passed. NIR-1 already had a verified execution when inspected. No second write was made. The installed audit retained the same approval, claim, result and matching document hashes through reload and deployment. See the Golden workflow verified section in PHASE4.md. Earlier pending entries below describe historical checkpoints.

Forge deployment and lint succeeded. The one installation remained up to date. Jira showed Forge connected and Scan demo project and space. At 06:33:00.873 UTC the configured scan took 585 ms for five pages and one issue. Decision Explorer showed Badal Kumar Sahu, the bidirectional link and PostgreSQL. Unassigned work remains. No database conflict was reported.

The installed NIRNAY Decision Investigator answered a read-only Rovo request for the demo pair. It reported alignment and the prohibition on primary MongoDB use. Developer Console → Invocation metrics → Development → Module key listed investigate-decision-gap and nirnay-global-page in the 05:34–06:34 UTC window. Across both modules there were 10 invocations and zero errors. External MCP access remains unverified.

Local gates passed 42 Forge and 13 root tests, both browser scenarios, TypeScript, ESLint, builds, lint and dependency audits. Replay and failure injection were local. Graph query configuration, external MCP invocation, live Gemini inference, clean-site installation and distribution remain unverified. The deployment CLI reported egress ineligibility. Production and sharing require separate approvals.

## Historical checkpoints and detailed evidence

### Phase 4 • development validation

## Live evidence on 20 December 2026 UTC

The existing registration deployed as 3.1.0 then 3.2.0 to development. One Jira installation with Confluence was current on major 3. No registration or upgrade was required. No Git metadata was available for a baseline diff. Source and manifest review covered the work directly.

[Installed app](https://one-atlas-aqop.atlassian.net/jira/apps/a47ea5a8-4f00-48c3-8f4a-8321c459c93b/43570f5d-5ad1-438c-9a6d-83653fc4e5d4) showed Forge connected after reload. The browser exposed the preceding scan timestamp 2026-12-19T19:13:06.269Z. The new demo scan returned at 05:49:20.421Z with 686 ms of server source time, 5 pages, 1 issue, 4 candidates and 4 review items. This single observation excludes browser rendering and bridge overhead. Startup for 3.1.0 was observed within 17 seconds of navigation including observation delay. No latency percentile, KVS byte count or load test is available.

[ADR-042 v1](https://one-atlas-aqop.atlassian.net/wiki/spaces/NIRDEC/pages/4882752/ADR-042+Approved+Database+Architecture) explicitly names [NIR-1](https://one-atlas-aqop.atlassian.net/browse/NIR-1). The task references the page URL and ADR identifier. The source identifies Badal Kumar Sahu as decision owner. The live 3.2.0 card missed that field after HTML flattening. A local regression test covers the parser fix.

Search for NIR-1 showed a bidirectional reference, high priority possible database conflict at 05:49:20.382Z and medium unassigned work at 05:49:20.402Z. Inspection displayed page 4882752 version 1, both source controls, instructions and the proposed replacement. A full visible-text comparison found exactly MongoDB → PostgreSQL. Jira smart links do not appear in the flattened preview. Check the original link in Jira and the full document hash after execution. Baseline fields are To Do, Critical, unassigned and “Implement database layer for the demonstration service.”

Human review pending. The reason field was empty, Approve and Reject disabled and Apply absent. Server rejection before approval was tested locally. No live negative write was attempted. Approval, execution, independent read, post-edit comparison and persistent audit still need live evidence. See [demo script](DEMO_GUIDE.md) for the next steps and scenario matrix.

## Discovery and reliability

The earlier scan had no visible overlap. There is no proof of a single cause. The default Jira query spans 90 days while the targeted query uses project NIR without that cutoff. The demo scan derives its space ID from ADR-042 and reads that space. Each takes up to three pages per service at 25 Confluence and 40 Jira records each. Mentions are capped at eight per decision and 100 overall. Remaining cursors or clipped matches trigger a partial warning. A successful scoped scan never establishes tenant coverage.

Candidate rules use ADR, decision or RFC text and explicit Jira keys. Reverse URL evidence strengthens a match. Labels are not fetched and a bare ADR identifier cannot establish a unique issue. Template pages may appear as candidates. Confirm original wording and version. A missing match calls for a direct lookup and source access check.

Rate limiting calls for a later retry on reads. For write timeouts, inspect Jira and the audit before any further action. A conditional claim prevents blind replay. Review history checks both sources again and pages five events at a time. A narrow interval remains between final read and update. Avoid concurrent editors. No second account or forced service failure was used on the tenant.

## Release controls

Jira edit scope is broad at consent. The resolver restricts decisions and execution to the configured account and exact demo pair. Restrict the development install to this site and turn writes off after the demonstration with `forge variables set -e development NIRNAY_ALLOW_JIRA_WRITES false` and a reviewed development redeployment. Never copy these settings into production.

See [submission draft and distribution steps](CODEGEIST_SUBMISSION.md), [configuration](ENVIRONMENT_SETUP.md) and [eligibility](ELIGIBILITY.md). For clean installation, after separate approval run `forge deploy -e production`, enable sharing through Distribution, and test the generated link with a site admin. Require Jira, connect Confluence for evidence, consent to read and edit scopes, Graph reads, app storage and Resend egress. Verify read-only default, denied sources and an empty history before judging. The targeted scan depends on this tenant's page. On another site use general scan and direct lookup. Resolve tenant-specific configuration before promising equivalent judge access.

## Integration evidence

The deployed agent and MCP modules share investigate-decision-gap. Test input {"confluencePageId":"4882752","jiraIssueKey":"NIR-1"} should return a version, explicit mention, conflict flag and human decision requirement. Confirm discovery and invoke under authorized and denied identities before claiming live support. No independent agent or tool invocation was verified. Graph lacks a registered query key. The proposed creator relationship in ENVIRONMENT_SETUP does not prove that a page governs an issue. Preserve the query key, edge type and node IDs when validating provenance. The current graph display alone is insufficient.

Gemini enrichment is local only. Running without the key returned usedGemini false and an empty interpretation map. Zod validates interpretations and unknown finding IDs are filtered. No model output controls edits. Live model quality and prompt injection resistance remain unverified.

## Feedback options

|Choice|Function and risk|Residency and egress|Effort and eligibility|
|---|---|---|---|
|Keep Resend|Creator receives voluntary contact details. Protect sender key and restrict recipient.|External processor handles mail. Review retention and transfer terms.|Low configuration effort. CLI reports 3.2.0 ineligible for Runs on Atlassian.|
|Forge inbox|Site admins need a restricted inbox, retention policy and deletion controls. No automatic delivery to creator.|Keep records in installation storage subject to Forge residency support. Remove egress only with approval.|Medium effort. Recheck eligibility after redesign.|
|Jira notification|The [issue notification API](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/#api-rest-api-3-issue-issueidorkey-notify-post) needs a suitable issue and authorized recipients. Avoid sending private feedback to watchers.|No Resend dependency for this path. Email can still leave the site.|Medium to high effort. Review consent, mail settings and eligibility before use.|

For option A verify a sender domain in Resend, create a sending-only key and run `forge variables set --encrypt -e development RESEND_API_KEY` using the secret prompt. Run `forge variables set -e development FEEDBACK_FROM_EMAIL verified-sender@your-domain.example` with the real verified address. Redeploy after authorization and check Settings without sending. Obtain separate mail authorization before submitting. No provider acceptance, delivery or bonus is claimed.

## Capture checklist

- [ ] Record source version and original task with unrelated tabs and personal details hidden.
- [ ] Capture scan limits, bidirectional evidence, before and after, human reason and authorization.
- [ ] Record independent Jira view, verification result and audit after reload.
- [ ] Confirm English narration, public video approval and working installation URL before submission.


## Release validation follow-up

Development 3.2.0 remains installed. The live proposal still required a human review at inspection. No execution or independent post-write verification was observed. The CLI confirmed the development account, four demo variable names, empty production configuration and egress ineligibility.

Local candidate passed 42 Forge tests and 13 root tests, zero failures. Both Chromium scenarios passed separately including the Next fixture startup and mocked Forge bridge. TypeScript, ESLint, both builds and Forge lint passed. Both dependency audits returned zero findings. New mock coverage includes unconfigured and empty installations, malformed project input, preserving smart links and one-write replay prevention. No clean external installation was performed.

The owner parser and configurable project and space scan remain local. The targeted scan uses the configured issue project and page space, with no development identifiers required for normal startup. See [release review](RELEASE_REVIEW.md). Keep PRIVACY_INCIDENT.md internal.
## Golden workflow verified • 20 December 2026 UTC

The 3.2.0 session already showed a claimed and verified execution at the start of follow-up. No second write was issued. After full browser reload the installed Audit Trail returned one visible review for NIR-1 and page 4882752 v1. The reviewer matched the configured development account. The recorded reason limited the change to NIR-1.

|Event|UTC|
|---|---|
|Approved|06:27:22.019|
|Executing|06:27:40.158|
|Verified description|06:27:41.017|

Proposal ID `d6d0a5ac61c7fc0c9805b37b426b62f2ac4c69d67b14e3db8d7cf6d09ad47bba`

Expected and observed document SHA-256 both read `3078c21fee5ce0076768b4f5121570622f8a471d38ce8e38392dd68626451beb`.

Before — Implement the database layer using MongoDB as the primary database.

After — Implement the database layer using PostgreSQL as the primary database.

The full visible comparison differed only in the technology. Independent native Jira retrieval confirmed the new sentence, demo marker, decision link to 4882752 and all criteria covering transaction integrity and reporting relationships, ADR compliance and unchanged invoice export. Title, To Do, unassigned and Critical matched the baseline. Recheck sources returned “No supported database mismatch detected.” Neither Apply nor Approve appeared after the recheck. The original result showed a claimed execution. Replay rejection was exercised with mocks only. Live permission and version checks are inferred from the successful guarded path. No separate permission snapshot was captured. The audit verifies the ticket only. No source code or running database was verified.

