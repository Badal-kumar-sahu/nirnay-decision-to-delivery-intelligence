# NIRNAY on Forge

Use Node 24 locally. Forge functions target Node 22. From this directory run

    npm.cmd ci --ignore-scripts
    npm.cmd test
    npm.cmd run build
    forge.cmd lint

The Jira global page serves static/main/build via Forge. No Next.js server, preview credentials or tunnel is required. The separate browser-check.mjs uses Playwright with a test-only Vite alias. It is never imported by the installed UI.

See ../docs/DEPLOYMENT.md for release gates and ../docs/IMPLEMENTATION_TRACKER.md for status.
