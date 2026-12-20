# Codegeist 2026 · submission draft

## Phase 5 • 20 December 2026

**Production deployed · 2.0.0.** Forge deployment history reports major 2 Success at 14:03:54.687 UTC. Environment inspection recorded 14:04:14.936 UTC. Development 3.3.0 remained unchanged. No NIR-1 mutation or reset. Initial installation is read-only. No production variables were configured. Deployment does not prove runtime startup. Consult docs/FINAL_CHECKLIST.md for distribution and clean-install evidence. Historical entries below describe earlier builds.

Use [the final draft](DEVPOST_DRAFT.md), [setup](JUDGE_SETUP.md) and [submission checklist](FINAL_CHECKLIST.md) instead of earlier release notes.


## NIRNAY — From Decision to Outcome

Category proposed • Apps for Software Teams

### Problem and value
Engineering leaders can approve a design in Confluence while an older Jira task still describes an incompatible implementation. The engineer sees an assigned task. The architect sees an agreed standard. Neither sees the discrepancy until review. NIRNAY puts the source text, ticket instructions and review decision together so a team can resolve the discrepancy before building the wrong thing.

### What we built
A Jira global page reads Jira and Confluence in the current user's context. A bounded scan surfaces candidate decisions and explicit mentions. A reviewer can enter a page and issue directly, inspect the source version, compare the description and decide whether to accept a narrowly scoped correction. The application stores personal review history and checks source visibility again before displaying it.

An approved Confluence architecture decision required PostgreSQL while the linked Jira task specified MongoDB. NIRNAY showed the discrepancy and proposed a single replacement. After human approval, Forge recorded the edit and checked the resulting Jira document against the approved version. We independently reopened the issue and confirmed its decision link and acceptance criteria. The audit survived a deployment. A read-only Rovo investigation then confirmed that both records agreed. The task still needed an owner, which remained visible for review.

### Technical approach
React Custom UI invokes Forge resolvers. A review fingerprint binds source version, Jira state and proposed document. Conditional KVS inserts protect against replay. A separate read checks the resulting Jira document. Verification concerns ticket content only. Rovo used a Forge read action. External MCP invocation remains unverified. The release uses deterministic checks. The hosted app verifies issue content only.

### Differentiation
An idea tracker can show that a ticket exists. NIRNAY asks whether its instructions still reflect the decision, shows the supporting words and records what a reviewer did. See COMPETITIVE_ANALYSIS.md. Measure future value with time to review and count of independently verified corrections. No savings estimate has been measured.

## Rules and release checklist

[Official rules](https://codegeist2026.devpost.com/rules) set the registration and submission cutoff at noon Pacific on 22 December 2026, 20:00 UTC, 01:30 IST on 23 December. Check Devpost for updates before submission.

- [ ] Join on Devpost. Confirm legal majority, location, sanctions, affiliations, household exclusions and authority to represent the team under section 3. Individual eligibility is unverified.
- [ ] Document creation or Forge updates since 27 October 2026. Retain the manifest, module evidence and permission to use third-party materials. Check project ownership and English-language requirements.
- [ ] Pass the first-stage viability and technology check. Prepare evidence for five equally weighted areas covering implementation, design, impact, originality and presentation.
- [ ] Confirm category, complete all required entries and include bonus explanations only where demonstrated. No bonus or badge is claimed.
- [ ] Obtain separate production and distribution approvals. Follow the installation steps below. Test on a clean judge-like site, with exact setup instructions and no personal tokens.
- [ ] Record actual end-to-end behavior under five minutes. Obtain publication approval, upload a public YouTube video, check rights to music and images, and add its URL.
- [ ] Provide the working installation link, product description, technology explanation and configuration steps. Check access in a separate account. Obtain submission approval before sending.

## Installation link procedure

The [Forge distribution guide](https://developer.atlassian.com/platform/forge/distribute-your-apps/) requires a production deployment. No judge link exists yet. The development global page URL is site-specific.

1. After production authorization and successful release gates, deploy the approved version to production. Verify receiver configuration and review the data policy first.
2. With distribution approval, open the app in Developer Console → Distribution → Distribution controls → Edit. Choose Sharing for external judges, enter required details, select the supported products, save and copy the generated installation URL. Check restrictions on licensed or Marketplace-submitted builds first.
3. Have an administrator test that link on an independent Jira Cloud site with Confluence connected. Review access and consent. Open Apps → NIRNAY, verify Forge connected and scan. Provide a dedicated page ID, issue key and approved tester instructions. Do not enable writes for an entire site.
4. Include instructions for optional disabled features. A judge cannot exercise the guarded write path without an explicitly configured test pair and reviewer. Resolve this limitation before promising a full live demonstration.



