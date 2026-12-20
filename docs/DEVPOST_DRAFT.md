# NIRNAY — From Decision to Outcome

**Project name** NIRNAY

**Tagline** Catch conflicting Jira instructions before a team builds against the wrong decision.

**Category** Apps for Software Teams

**Built with** Atlassian Forge, Jira Cloud, Confluence Cloud, Rovo, Forge KVS, React, JavaScript, Vite

## Problem

A decision can change without the linked ticket changing. Traceability alone can leave engineers following obsolete instructions.

## Inspiration

Imagine starting a database task from Jira and finding out in review that the team approved a different database in Confluence. Both records were easy to find. What was missing was a check that they agreed.

## What it does

NIRNAY compares decisions with implementation instructions. It highlights explicit links and conflicting requirements, shows the words behind a finding and gives a reviewer a narrow correction to consider. A missing match is a reason to investigate. It does not prove that the work is missing.

## How we built it

A Forge global page embeds React Custom UI in Jira. Forge resolvers request Jira issues and versioned Confluence pages as the signed-in user. Deterministic rules identify evidence. The app binds the proposal to the source state, checks human approval and Jira edit permission and claims an execution before issuing a description-only change. A fresh retrieval checks the approved document against the result. Forge storage keeps the review history and installation configuration. A Rovo agent shares a read-only investigation action.

## The difficult part

A link is a useful clue, but the approved document can explicitly forbid the very technology a ticket recommends. We had to distinguish conflicting instructions from a mere shared keyword. We also had to preserve structured Jira content, handle concurrent attempts and leave uncertain results visible without risking a repeated edit.

## What worked

In our development demonstration a PostgreSQL decision and a MongoDB task linked to each other. The approved update changed one database name, preserved the source link and three acceptance criteria, and produced matching expected and retrieved document hashes. We reopened Jira independently. The conflict was gone, the unassigned-work warning remained and the audit survived another deployment.

## Best Agents • Rovo investigation

We selected NIRNAY Decision Investigator in Jira and asked it to compare the demo pair. It reported that the approved decision and task agreed on PostgreSQL. Forge invocation metrics showed the investigation action. The agent can summarize evidence but cannot approve or execute changes.

## Business value and lessons learned

Engineering leads can check a decision before work starts and see exactly what changed afterwards. Unlike a link count, this workflow checks the content of a specific instruction and leaves a reviewable record. We learned to keep human interpretation separate from deterministic verification. We have not measured time or cost savings.

## Governance and limits

Production starts read-only. A Jira administrator can designate one reviewer, page and task per installation. The reviewer must check scope and approve explicitly. Source access is checked again for personal audit views. Only a narrowly supported PostgreSQL correction is executable. The result verifies ticket content, not deployed software. Scans are bounded. Security, dependency and other findings require manual investigation. External MCP, Graph, Gemini and email delivery are outside the demonstrated claims.

## Next steps

Extend decision parsing, add more deployment-independent installation tests and validate graph relationship provenance before adding new evidence sources. Evaluate an installation-native feedback inbox.

## Judge installation URL

https://developer.atlassian.com/console/install/a47ea5a8-4f00-48c3-8f4a-8321c459c93b?signature=AYABeM0Sp21CFDGnKfV6KISK6xkAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB2poWkYxXDfs3J2%2BguB7TDQAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDBG2PEJAh5O7U62pFAIBEIA7Gzt%2FTZ3%2FqYhV3CJOyq4XB%2B%2Ff3SYQtjIw8eo0DarFETXa5fLn8b2%2F7j7X5kTLVyeTSymAvjc%2Bd%2F0SPLcAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgH9aAaSNXPOyXQJAflkIJ5dAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMNClGL4BTDyJ2Qlp%2FAgEQgDtQIFSwXgw8UWXG%2FCY0I7CPGYF4JNmzSbiQbMxl0NHT0cc3yw1Caz%2Ba1G7dXKuD3iExSphiabU8ACnAiwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAYfhY3%2FuW0WzEmTRC3Sq5NAAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAxD473dhpFZFNgY5skCARCAO41b82dGR%2BSXDN4cMA62wYs7CYfsuIoeecCkKdpOJM%2BVqyzzGSGcaNyzOkGazBaf2WveWHzZzJM5uzJ%2FAgAAAAAMAAAQAAAAAAAAAAAAAAAAAPisJIcWDCb5V2n8gpFvdPP%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJRw63GFP3nwb9drwrS7xOUEI6FtE98%2FtH0VS3GtsfZmtys1QP9%2FvxhgsFn9kCtx4caoW7SKf9w0XCt8ky%2F8ejJV68%3D&product=jira&product=confluence

## Public YouTube video

[Insert approved public YouTube URL before submitting]

## Configuration instructions

Use Jira Cloud with Confluence on the same site. An administrator opens the NIRNAY installation link above, selects the intended site, selects Jira and connects Confluence if presented as optional, reviews the requested scopes including Jira edit access and consents. Open Jira → Apps → NIRNAY. Use your own account with Browse Projects and permission to read the selected page. The Forge application needs no local process, API token or AI key.

## Read-only evaluation

1. Confirm Forge connected and Read-only. Choose Check access and safety. Both products should be readable. Check site connections, user consent and source permissions if either fails.
2. In a dedicated Jira test project, create a task titled “Implement service persistence”. Its first plain paragraph must be “Implement the database layer using MongoDB as the primary database.” Add a separate paragraph reading “Keep invoice export unchanged.”
3. Publish a Confluence page titled “ADR — Database architecture”. Include separate plain paragraphs “Status: Approved”, “The service must use PostgreSQL.” and “Related implementation task” followed by the actual Jira key. Add the page link in a separate paragraph on the task.
4. On Overview choose a Jira project and Confluence space. Enter the project key and numeric page ID from the Confluence URL. Scan selected sources. Reload and check the saved selection. Inspect the decision in Decision Explorer. For a large space or delayed indexing, enter the page ID and key directly in Approval Centre.
5. Open Approval Centre and inspect the page version, linked issue, approved clause and conflicting first paragraph. Compare the proposed sentence and preserved content. Stop here to test without changing Jira. An empty site should show zero candidates or a permissions message. A partial scan is limited to visible results.

## Optional restricted edit on disposable test data only

A Jira administrator opens Settings → Test Jira and Confluence access → Configure one restricted correction. Obtain the designated reviewer's Atlassian account ID from that user's own access check. Enter the exact account ID, page ID and issue key, repeat the key and enable restricted review. The administrator needs source access. This change replaces the installation's existing policy, so use only a dedicated clean test installation.

The designated reviewer refreshes the app, inspects both sources and approves only after independently checking the proposed wording and entering a reason. Applying the approved description is a separate human action requiring Jira edit permission. Use Approve proposal, then Apply approved description to the displayed key once. Compare the original and resulting issue, reopen Verification and Audit Trail, refresh and recheck. Disable Jira edits in Settings after testing. Never retry an ambiguous result. Review Jira and the audit first.

Optional Rovo • on a site with Rovo access choose NIRNAY Decision Investigator in Ask Rovo. Ask “Compare Confluence page <numeric ID> with Jira issue <key>. Which database does each require, and do they agree?” Replace both placeholders. No Graph, external MCP client, Gemini or email configuration is required. Contact is available in the app. Do not submit confidential information.

## Troubleshooting

- If already installed, check Apps and ask your administrator which environment is present. Leave existing installations intact. Use a different clean site for this trial.
- If the app stays disconnected, open it from Jira, complete user consent and reload. Check browser restrictions and app access policies with the administrator.
- If the list is empty, open each record as the same user and check that the page is published. Use the number following /pages/ in its URL. Wait for indexing or inspect the pair directly.
- If there is no proposal, check the exact plain text, approval status and real issue key on the page. Avoid bold formatting within the sentence. After a successful edit expect agreement, even if an ownership warning remains.
- If edits are disabled, keep the read-only result unless an administrator has explicitly configured this pair and reviewer. After any source change, inspect again. If Rovo is unavailable, use the evidence view directly.

## Validation scope

The completed correction and Rovo investigation were observed in development. Production 2.0.0 was deployed. Independent clean-site startup and automated personal-data lifecycle controls remain unverified. Use synthetic test records only.
