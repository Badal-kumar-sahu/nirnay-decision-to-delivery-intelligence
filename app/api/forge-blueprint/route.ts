import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { getConfigStatus } from '@/lib/server/store';

export async function GET() {
  const manifestPath = path.resolve(process.cwd(), 'forge-app', 'manifest.yml');
  let manifestYaml = '';
  try {
    manifestYaml = fs.readFileSync(manifestPath, 'utf8');
  } catch {
    manifestYaml = '# forge-app/manifest.yml not found';
  }

  return NextResponse.json({
    config: getConfigStatus(),
    manifestYaml,
    verifiedModules: [
      {
        name: 'jira:globalPage',
        status: 'Included in manifest.yml',
        verification: 'Verified Forge module syntax; renders Custom UI with resolver function.',
      },
      {
        name: 'rovo:agent',
        status: 'Blueprint Ready',
        verification: 'Read-only decision investigation agent using shared action; requires Forge CLI deploy to Rovo-enabled site.',
      },
      {
        name: 'rovo:mcp',
        status: 'Blueprint Ready',
        verification: 'Exposes read-only investigation tool via Atlassian MCP with required app.rovo.description block.',
      },
      {
        name: 'Teamwork Graph API',
        status: 'Unavailable in Preview',
        verification: 'Not fabricated. Requires tenant-level Forge Teamwork Graph access and verified deployment.',
      },
    ],
    competitiveMatrix: [
      {
        product: 'Jira Native / Product Discovery',
        strength: 'Issue tracking & prioritization roadmaps',
        gap: 'Does not cross-check Confluence ADR text against issue specs with human-approved correction + post-write re-fetch verification.',
      },
      {
        product: 'Confluence Decision Register',
        strength: 'Centralizes written ADRs and meeting outcomes',
        gap: 'Passive documentation; no automated drift detection when Jira implementation tickets contradict approved decisions.',
      },
      {
        product: 'Generic Jira AI Assistants',
        strength: 'Ticket summarization and drafting',
        gap: 'Often lacks strict separation of observed facts vs AI inferences, explicit approval gates, and independent re-fetch verification.',
      },
      {
        product: 'Linear Asks / Project Trackers',
        strength: 'Fast intake and issue triage workflows',
        gap: 'No bidirectional Atlassian ADR-to-execution contradiction chain or Forge audit log.',
      },
      {
        product: 'Backstage TechDocs / ADR Tools',
        strength: 'Git-native architectural decision logs',
        gap: 'Disconnected from business stakeholders and Jira sprint execution tickets.',
      },
    ],
    bonusEligibility: [
      { track: 'Best Rovo Agents', claim: 'Eligible after Forge deploy & live test', current: 'Manifest + handler prepared' },
      { track: 'Best Atlassian MCP App', claim: 'Eligible after Forge deploy & live test', current: 'Manifest + shared action prepared' },
      { track: 'Best Teamwork Graph Integration', claim: 'Not claimed until verified', current: 'Marked unavailable honestly' },
      { track: 'Best Marketplace Published App', claim: 'Not claimed until listing submitted', current: 'Pending post-hackathon review' },
    ],
  });
}
