# Repository audit
The extracted Next.js App Router project has no Git metadata or installed modules at intake. recovery-original.zip contains application source, configuration, tests and bun.lock. It excludes environment files, dependencies and public uploads.
app/page.tsx reads local state synchronously. lib/server/store.ts initializes labeled fixtures. Next routes support analysis, proposals, execution and feedback. The separate forge-app lacks package.json and static/main/build. Its placeholder ID cannot identify a deployment. No bridge mounts the Next app.
Risks include global process state, personal credentials on server routes, resettable history, unbounded retention and no installed-user identity. Keep preview on loopback with credentials unset. Replace live paths with user-context Forge resolvers and permission-checked storage before deployment.

Recovery changes added Forge packages and UI, replaced the unsafe unbound Jira write resolver with read-only discovery and removed write and storage scopes. The original resolver is preserved in the recovery archive. The manifest ID remains unchanged.
