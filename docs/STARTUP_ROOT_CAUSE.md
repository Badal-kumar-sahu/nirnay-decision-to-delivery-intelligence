# Startup investigation
On the untouched export npm.cmd run dev failed with "next is not recognized". Dependencies were absent. This precedes HTML or iframe initialization. No evidence yet establishes the cause of the hosted AI Studio symptom.
Install dependencies and run npm.cmd run dev -- --hostname 127.0.0.1. Check / and /api/workspace. No credentials are required for fixtures.
app/loading.tsx and app/error.tsx provide route states. lib/server/store.ts rejects unreadable saved state instead of replacing it. Client requests abort after 15 seconds for refresh and 30 seconds for mutations. Check state before retrying any mutation.

After npm installation, local Chromium and the production HTTP checks passed. Next warned about next start with standalone output. next.config.ts now selects standalone only when NIRNAY_STANDALONE=true. Local validation used default output. See TEST_REPORT.md.

## Installed development release 3.0.0

Open https://one-atlas-aqop.atlassian.net/jira/apps/a47ea5a8-4f00-48c3-8f4a-8321c459c93b/43570f5d-5ad1-438c-9a6d-83653fc4e5d4 and refresh. Chrome showed the new title and skeleton. Jira document HTTP 200. The hosted main-ui frame document failed with net::ERR_NAME_NOT_RESOLVED and zero transferred bytes. Chrome then logged Failed to open iframe bridge and a handshake timeout after 20000ms. This occurs before the React entry point or resolver. No localhost resource was selected.

    $cdn = '1vkh8l9-zx7f9278v-ib8vfu65t--19n3b1k-usg58r58q-1f3vuzcgfv.cdn.prod.atlassian-dev.net'
    Resolve-DnsName $cdn -Type A -DnsOnly
    Resolve-DnsName $cdn -Type A -DnsOnly -Server 1.1.1.1
    Resolve-DnsName $cdn -Type A -DnsOnly -Server 8.8.8.8

Configured Wi-Fi resolver 192.168.29.1 returned DNS operation refused. Both independent public DNS queries resolved the same hostname to CloudFront. No network settings were changed. Ask the network administrator to permit resolution of the Forge CDN hostname or use an approved network where it resolves. Do not hardcode an IP. Recheck the actual hostname after release changes.

## Phase 3 recovery
The owner authorized Cloudflare DNS on Wi-Fi. Windows now reports 1.1.1.1 and 1.0.0.1. After cache clearing and a hard reload the same Forge CDN hostname resolved, the resources returned 200 and Forge connected. No restart of unrelated Chrome sessions was necessary. This resolves the observed development startup failure.
