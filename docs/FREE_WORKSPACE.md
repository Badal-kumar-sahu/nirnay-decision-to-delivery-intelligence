# Separate Free workspace and production validation

1. Sign in with an account authorized to create a new site. Visit [Atlassian Free](https://www.atlassian.com/software/free). Choose Jira and Confluence and start Free. Verify both plans are Free. Decline trials, paid upgrades and invitations.
2. Choose a new unique site name. If offered an existing site, select creation of a new one. If creation is restricted, ask an authorized administrator to create the site. Stop if payment is required.
3. If only Jira was created, use Atlassian Administration → Apps → Add app or Products → Add product, choose Confluence Free on the same new site. Confirm administration rights and open /jira and /wiki on that hostname. Leave the site empty.
4. Provide only the new https://<site>.atlassian.net URL. Never send passwords, browser data or API keys. Do not install manually before the validation run.

## Validation log • pending new site

Record UTC time, observed production version, role, result and sanitized evidence per row. The prior installer landing page showed NIRNAY and both products. No clean-site test has run.

- [ ] Use INSTALL_NIRNAY.html. Check identity, new site, Jira, Confluence, permissions, consent and successful installation in Forge.
- [ ] Launch Apps → NIRNAY. Check Custom UI, bridge, backend access, welcome, empty state, empty history, no reviewer, read-only.
- [ ] Follow JUDGE_SETUP.md with synthetic content. Select project and space, save scan, refresh, retrieve both sources and inspect evidence.
- [ ] Confirm no development data or local services, no unintended writes and no administrator controls for an ordinary authorized account. Test server denial with safe fixtures. Never attempt an unauthorized live edit.
- [ ] Record gaps separately for unavailable roles or Rovo. Do not infer success from installer access.
