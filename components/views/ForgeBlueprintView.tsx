'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Loader2 } from 'lucide-react';
import type { ConfigStatus } from '@/lib/domain/types';

interface BlueprintData {
  config: ConfigStatus;
  manifestYaml: string;
  verifiedModules: Array<{ name: string; status: string; verification: string }>;
  competitiveMatrix: Array<{ product: string; strength: string; gap: string }>;
  bonusEligibility: Array<{ track: string; claim: string; current: string }>;
}

export default function ForgeBlueprintView() {
  const [data, setData] = useState<BlueprintData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/forge-blueprint')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load Forge blueprint.');
        return res.json();
      })
      .then((json: BlueprintData) => {
        if (active) setData(json);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load blueprint.');
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCopy() {
    if (!data?.manifestYaml) return;
    try {
      await navigator.clipboard.writeText(data.manifestYaml);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  if (error) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-sm text-[#B91C1C]">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-10 flex items-center justify-center gap-2 text-sm text-slate-600">
        <Loader2 className="w-4 h-4 animate-spin" />
        Loading Atlassian Forge blueprint...
      </div>
    );
  }

  const configRows = [
    {
      label: 'Atlassian Cloud Live REST Sync',
      configured: data.config.atlassianConfigured,
      detail: data.config.atlassianConfigured
        ? `Configured for ${data.config.atlassianBaseUrlHost}`
        : 'Set ATLASSIAN_BASE_URL, ATLASSIAN_EMAIL, ATLASSIAN_API_TOKEN in Settings > Secrets',
    },
    {
      label: 'Gemini Semantic Reasoning',
      configured: data.config.geminiConfigured,
      detail: data.config.geminiConfigured
        ? 'Server-side Gemini API key detected'
        : 'Optional — deterministic analysis remains active when unset',
    },
    {
      label: 'Feedback Email Delivery (Resend)',
      configured: data.config.emailProviderConfigured,
      detail: data.config.emailProviderConfigured
        ? `Sending to ${data.config.emailDestination}`
        : `Set RESEND_API_KEY in Settings > Secrets to email ${data.config.emailDestination}`,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-[#0B1220]">
          Atlassian Forge Blueprint
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Verified architecture, least-privilege manifest, Codegeist 2026 bonus track honesty
          matrix, and server-side integration readiness.
        </p>
      </div>

      {/* Integration readiness */}
      <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-[#0B1220]">
            Environment Integration Readiness
          </h2>
        </div>
        <div className="divide-y divide-slate-200">
          {configRows.map((row) => (
            <div
              key={row.label}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
            >
              <div>
                <p className="text-sm font-medium text-[#0B1220]">{row.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{row.detail}</p>
              </div>
              <span
                className={`text-xs whitespace-nowrap shrink-0 font-semibold ${
                  row.configured ? 'text-[#15803D]' : 'text-[#B45309]'
                }`}
              >
                {row.configured ? 'Configured' : 'Not Configured'}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Verified Manifest */}
      <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#0B1220]">
              Exportable Forge Manifest (`forge-app/manifest.yml`)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Node.js 22.x runtime · Jira REST API v3 (`/search/jql`) · Confluence REST API v2 ·
              `@forge/kvs` · Rovo & MCP shared action
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy YAML'}
          </button>
        </div>
        <pre className="p-6 bg-[#0B1220] text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
          {data.manifestYaml}
        </pre>
      </section>

      {/* Bonus Eligibility & Module Truth Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-[#0B1220]">
              Verified Forge Modules
            </h2>
          </div>
          <div className="divide-y divide-slate-200">
            {data.verifiedModules.map((mod) => (
              <div key={mod.name} className="px-6 py-4">
                <p className="text-xs text-slate-500">
                  <span className="font-mono font-semibold text-[#0B1220]">{mod.name}</span>
                  <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                  <span>{mod.status}</span>
                </p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{mod.verification}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-[#0B1220]">
              Codegeist 2026 Bonus Category Honesty Matrix
            </h2>
          </div>
          <div className="divide-y divide-slate-200">
            {data.bonusEligibility.map((item) => (
              <div key={item.track} className="px-6 py-4">
                <p className="text-sm font-medium text-[#0B1220]">{item.track}</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {item.claim} · <span className="text-slate-500">{item.current}</span>
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Competitive Research Matrix */}
      <section className="rounded-lg border border-slate-200 bg-white overflow-x-auto">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-[#0B1220]">
            Competitive Differentiation (Phase 1 Research)
          </h2>
        </div>
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-3 px-6">Product Category</th>
              <th className="py-3 px-6">Existing Strength</th>
              <th className="py-3 px-6">Gap Closed by NIRNAY</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {data.competitiveMatrix.map((row) => (
              <tr key={row.product}>
                <td className="py-3.5 px-6 font-semibold text-[#0B1220]">{row.product}</td>
                <td className="py-3.5 px-6">{row.strength}</td>
                <td className="py-3.5 px-6">{row.gap}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
