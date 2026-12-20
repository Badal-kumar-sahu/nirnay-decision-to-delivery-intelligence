# NIRNAY — From Decision to Outcome

## Phase 5 • 20 December 2026

**Production deployed · 2.0.0.** Forge deployment history reports major 2 Success at 14:03:54.687 UTC. Environment inspection recorded 14:04:14.936 UTC. Development 3.3.0 remained unchanged. No NIR-1 mutation or reset. Initial installation is read-only. No production variables were configured. Deployment does not prove runtime startup. Consult docs/FINAL_CHECKLIST.md for distribution and clean-install evidence. Historical entries below describe earlier builds.

[Evaluator setup](docs/JUDGE_SETUP.md) · [Checklist](docs/FINAL_CHECKLIST.md). Open NIRNAY in Jira. Local Next.js is a separate preview.


NIRNAY helps engineering teams compare Confluence decisions with Jira implementation instructions. It distinguishes possible inconsistencies from approved edits and checks a retrieved description after an authorized change.

## Installed app

Open Jira → Apps → NIRNAY — Decision Intelligence. Choose Scan workspace. Decision Explorer shows candidate pages and explicit issue mentions. Execution Intelligence flags review items. In Approval Centre enter a numeric page ID and Jira key for a direct comparison. Verify source access and scope before approving. Jira writes are disabled. Verification and Audit Trail display personal records after both source permissions are rechecked.

Development 3.0.0 connected live and loaded 75 pages and 36 issues. Two candidates had no linked work in the sample. The latest review-only rules and allowlist are local changes until a new deployment is verified. See [tracker](docs/IMPLEMENTATION_TRACKER.md).

## Local development

Use PowerShell and Node 24. Run from the project root. The standalone Next.js preview uses fixtures and optional developer adapters. Keep it on loopback with credentials unset.

    npm.cmd ci --ignore-scripts
    npm.cmd test
    npm.cmd run typecheck
    npm.cmd run lint
    npm.cmd run build
    npm.cmd run test:startup
    npm.cmd run dev

For Forge use a separate shell from the project root.

    Set-Location forge-app
    npm.cmd ci --ignore-scripts
    npm.cmd test
    npm.cmd run build
    forge.cmd lint

The browser check uses Playwright Chromium with a test-only bridge. Set NODE_PATH and CHROME_PATH if Playwright or Chromium are outside the default locations. Run node browser-check.mjs from forge-app. This test server is independent of the deployed bundle.

## Release and privacy

Read [architecture](docs/ARCHITECTURE.md), [security and privacy](docs/SECURITY.md), [setup](docs/ENVIRONMENT_SETUP.md), [tests](docs/TEST_REPORT.md), [deployment](docs/DEPLOYMENT.md), [integration options](docs/ELIGIBILITY.md) and [submission checklist](docs/CODEGEIST_SUBMISSION.md). Never register a replacement app or enable site-wide mutations for a demo.


