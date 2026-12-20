# Runs on Atlassian and integration choices

The development CLI returned “App is egressing data” for 3.0.0. The manifest permits backend connections to api.resend.com. This is a capability assessment, not evidence that any feedback was sent. The [eligibility requirements](https://developer.atlassian.com/platform/forge/runs-on-atlassian/) exclude general customer data egress. The limited analytics exception cannot cover feedback emails.

| Option | Effect and trade-off |
|---|---|
| Keep Resend | Retains creator delivery when configured. External address permission remains declared even if credentials are absent. Current release is ineligible. |
| Native Jira notification | [Issue notification](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/#api-rest-api-3-issue-issueidorkey-notify-post) queues an issue-related mail subject to Jira permissions. It is not a general creator mailbox. A site-owned queue would need consent, access controls and a different support model. |
| Forge-only feedback | Store submissions in KVS with a restricted site-admin inbox and deletion schedule. No cross-site creator visibility. Removing external egress could allow eligibility after other requirements and CLI verification. Current KVS feedback status records do not provide this inbox. |
| Separate delivery service | An optional runtime toggle cannot remove manifest permission. A separately approved app or independent user-initiated channel would need its own privacy and security review. No automatic badge exception or separate registration is assumed. |

Recommendation • Preserve the current integration until the owner chooses a support model. Recheck forge eligibility after any approved architecture change. No external mail or badge-driven change was made.

## Integration verification
- [Teamwork Graph](https://developer.atlassian.com/platform/teamwork-graph/call-the-teamwork-graph-api/) needs the registered query described in ENVIRONMENT_SETUP.md, preview availability and graph read scopes for users, issues and pages. The query key is absent.
- [Rovo](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent/) and [MCP](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/) reference a shared GET action. Check tenant access, agent discovery, tool visibility and current-user consent. Test with authorized IDs. A successful mock or deployment cannot prove tool discovery.
- [Gemini](https://ai.google.dev/gemini-api/docs/api-key) is an optional local preview adapter only. Review data processing and credentials before enabling. Installed findings have no model dependency.
- [Resend](https://resend.com/docs/api-reference/emails/send-email) needs a server API key and verified sender. A provider ID indicates acceptance. Delivery requires additional evidence. No credentials were set and no live message was attempted.
