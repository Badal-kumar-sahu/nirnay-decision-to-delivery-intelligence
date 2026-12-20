# API INTEGRATIONS

## Phase 5 • 20 December 2026

**Production deployed · 2.0.0.** Forge deployment history reports major 2 Success at 14:03:54.687 UTC. Environment inspection recorded 14:04:14.936 UTC. Development 3.3.0 remained unchanged. No NIR-1 mutation or reset. Initial installation is read-only. No production variables were configured. Deployment does not prove runtime startup. Consult docs/FINAL_CHECKLIST.md for distribution and clean-install evidence. Historical entries below describe earlier builds.

Development Rovo action confirmed. Graph requires a saved query key in TWG Labs. External MCP client not configured. Gemini remains local only. Resend has no production credentials. See [control review](RELEASE_SECURITY.md).


## Current release • development 3.3.0 • 20 December 2026

The live issue-level workflow passed. NIR-1 already had a verified execution when inspected. No second write was made. The installed audit retained the same approval, claim, result and matching document hashes through reload and deployment. See the Golden workflow verified section in PHASE4.md. Earlier pending entries below describe historical checkpoints.

Forge deployment and lint succeeded. The one installation remained up to date. Jira showed Forge connected and Scan demo project and space. At 06:33:00.873 UTC the configured scan took 585 ms for five pages and one issue. Decision Explorer showed Badal Kumar Sahu, the bidirectional link and PostgreSQL. Unassigned work remains. No database conflict was reported.

The installed NIRNAY Decision Investigator answered a read-only Rovo request for the demo pair. It reported alignment and the prohibition on primary MongoDB use. Developer Console → Invocation metrics → Development → Module key listed investigate-decision-gap and nirnay-global-page in the 05:34–06:34 UTC window. Across both modules there were 10 invocations and zero errors. External MCP access remains unverified.

Local gates passed 42 Forge and 13 root tests, both browser scenarios, TypeScript, ESLint, builds, lint and dependency audits. Replay and failure injection were local. Graph query configuration, external MCP invocation, live Gemini inference, clean-site installation and distribution remain unverified. The deployment CLI reported egress ineligibility. Production and sharing require separate approvals.

## Historical checkpoints and detailed evidence

### Integration inventory
Preview reads Jira project search and issue data and Confluence pages through lib/server/atlassian.ts. Local feedback uses Resend and requires an acceptance ID. No delivery webhook is implemented.
Forge declarations need installed tests. Reference documentation
- https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-global-page/
- https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent/
- https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/

Forge 3.0.0 uses enhanced Jira search, issue retrieval, comments, mypermissions and description-only edit through asUser. Confluence v2 pages supply versioned evidence. The preview Graph path uses requestTeamworkGraph with a separately registered query. Rovo and MCP expose investigate-decision-gap only. Feedback uses api.resend.com with a fixed recipient and provider idempotency key. External services remain unverified.



### Phase 5 optional integration limits

[Forge MCP](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/) external use requires administrator enablement under Connected apps and an OAuth-capable client. No external exposure was enabled and no client was connected. The Rovo action trace is separate. [Teamwork Graph](https://developer.atlassian.com/platform/teamwork-graph/call-the-teamwork-graph-api/) custom queries require contributor validation in TWG Labs, registration and a saved query key. No key was present. The current creator query could return unrelated work and is unsuitable for a demo-only read. Test a narrow query on authorized records before making provenance claims. Gemini and live feedback remain unconfigured.
