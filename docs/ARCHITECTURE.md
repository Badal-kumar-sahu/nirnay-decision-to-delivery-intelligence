# Architecture

## Phase 5 • 20 December 2026

**Production deployed · 2.0.0.** Forge deployment history reports major 2 Success at 14:03:54.687 UTC. Environment inspection recorded 14:04:14.936 UTC. Development 3.3.0 remained unchanged. No NIR-1 mutation or reset. Initial installation is read-only. No production variables were configured. Deployment does not prove runtime startup. Consult docs/FINAL_CHECKLIST.md for distribution and clean-install evidence. Historical entries below describe earlier builds.

Forge Custom UI → trusted resolver context → current-user APIs and installation KVS. User scan selection is separate from administrator policy. Policy revision binds approval lookup. Source fingerprint binds execution claims across policy changes.


    Jira global page → Vite Custom UI → Forge bridge → resolver
      → asUser → Jira v3 and Confluence v2
      → installation-scoped KVS → reviews, claims, results, scan metadata
      → optional registered Teamwork Graph query
      → optional Resend feedback
    Rovo agent and MCP → GET action → asUser → source inspection
    Local Next.js → local JSON store and separate preview adapters

Forge never calls Next.js. Preview credentials and state do not migrate.
The resolver takes identity from the Forge principal. The review fingerprint covers page revision, page text, issue key, timestamp, summary and old and new Jira documents. A fresh read reconstructs the proposed edit. The browser supplies identifiers and a reason. The resolver accepts no replacement field from the client.
Execution requires the same user's approval, an edit permission check and a second source comparison. An insert-only claim prevents repeated writes for that fingerprint. A separate result compares a refetched ADF hash, source version and summary. A change after the final check and before the Jira PUT remains possible. No automatic replay or rollback occurs.


