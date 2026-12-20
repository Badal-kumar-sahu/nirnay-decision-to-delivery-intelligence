'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckSquare,
  FileSearch,
  GitBranch,
  History,
  Layers,
  LayoutDashboard,
  Loader2,
  Mail,
  Menu,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { ConfigStatus, WorkspaceState } from '@/lib/domain/types';
import ContactModal from './ContactModal';
import ApprovalCentreView from './views/ApprovalCentreView';
import AuditTrailView from './views/AuditTrailView';
import DecisionsView from './views/DecisionsView';
import FindingsView from './views/FindingsView';
import ForgeBlueprintView from './views/ForgeBlueprintView';
import OverviewView, { type NavSection } from './views/OverviewView';
import VerificationView from './views/VerificationView';

interface NirnayWorkspaceProps {
  initialWorkspace: WorkspaceState;
  initialConfig: ConfigStatus;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'decisions', label: 'Decision Explorer', icon: FileSearch },
  { id: 'findings', label: 'Execution Intelligence', icon: GitBranch },
  { id: 'approvals', label: 'Approval Centre', icon: CheckSquare },
  { id: 'verification', label: 'Verification', icon: ShieldCheck },
  { id: 'audit', label: 'Audit Trail', icon: History },
  { id: 'forge', label: 'Forge Blueprint', icon: Layers },
];

export default function NirnayWorkspace({
  initialWorkspace,
  initialConfig,
}: NirnayWorkspaceProps) {
  const [workspace, setWorkspace] = useState<WorkspaceState>(initialWorkspace);
  const [config, setConfig] = useState<ConfigStatus>(initialConfig);
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [focusedFindingId, setFocusedFindingId] = useState<string | undefined>(undefined);
  const [focusedProposalId, setFocusedProposalId] = useState<string | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<{
    type: 'info' | 'error';
    text: string;
  } | null>(null);

  const pendingApprovals = workspace.proposals.filter(
    (p) => p.status === 'pending_review' || p.status === 'approved'
  ).length;

  function navigateTo(section: NavSection, targetId?: string) {
    setActiveSection(section);
    setMobileMenuOpen(false);
    if (section === 'findings') {
      setFocusedFindingId(targetId);
    } else if (section === 'approvals') {
      setFocusedProposalId(targetId);
    }
  }

  async function handleSync(mode: 'auto' | 'fixture' | 'live_atlassian' = 'auto') {
    setSyncing(true);
    setBannerMessage(null);
    try {
      const res = await fetch('/api/sync', {
        signal: AbortSignal.timeout(30000), method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBannerMessage({
          type: 'error',
          text: data.error ?? 'Context synchronization failed.',
        });
        return;
      }
      setWorkspace(data.workspace);
      if (data.config) setConfig(data.config);
      setBannerMessage({
        type: 'info',
        text:
          data.workspace.mode === 'live_atlassian'
            ? `Synced live Atlassian Cloud context (${data.workspace.decisions.length} decisions, ${data.workspace.issues.length} issues).`
            : `Synchronized labeled demonstration fixtures (${data.workspace.decisions.length} decisions, ${data.workspace.issues.length} issues).`,
      });
    } catch {
      setBannerMessage({
        type: 'error',
        text: 'Network error during context sync.',
      });
    } finally {
      setSyncing(false);
    }
  }

  async function handleAnalyze() {
    setAnalyzing(true);
    setBannerMessage(null);
    try {
      const res = await fetch('/api/analyze', { signal: AbortSignal.timeout(30000), method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setBannerMessage({ type: 'error', text: data.error ?? 'Analysis failed.' });
        return;
      }
      setWorkspace(data.workspace);
      if (data.config) setConfig(data.config);
      setBannerMessage({
        type: 'info',
        text: data.aiResult?.note ?? 'Execution gap analysis completed.',
      });
    } catch {
      setBannerMessage({ type: 'error', text: 'Network error while running analysis.' });
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleReset() {
    setResetting(true);
    setBannerMessage(null);
    try {
      const res = await fetch('/api/workspace/reset', { signal: AbortSignal.timeout(30000), method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setWorkspace(data.workspace);
        if (data.config) setConfig(data.config);
        setFocusedFindingId(undefined);
        setFocusedProposalId(undefined);
        setBannerMessage({
          type: 'info',
          text: 'Workspace reset to baseline demonstration fixtures.',
        });
      }
    } catch {
      setBannerMessage({ type: 'error', text: 'Could not reset workspace.' });
    } finally {
      setResetting(false);
    }
  }

  async function refreshWorkspace() {
    try {
      const res = await fetch('/api/workspace', { signal: AbortSignal.timeout(15000) });
      if (res.ok) {
        const data = await res.json();
        setWorkspace(data.workspace);
        setConfig(data.config);
      }
    } catch {
      setBannerMessage({ type: 'error', text: 'Refresh failed. Reload to check the latest state.' });
    }
  }

  const activeNavItem = NAV_ITEMS.find((i) => i.id === activeSection) ?? NAV_ITEMS[0];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B1220] text-slate-200">
      <div className="px-6 py-6 border-b border-slate-800/80 flex items-center justify-between">
        <div>
          <p className="text-lg font-bold tracking-tight text-white font-display whitespace-nowrap">
            NIRNAY
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5 whitespace-nowrap">
            निर्णय · From Decision to Outcome
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`w-full flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#1B2942] text-white'
                  : 'text-slate-300 hover:bg-[#111B2E] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-[#F59E0B]' : 'text-slate-400'}`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'approvals' && pendingApprovals > 0 && (
                <span className="text-xs font-mono tabular-nums text-[#F59E0B] ml-2">
                  {pendingApprovals}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-slate-800/80 space-y-3 text-xs">
        <div className="px-2">
          <p className="text-slate-400 font-medium">Data Source</p>
          <p className="text-slate-200 mt-0.5">
            {workspace.mode === 'live_atlassian'
              ? `Live: ${config.atlassianBaseUrlHost ?? 'Atlassian Cloud'}`
              : 'Demonstration Fixtures'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            setContactOpen(true);
          }}
          className="w-full flex items-center gap-2.5 rounded-md border border-slate-700/80 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-[#111B2E] hover:text-white transition-colors"
        >
          <Mail className="w-4 h-4 text-[#F59E0B]" />
          Contact & Feedback
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 bg-[#0B1220]/60"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: -264 }}
              animate={{ x: 0 }}
              exit={{ x: -264 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-64 max-w-[82vw] h-full z-50"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-md p-2 text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">Workspace</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-[#0B1220] truncate">{activeNavItem.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={analyzing || syncing}
              onClick={handleAnalyze}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              {analyzing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#C25A18]" />
              )}
              <span className="hidden sm:inline">Run Analysis</span>
            </button>
            <button
              type="button"
              disabled={syncing || analyzing}
              onClick={() => handleSync('auto')}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0B1220] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1B2942] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              {syncing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              Sync Context
            </button>
          </div>
        </header>

        {/* Transparent data-source disclosure banner */}
        {workspace.mode === 'fixture' && (
          <div className="bg-[#FFF7ED] border-b border-[#FED7AA] px-4 sm:px-6 lg:px-8 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#9A3412]">
            <p>
              <strong className="font-semibold">Demonstration Fixtures Active:</strong> Records
              shown below are clearly labeled test fixtures implementing the ADR-042 (PostgreSQL 16)
              vs ENG-214 (MongoDB) workflow. Connect server-side Atlassian credentials for live
              Cloud sync.
            </p>
            <button
              type="button"
              onClick={handleReset}
              disabled={resetting}
              className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 hover:text-[#7C2D12] whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <RotateCcw className="w-3 h-3" />
              {resetting ? 'Resetting...' : 'Reset Demo'}
            </button>
          </div>
        )}

        {/* Transient status banner */}
        {bannerMessage && (
          <div
            className={`px-4 sm:px-6 lg:px-8 py-2.5 border-b text-xs flex items-center justify-between gap-3 ${
              bannerMessage.type === 'error'
                ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                : 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
            }`}
            role="status"
          >
            <span>{bannerMessage.text}</span>
            <button
              type="button"
              onClick={() => setBannerMessage(null)}
              aria-label="Dismiss message"
              className="p-0.5 hover:opacity-70"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Main view content */}
        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeSection === 'overview' && (
                <OverviewView workspace={workspace} onNavigate={navigateTo} />
              )}
              {activeSection === 'decisions' && (
                <DecisionsView
                  workspace={workspace}
                  onInspectIssueFinding={(decisionId) => {
                    const match = workspace.findings.find((f) => f.decisionId === decisionId);
                    navigateTo('findings', match?.id);
                  }}
                />
              )}
              {activeSection === 'findings' && (
                <FindingsView
                  key={focusedFindingId ?? 'findings-default'}
                  workspace={workspace}
                  initialFindingId={focusedFindingId}
                  onOpenProposal={(proposalId) => navigateTo('approvals', proposalId)}
                />
              )}
              {activeSection === 'approvals' && (
                <ApprovalCentreView
                  key={focusedProposalId ?? 'approvals-default'}
                  workspace={workspace}
                  config={config}
                  initialProposalId={focusedProposalId}
                  onWorkspaceUpdated={(ws, cfg) => {
                    setWorkspace(ws);
                    setConfig(cfg);
                  }}
                  onOpenVerification={() => navigateTo('verification')}
                />
              )}
              {activeSection === 'verification' && (
                <VerificationView
                  workspace={workspace}
                  onOpenApprovals={() => navigateTo('approvals')}
                />
              )}
              {activeSection === 'audit' && <AuditTrailView workspace={workspace} />}
              {activeSection === 'forge' && <ForgeBlueprintView />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Quiet footer with Contact link */}
        <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-[1320px] mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
            <p>
              NIRNAY — Decision-to-Delivery Intelligence · Built for Atlassian Codegeist 2026 by
              Badal Kumar Sahu
            </p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => navigateTo('forge')}
                className="hover:text-[#0B1220] transition-colors whitespace-nowrap"
              >
                Forge Architecture
              </button>
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                className="font-medium text-[#C25A18] hover:text-[#9F4610] transition-colors whitespace-nowrap"
              >
                Contact & Feedback
              </button>
            </div>
          </div>
        </footer>
      </div>

      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        onSubmitted={refreshWorkspace}
      />
    </div>
  );
}

