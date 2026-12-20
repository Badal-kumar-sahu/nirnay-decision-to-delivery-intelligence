# Development release

## Phase 5 • 20 December 2026

**Production deployed · 2.0.0.** Forge deployment history reports major 2 Success at 14:03:54.687 UTC. Environment inspection recorded 14:04:14.936 UTC. Development 3.3.0 remained unchanged. No NIR-1 mutation or reset. Initial installation is read-only. No production variables were configured. Deployment does not prove runtime startup. Consult docs/FINAL_CHECKLIST.md for distribution and clean-install evidence. Historical entries below describe earlier builds.

Deployment command was `forge deploy -e production --non-interactive`. Verify with `forge deploy list -e production`. Use Distribution → Edit → Sharing with anyone, supply support and genuine privacy URL, declare stored personal data, save and verify the generated link. Never substitute a site or developer console URL.


Existing registration a47ea5a8-4f00-48c3-8f4a-8321c459c93b. Development environment 43570f5d-5ad1-438c-9a6d-83653fc4e5d4. Jira required, Confluence connected. Do not register a new app.

    Set-Location -LiteralPath 'D:\nirnay-—-decision-to-delivery-intelligence\forge-app'
    forge.cmd whoami
    forge.cmd environments list
    forge.cmd install list
    npm.cmd test
    npm.cmd run build
    forge.cmd lint

Only for an authorized major development release with the reviewed permissions

    forge.cmd deploy -e development --approve MAJOR_VERSION_RULE
    forge.cmd install --upgrade --site one-atlas-aqop.atlassian.net --product Jira -e development
    forge.cmd install list

Check the global page inside Jira, verify the Forge connection, scan visible sources and reopen the app to check the scan timestamp. Confirm permissions before testing any write. No production approval exists.



### Distribution verification

Sharing with anyone enabled through Forge. The generated installation link opened the NIRNAY installer with its orange N icon, author, support email, public privacy notice, Jira and optional Confluence, edit permission, Graph read permissions, storage and one external domain. No separate product description was visible on the installation screen. Select Confluence explicitly. The protected development site refused an additional installation through the link. Forge install list subsequently showed production major 2 on a separate site with Jira only. The creation path of that installation is unconfirmed. Neither a fresh install nor production runtime access can be inferred from this record.

### Production test boundary

The public link passed installer-page validation. Atlassian disabled Install on the authorized development site because both products were already connected. Automatic approval review rejected the production-only CLI install before execution because it changes access on a protected site. No replacement, upgrade or removal was attempted. Another installation listed by Forge is outside authorized testing scope. Production UI startup, a fresh installation, live administrator policies and production Rovo remain unverified.

The privacy notice is live at https://nirnay-privacy-notice.mirroredolive2.chatgpt.site . The installer uses the existing support email and account-data declaration Yes. Optional terms were left blank. The signed URL is saved in INSTALL_URL.txt and the Devpost draft. Do not regenerate the URL after submission.
