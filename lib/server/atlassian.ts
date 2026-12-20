import { extractDecisionsFromConfluenceText, withRevisionHash } from '@/lib/domain/engine';
import type { Decision, IssueReference, Project } from '@/lib/domain/types';

function getAtlassianCredentials(): {
  baseUrl: string;
  authHeader: string;
} | null {
  const rawBase = process.env.ATLASSIAN_BASE_URL?.trim() || '';
  const email = process.env.ATLASSIAN_EMAIL?.trim() || '';
  const token = process.env.ATLASSIAN_API_TOKEN?.trim() || '';
  if (!rawBase || !email || !token) return null;

  const parsed = new URL(rawBase);
  if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.atlassian.net')) {
    throw new Error('ATLASSIAN_BASE_URL must be an HTTPS *.atlassian.net origin.');
  }

  const normalized = parsed.origin;
  const authHeader = `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`;
  return { baseUrl: normalized, authHeader };
}

function adfToPlainText(node: unknown): string {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (typeof node !== 'object') return '';
  const obj = node as { text?: string; content?: unknown[] };
  const parts: string[] = [];
  if (typeof obj.text === 'string') parts.push(obj.text);
  if (Array.isArray(obj.content)) {
    for (const child of obj.content) {
      parts.push(adfToPlainText(child));
    }
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

function stripHtmlTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function fetchLiveAtlassianContext(): Promise<{
  projects: Project[];
  decisions: Decision[];
  issues: IssueReference[];
}> {
  const creds = getAtlassianCredentials();
  if (!creds) {
    throw new Error(
      'Atlassian Cloud credentials are not configured. Set ATLASSIAN_BASE_URL, ATLASSIAN_EMAIL, and ATLASSIAN_API_TOKEN in Settings > Secrets.'
    );
  }

  const headers = {
    Authorization: creds.authHeader,
    Accept: 'application/json',
  };

  // 1. Jira Projects
  const projRes = await fetch(`${creds.baseUrl}/rest/api/3/project/search?maxResults=25`, {
    headers,
    signal: AbortSignal.timeout(12000),
  });
  if (!projRes.ok) {
    throw new Error(`Jira projects request failed (HTTP ${projRes.status}). Check permissions and credentials.`);
  }
  const projJson = (await projRes.json()) as {
    values?: Array<{ id: string; key: string; name: string; lead?: { displayName?: string } }>;
  };
  const projects: Project[] = (projJson.values ?? []).map((p) => ({
    id: p.id,
    key: p.key,
    name: p.name,
    lead: p.lead?.displayName ?? 'Unassigned',
    url: `${creds.baseUrl}/jira/software/projects/${encodeURIComponent(p.key)}/boards`,
  }));

  // 2. Jira Issues using current REST API v3 /search/jql endpoint
  const jql = encodeURIComponent('updated >= -90d ORDER BY updated DESC');
  const issueRes = await fetch(
    `${creds.baseUrl}/rest/api/3/search/jql?jql=${jql}&maxResults=40&fields=summary,description,status,priority,assignee,labels,project,updated,issuelinks`,
    {
      headers,
      signal: AbortSignal.timeout(15000),
    }
  );
  if (!issueRes.ok) {
    throw new Error(`Jira JQL search failed (HTTP ${issueRes.status}).`);
  }
  const issueJson = (await issueRes.json()) as {
    issues?: Array<{
      id: string;
      key: string;
      fields: {
        summary?: string;
        description?: unknown;
        status?: { name?: string };
        priority?: { name?: string };
        assignee?: { displayName?: string } | null;
        labels?: string[];
        project?: { key?: string };
        updated?: string;
        issuelinks?: Array<{ type?: { name?: string }; inwardIssue?: { key?: string } }>;
      };
    }>;
  };

  const issues: IssueReference[] = (issueJson.issues ?? []).map((raw) => {
    const priorityName = raw.fields.priority?.name ?? 'Medium';
    const mappedPriority: IssueReference['priority'] =
      priorityName === 'Highest' || priorityName === 'High' || priorityName === 'Low'
        ? priorityName
        : 'Medium';
    const blockedBy = (raw.fields.issuelinks ?? [])
      .filter((l) => l.type?.name?.toLowerCase().includes('block') && l.inwardIssue?.key)
      .map((l) => l.inwardIssue!.key!);

    return withRevisionHash({
      id: raw.id,
      key: raw.key,
      projectKey: raw.fields.project?.key ?? 'JIRA',
      summary: raw.fields.summary ?? raw.key,
      description: adfToPlainText(raw.fields.description) || 'No description provided.',
      status: raw.fields.status?.name ?? 'Unknown',
      priority: mappedPriority,
      assignee: raw.fields.assignee?.displayName ?? null,
      url: `${creds.baseUrl}/browse/${encodeURIComponent(raw.key)}`,
      labels: raw.fields.labels ?? [],
      blockedBy,
      updatedAt: raw.fields.updated ?? new Date().toISOString(),
      isFixture: false,
    });
  });

  // 3. Confluence REST API v2 Pages
  const confRes = await fetch(
    `${creds.baseUrl}/wiki/api/v2/pages?limit=25&body-format=storage`,
    {
      headers,
      signal: AbortSignal.timeout(15000),
    }
  );
  const decisions: Decision[] = [];
  if (confRes.ok) {
    const confJson = (await confRes.json()) as {
      results?: Array<{
        id: string;
        title: string;
        spaceId?: string;
        version?: { createdAt?: string };
        _links?: { webui?: string };
        body?: { storage?: { value?: string } };
      }>;
    };
    for (const page of confJson.results ?? []) {
      const plainText = stripHtmlTags(page.body?.storage?.value ?? '');
      const webUrl = page._links?.webui
        ? `${creds.baseUrl}/wiki${page._links.webui}`
        : `${creds.baseUrl}/wiki/pages/viewpage.action?pageId=${encodeURIComponent(page.id)}`;
      const extracted = extractDecisionsFromConfluenceText({
        pageId: page.id,
        title: page.title,
        spaceKey: page.spaceId ?? 'WIKI',
        url: webUrl,
        plainText,
        lastModified: page.version?.createdAt ?? new Date().toISOString(),
      });
      if (extracted) {
        decisions.push(extracted);
      }
    }
  }

  return { projects, decisions, issues };
}

export async function fetchSingleJiraIssueLive(issueKey: string): Promise<IssueReference> {
  const creds = getAtlassianCredentials();
  if (!creds) {
    throw new Error('Atlassian Cloud credentials are not configured.');
  }
  const safeKey = issueKey.trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9_]{1,15}-\d+$/.test(safeKey)) {
    throw new Error('Invalid Jira issue key format.');
  }

  const res = await fetch(
    `${creds.baseUrl}/rest/api/3/issue/${encodeURIComponent(safeKey)}?fields=summary,description,status,priority,assignee,labels,project,updated,issuelinks`,
    {
      headers: {
        Authorization: creds.authHeader,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(12000),
    }
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch Jira issue ${safeKey} (HTTP ${res.status}).`);
  }
  const raw = (await res.json()) as {
    id: string;
    key: string;
    fields: {
      summary?: string;
      description?: unknown;
      status?: { name?: string };
      priority?: { name?: string };
      assignee?: { displayName?: string } | null;
      labels?: string[];
      project?: { key?: string };
      updated?: string;
      issuelinks?: Array<{ type?: { name?: string }; inwardIssue?: { key?: string } }>;
    };
  };
  const priorityName = raw.fields.priority?.name ?? 'Medium';
  const mappedPriority: IssueReference['priority'] =
    priorityName === 'Highest' || priorityName === 'High' || priorityName === 'Low'
      ? priorityName
      : 'Medium';

  return withRevisionHash({
    id: raw.id,
    key: raw.key,
    projectKey: raw.fields.project?.key ?? 'JIRA',
    summary: raw.fields.summary ?? raw.key,
    description: adfToPlainText(raw.fields.description),
    status: raw.fields.status?.name ?? 'Unknown',
    priority: mappedPriority,
    assignee: raw.fields.assignee?.displayName ?? null,
    url: `${creds.baseUrl}/browse/${encodeURIComponent(raw.key)}`,
    labels: raw.fields.labels ?? [],
    blockedBy: (raw.fields.issuelinks ?? [])
      .filter((l) => l.type?.name?.toLowerCase().includes('block') && l.inwardIssue?.key)
      .map((l) => l.inwardIssue!.key!),
    updatedAt: raw.fields.updated ?? new Date().toISOString(),
    isFixture: false,
  });
}

export async function updateJiraIssueDescriptionLive(
  issueKey: string,
  newDescription: string
): Promise<{ httpStatus: number }> {
  const creds = getAtlassianCredentials();
  if (!creds) {
    throw new Error('Atlassian Cloud credentials are not configured.');
  }
  const safeKey = issueKey.trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9_]{1,15}-\d+$/.test(safeKey)) {
    throw new Error('Invalid Jira issue key format.');
  }

  const adfDocument = {
    type: 'doc',
    version: 1,
    content: newDescription.split(/\n+/).map((line) => ({
      type: 'paragraph',
      content: line.trim() ? [{ type: 'text', text: line }] : [],
    })),
  };

  const res = await fetch(`${creds.baseUrl}/rest/api/3/issue/${encodeURIComponent(safeKey)}`, {
    method: 'PUT',
    headers: {
      Authorization: creds.authHeader,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fields: {
        description: adfDocument,
      },
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    throw new Error(`Jira update failed for ${safeKey} (HTTP ${res.status}).`);
  }

  return { httpStatus: res.status };
}
