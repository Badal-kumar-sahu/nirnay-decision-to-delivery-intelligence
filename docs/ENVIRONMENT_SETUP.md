# Setup

## Phase 5 • 20 December 2026

**Production deployed · 2.0.0.** Forge deployment history reports major 2 Success at 14:03:54.687 UTC. Environment inspection recorded 14:04:14.936 UTC. Development 3.3.0 remained unchanged. No NIR-1 mutation or reset. Initial installation is read-only. No production variables were configured. Deployment does not prove runtime startup. Consult docs/FINAL_CHECKLIST.md for distribution and clean-install evidence. Historical entries below describe earlier builds.

No production variables needed. In Jira select Check access and safety. A Jira administrator can enter one reviewer, source page and issue after verifying both records. Do not copy development variables. See [judge setup](JUDGE_SETUP.md).


Local preview uses npm and optional .env.local as described in the root README. The installed app uses no personal Atlassian tokens.
Forge development variables are separate. NIRNAY_ALLOW_JIRA_WRITES defaults off. Do not enable without explicit authorization and dedicated records. RESEND_API_KEY must be encrypted and FEEDBACK_FROM_EMAIL must be a verified sender. Only explicit feedback submissions are addressed to the creator. TEAMWORK_GRAPH_QUERY_KEY identifies a registered query. No Graph query is registered by this code.

The expected query takes userId as an ARI and returns user and target columns.

    MATCH (user:AtlassianUser {ari: $userId})-[:atlassian_user_created_confluence_page|atlassian_user_created_jira_work_item]->(target)
    RETURN user, target
    LIMIT 25

See https://developer.atlassian.com/platform/teamwork-graph/call-the-teamwork-graph-api/ for availability and registration. Check variable changes and release authorization before redeployment.

