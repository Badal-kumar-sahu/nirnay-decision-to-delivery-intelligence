# Release decision • hold for evidence

## Phase 5 • 20 December 2026

**Production deployed · 2.0.0.** Forge deployment history reports major 2 Success at 14:03:54.687 UTC. Environment inspection recorded 14:04:14.936 UTC. Development 3.3.0 remained unchanged. No NIR-1 mutation or reset. Initial installation is read-only. No production variables were configured. Deployment does not prove runtime startup. Consult docs/FINAL_CHECKLIST.md for distribution and clean-install evidence. Historical entries below describe earlier builds.

This status supersedes the earlier production hold. Review [release controls](RELEASE_SECURITY.md) and [remaining gates](FINAL_CHECKLIST.md). Production availability remains separate from a verified installation.


Development 3.3.0 passed the workflow persistence and owner checks. Production remains on hold pending authorization and a clean-site trial.

## Clean installation

1. Verify the existing manifest identity, Jira requirement, Confluence connection, Node runtime, storage, read scopes, Jira edit consent, Graph reads and external Resend host. Run forge lint, forge eligibility and dependency audits. Forge CLI reported egress ineligible on 3.2.0. Production variables were empty during review.
2. Keep production writes off. The local build hides the targeted scan without a valid configured pair. A direct targeted request also fails closed. General scans and direct pair inspection need access to both products. Restrict demo variables to the development environment. Environment variables apply across installations in the same environment. Do not enable writes for public installations using a shared environment allowlist.
3. Only after explicit production approval, run `forge deploy -e production` from forge-app and check the deployed version. Only after separate distribution approval, follow [Forge distribution](https://developer.atlassian.com/platform/forge/distribute-your-apps/) in Developer Console → Distribution → Distribution controls → Edit → Sharing. Enter app details, choose Jira and Confluence compatibility, save and copy the installation URL.
4. Ask a second authorized site admin to install from that link with both products connected. Confirm consent, empty history, no inherited data, no demo button, no write controls and understandable permission errors. Use a separate account to check that access loss hides review records. Test at mobile width and by keyboard. Record versions and actual results. These clean-site checks remain open.
5. On a clean judge site, create a dedicated Jira task and a Confluence page using the structure in DEMO_GUIDE.md. Substitute the real new issue key in the decision body and include the new page URL in the task. Use Scan workspace and Inspect pair with those new IDs. Demonstrate only features accessible on that installation. Do not promise execution to judges until installation-specific authorization is supported and tested.

## Evidence and submission

The development reviewer approved in the installed UI. Confirm the recorded actor, status, source versions, issue update time and absence of a claim. The resolver checks the reviewer, approved document hash, edit permission and current sources before claiming execution. Inspect independently after one application. On uncertain outcome, consult Jira and history before any retry. The app verifies Jira content only.

[Competition rules](https://codegeist2026.devpost.com/rules) place the deadline at 20:00 UTC on 22 December 2026. Use Apps for Software Teams. A working judge link and public English YouTube demonstration under five minutes are release gates. Use CODEGEIST_SUBMISSION.md and DEMO_GUIDE.md. Do not include private incident records or private workspace identifiers in public materials.

Prioritize judge access and the verified workflow. Keep email unconfigured for the current release. For a future [Runs on Atlassian](https://developer.atlassian.com/platform/forge/runs-on-atlassian/) candidate, prefer an installation-scoped Forge inbox with restricted administrator access and retention rules. This sacrifices automatic developer delivery. Removing external permissions requires approval and eligibility rechecking. Jira issue notifications require appropriate recipients and issue context. They risk disclosing private feedback and are unsuitable as the default contact route.

## Optional services

- [Teamwork Graph](https://developer.atlassian.com/platform/teamwork-graph/call-the-teamwork-graph-api/) requires contributor registration and a saved query key. Check Saved queries before registering anything. Development has no configured key. Verify returned identities and relationship types before showing provenance.
- [Rovo agent](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent/) and [MCP](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/) share the GET action. The manifest has app.rovo metadata. Use the structured input in PHASE4.md only in an authorized client. Confirm tool discovery, source denial and zero changes under a second identity. Live Rovo invocation was verified in the app and Forge module metrics. A separate MCP client test is outstanding.
- Gemini is optional in the local preview. No private source text should be sent for an inference test. The Forge release uses deterministic evaluation. Do not claim an AI bonus.




### Distribution verification

Sharing with anyone enabled through Forge. The generated installation link opened the NIRNAY installer with its orange N icon, author, support email, public privacy notice, Jira and optional Confluence, edit permission, Graph read permissions, storage and one external domain. No separate product description was visible on the installation screen. Select Confluence explicitly. The protected development site refused an additional installation through the link. Forge install list subsequently showed production major 2 on a separate site with Jira only. The creation path of that installation is unconfirmed. Neither a fresh install nor production runtime access can be inferred from this record.

### Production test boundary

The public link passed installer-page validation. Atlassian disabled Install on the authorized development site because both products were already connected. Automatic approval review rejected the production-only CLI install before execution because it changes access on a protected site. No replacement, upgrade or removal was attempted. Another installation listed by Forge is outside authorized testing scope. Production UI startup, a fresh installation, live administrator policies and production Rovo remain unverified.

The privacy notice is live at https://nirnay-privacy-notice.mirroredolive2.chatgpt.site . The installer uses the existing support email and account-data declaration Yes. Optional terms were left blank. The signed URL is saved in INSTALL_URL.txt and the Devpost draft. Do not regenerate the URL after submission.
## Phase 6 • 20 December 2026

Production 2.0.0 and development 3.3.0 preserved. Installer and configuration reviewed. Clean production installation, startup, role checks and persistence remain untested pending a separate authorized site. See FREE_WORKSPACE.md. No live edits, external messages or submissions.

Local candidate passed 51 Forge tests and 13 root tests, including six privacy cases in the Forge suite. Vite build, Chromium simulated Forge bridge, ESLint, TypeScript, Next production build, desktop/mobile startup and both npm audits passed. Zero reported dependency vulnerabilities. A concurrent browser run encountered a port conflict. The original run passed. Forge lint stopped with zero errors, zero warnings and one MAJOR_VERSION_RULE approval for the new reporting scope. Candidate remains disabled and undeployed. See PRIVACY_REVIEW.md for blockers and scope.

Judge guide, signed installer and Devpost draft reviewed. Recording materials distinguish historical evidence from a local Custom UI replay. No original live recording was found. See film/RECORDING.md. Do not submit until clean installation, privacy, rights, final video and owner approval are resolved.
