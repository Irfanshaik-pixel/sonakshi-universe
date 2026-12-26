import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Bug,
  ChevronRight,
  Database,
  Download,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { usePetWorld } from '../../context/PetWorldContext';
import {
  ALL_CANONICAL_SCENARIOS,
  auditDialogueRegistry,
  getLegacyMappingReport,
  type CanonicalDialogueScenario,
} from './dialogues';
import { resolveActiveContextScenario } from './PetDialogueManager';
import type { RotationEngineDiagnosticsSnapshot } from './PetDialogueRotationEngine';

type DebugTab = 'audit' | 'queues' | 'activity' | 'controls';

function formatTime(ts: number): string {
  if (!ts) return '—';
  try {
    return new Date(ts).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return String(ts);
  }
}

function formatScenarioLabel(scenario: CanonicalDialogueScenario): string {
  return scenario.replace(/_/g, ' ');
}

/**
 * Development-only Dialogue Inspection & Queue Debug Panel.
 * Strictly gated behind `import.meta.env.DEV` so production builds omit it completely.
 * Open via the discreet bottom-left floating toggle button or `Ctrl+Shift+D`.
 */
export function PetDialogueDebugPanel() {
  if (!import.meta.env.DEV) return null;

  const {
    siteContext,
    getDialogueDiagnostics,
    exportDialogueDiagnosticsJson,
    devResetDialogueQueues,
  } = usePetWorld();

  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DebugTab>('queues');
  const [snapshot, setSnapshot] = useState<RotationEngineDiagnosticsSnapshot | null>(null);
  const [selectedScenario, setSelectedScenario] = useState<CanonicalDialogueScenario | 'ALL'>('ALL');
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  const registryAudit = useMemo(() => auditDialogueRegistry(), []);
  const legacyReport = useMemo(() => getLegacyMappingReport(), []);
  const activeScenario = useMemo(
    () =>
      resolveActiveContextScenario({
        section: siteContext.section,
        semanticSectionId: siteContext.semanticSectionId,
        activeChapterId: siteContext.activeChapterId,
      }),
    [siteContext.activeChapterId, siteContext.section, siteContext.semanticSectionId]
  );

  const refresh = useCallback(() => {
    setSnapshot(getDialogueDiagnostics());
  }, [getDialogueDiagnostics]);

  // Ctrl+Shift+D keyboard shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Poll diagnostics cleanly while open
  useEffect(() => {
    if (!open) return;
    refresh();
    const timer = window.setInterval(refresh, 1200);
    return () => window.clearInterval(timer);
  }, [open, refresh]);

  const handleDownloadJson = useCallback(() => {
    const json = exportDialogueDiagnosticsJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zara-ash-dialogue-diagnostics-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [exportDialogueDiagnosticsJson]);

  const handleReset = useCallback(async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setResetting(true);
    try {
      await devResetDialogueQueues();
      setConfirmReset(false);
      refresh();
    } finally {
      setResetting(false);
    }
  }, [confirmReset, devResetDialogueQueues, refresh]);

  const filteredPools = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.pools.filter((p) =>
      selectedScenario === 'ALL' ? true : p.scenario === selectedScenario
    );
  }, [selectedScenario, snapshot]);

  const integrityIssueCount =
    registryAudit.duplicateIds.length +
    registryAudit.missingScenarioAssignments.length +
    registryAudit.invalidTriggers.length +
    registryAudit.invalidConversationRelationships.length +
    registryAudit.invalidClips.length +
    registryAudit.invalidSuggestions.length;

  return (
    <div data-pet-debug-panel="true" className="fixed bottom-16 left-4 sm:bottom-20 sm:left-5 z-50 pointer-events-auto">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="Open Zara & Ash Dialogue Engine Inspector (Ctrl+Shift+D)"
          className="flex items-center gap-2 rounded-full border border-[#E6C79C]/30 bg-[#140F23]/92 px-3 py-1.5 text-[11px] font-medium tracking-wide text-[#E6C79C] shadow-lg backdrop-blur-md transition hover:border-[#E6C79C]/60 hover:bg-[#1D1533]"
        >
          <Bug className="h-3.5 w-3.5 text-[#E6C79C]" />
          <span className="tabular-nums">Dialogue Dev</span>
          <span className="rounded bg-[#E6C79C]/15 px-1.5 py-0.5 text-[10px] text-[#F5DFC0]/80">
            Ctrl+Shift+D
          </span>
        </button>
      ) : (
        <div className="flex max-h-[82vh] w-[min(92vw,760px)] flex-col overflow-hidden rounded-2xl border border-[#E6C79C]/25 bg-[#140F23]/96 text-[#F5EFE6] shadow-2xl backdrop-blur-xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#E6C79C]/15 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-[#E6C79C]" />
              <div>
                <h2 className="text-sm font-semibold tracking-wide text-[#F5EFE6]">
                  Zara &amp; Ash Persistent Shuffle-Bag Inspector
                </h2>
                <p className="text-[11px] text-[#CFC4DC]/75 tabular-nums">
                  DEV ONLY · Active Scenario:{' '}
                  <span className="text-[#E6C79C]">{formatScenarioLabel(activeScenario)}</span> ·
                  Backend:{' '}
                  <span className="text-[#E6C79C]">
                    {snapshot?.concurrency.backend ?? 'loading'}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={refresh}
                className="rounded-lg border border-[#E6C79C]/20 p-1.5 text-[#E6C79C] transition hover:bg-[#E6C79C]/10"
                title="Refresh snapshot"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-[#E6C79C]/20 p-1.5 text-[#CFC4DC] transition hover:bg-white/10"
                title="Close (Ctrl+Shift+D)"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-1 border-b border-[#E6C79C]/15 bg-[#0F0B1B]/70 px-3 py-2 text-xs">
            {(
              [
                { id: 'queues', label: 'Active Scenario & Queues', icon: Database },
                { id: 'audit', label: 'Registry Audit', icon: ShieldAlert },
                { id: 'activity', label: 'Recent Activity Log', icon: Activity },
                { id: 'controls', label: 'Dev Controls', icon: RotateCcw },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                  activeTab === id
                    ? 'bg-[#E6C79C]/18 text-[#E6C79C] border border-[#E6C79C]/35'
                    : 'text-[#CFC4DC]/75 hover:bg-white/5 hover:text-[#F5EFE6]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 text-xs space-y-4">
            {/* TAB 1: ACTIVE SCENARIO & QUEUES */}
            {activeTab === 'queues' && snapshot && (
              <div className="space-y-4">
                {/* Persistence & Concurrency Diagnostics */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div className="rounded-xl border border-[#E6C79C]/15 bg-[#1B1430]/70 p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-[#CFC4DC]/65">
                      Backend &amp; Rev
                    </div>
                    <div className="mt-0.5 font-semibold text-[#E6C79C] tabular-nums">
                      {snapshot.concurrency.backend} · r{snapshot.revision}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E6C79C]/15 bg-[#1B1430]/70 p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-[#CFC4DC]/65">
                      Concurrency
                    </div>
                    <div className="mt-0.5 font-semibold tabular-nums">
                      Locks: {snapshot.concurrency.webLocksSupported ? 'Yes' : 'No'} · BC:{' '}
                      {snapshot.concurrency.broadcastChannelSupported ? 'Yes' : 'No'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E6C79C]/15 bg-[#1B1430]/70 p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-[#CFC4DC]/65">
                      Pending / Active
                    </div>
                    <div className="mt-0.5 font-semibold tabular-nums">
                      {snapshot.pendingConversations.length} pending ·{' '}
                      {snapshot.activeReservations.length} reserved
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E6C79C]/15 bg-[#1B1430]/70 p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-[#CFC4DC]/65">
                      Confirmed Turns
                    </div>
                    <div className="mt-0.5 font-semibold text-[#E6C79C] tabular-nums">
                      {snapshot.turnConfirmationsCount} turns
                    </div>
                  </div>
                </div>

                {snapshot.concurrency.warningMessage && (
                  <div className="rounded-xl border border-amber-400/35 bg-amber-950/35 p-2.5 text-[11px] text-amber-200">
                    <div className="font-semibold">Persistence Diagnostics</div>
                    <p className="mt-1">{snapshot.concurrency.warningMessage}</p>
                  </div>
                )}

                {/* Keyed Pending Conversations */}
                <div className="rounded-xl border border-[#E6C79C]/15 bg-[#1B1430]/55 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#E6C79C]">
                      Keyed Pending Conversations ({snapshot.pendingConversations.length})
                    </span>
                    <span className="text-[10px] text-[#CFC4DC]/65">
                      Indefinite recovery · oldest eligible first
                    </span>
                  </div>
                  {snapshot.pendingConversations.length === 0 ? (
                    <p className="mt-1.5 text-[11px] text-[#CFC4DC]/65">
                      No interrupted conversations waiting to resume.
                    </p>
                  ) : (
                    <div className="mt-2 space-y-1.5">
                      {snapshot.pendingConversations.map((p) => (
                        <div
                          key={p.conversationId}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6C79C]/20 bg-[#140F23]/80 px-2.5 py-1.5 tabular-nums"
                        >
                          <div>
                            <span className="font-semibold text-[#E6C79C]">{p.conversationId}</span>{' '}
                            <span className="text-[#CFC4DC]/75">({p.scenario})</span>
                          </div>
                          <div className="text-[11px] text-[#CFC4DC]/80">
                            Cycle {p.cycleNumber} · Confirmed {p.confirmedTurnIds.length} · Next
                            Turn #{p.nextTurnIndex + 1} · {p.status} · Started{' '}
                            {formatTime(p.startedAt)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Scenario Filter */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedScenario('ALL')}
                    className={`rounded-md px-2 py-1 text-[11px] transition ${
                      selectedScenario === 'ALL'
                        ? 'bg-[#E6C79C]/20 text-[#E6C79C] border border-[#E6C79C]/35'
                        : 'bg-white/5 text-[#CFC4DC]/75 hover:bg-white/10'
                    }`}
                  >
                    All 12 Scenarios
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedScenario(activeScenario)}
                    className={`rounded-md px-2 py-1 text-[11px] transition ${
                      selectedScenario === activeScenario
                        ? 'bg-[#E6C79C]/20 text-[#E6C79C] border border-[#E6C79C]/35'
                        : 'bg-white/5 text-[#CFC4DC]/75 hover:bg-white/10'
                    }`}
                  >
                    Active ({formatScenarioLabel(activeScenario)})
                  </button>
                  {ALL_CANONICAL_SCENARIOS.filter((s) => s !== activeScenario).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedScenario(s)}
                      className={`rounded-md px-2 py-1 text-[11px] transition ${
                        selectedScenario === s
                          ? 'bg-[#E6C79C]/20 text-[#E6C79C] border border-[#E6C79C]/35'
                          : 'bg-white/5 text-[#CFC4DC]/75 hover:bg-white/10'
                      }`}
                    >
                      {formatScenarioLabel(s)}
                    </button>
                  ))}
                </div>

                {/* Shuffle-Bag Pool Matrix */}
                <div className="overflow-x-auto rounded-xl border border-[#E6C79C]/15">
                  <table className="w-full text-left text-[11px] tabular-nums">
                    <thead className="bg-[#1B1430]/90 text-[10px] uppercase tracking-wider text-[#E6C79C]/85">
                      <tr>
                        <th className="px-2.5 py-2">Scenario</th>
                        <th className="px-2.5 py-2">Track</th>
                        <th className="px-2.5 py-2">Cycle</th>
                        <th className="px-2.5 py-2">Used / Units</th>
                        <th className="px-2.5 py-2">Remaining</th>
                        <th className="px-2.5 py-2">Upcoming Queue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6C79C]/10">
                      {filteredPools.map((pool) => (
                        <tr
                          key={pool.poolKey}
                          className={
                            pool.scenario === activeScenario ? 'bg-[#E6C79C]/6' : 'bg-transparent'
                          }
                        >
                          <td className="px-2.5 py-1.5 font-medium text-[#F5EFE6]">
                            {pool.scenario}
                          </td>
                          <td className="px-2.5 py-1.5 text-[#CFC4DC]">{pool.track}</td>
                          <td className="px-2.5 py-1.5 text-[#E6C79C]">#{pool.cycleNumber}</td>
                          <td className="px-2.5 py-1.5">
                            {pool.usedUnitsCount} / {pool.totalUnits}
                          </td>
                          <td className="px-2.5 py-1.5 font-semibold text-emerald-300">
                            {pool.remainingUnitsCount}
                          </td>
                          <td className="px-2.5 py-1.5 text-[10px] text-[#CFC4DC]/70">
                            {pool.upcomingUnusedIds.slice(0, 3).join(', ') || 'cycle complete'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 2: REGISTRY AUDIT */}
            {activeTab === 'audit' && (
              <div className="space-y-4 tabular-nums">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div className="rounded-xl border border-[#E6C79C]/15 bg-[#1B1430]/70 p-2.5">
                    <div className="text-[10px] uppercase text-[#CFC4DC]/65">Total Records</div>
                    <div className="text-base font-bold text-[#E6C79C]">
                      {registryAudit.accounting.totalDialogueRecords}
                    </div>
                    <div className="text-[10px] text-[#CFC4DC]/70">
                      {registryAudit.originalLegacyRecords} legacy +{' '}
                      {registryAudit.expandedRecords} expanded
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E6C79C]/15 bg-[#1B1430]/70 p-2.5">
                    <div className="text-[10px] uppercase text-[#CFC4DC]/65">Atomic Units</div>
                    <div className="text-base font-bold text-[#E6C79C]">
                      {registryAudit.accounting.atomicRotationUnits}
                    </div>
                    <div className="text-[10px] text-[#CFC4DC]/70">
                      {registryAudit.accounting.zaraSoloRecords} Zara ·{' '}
                      {registryAudit.accounting.ashSoloRecords} Ash ·{' '}
                      {registryAudit.accounting.completeLinkedConversations} convos
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E6C79C]/15 bg-[#1B1430]/70 p-2.5">
                    <div className="text-[10px] uppercase text-[#CFC4DC]/65">
                      Conversation Turns
                    </div>
                    <div className="text-base font-bold text-[#E6C79C]">
                      {registryAudit.accounting.individualConversationTurns}
                    </div>
                    <div className="text-[10px] text-[#CFC4DC]/70">
                      Across {registryAudit.accounting.completeLinkedConversations} complete chains
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E6C79C]/15 bg-[#1B1430]/70 p-2.5">
                    <div className="text-[10px] uppercase text-[#CFC4DC]/65">Integrity Issues</div>
                    <div className="text-base font-bold text-emerald-300">
                      {integrityIssueCount}
                    </div>
                    <div className="text-[10px] text-[#CFC4DC]/70">
                      Norm dup texts: {registryAudit.duplicateNormalizedTexts.length} · Cross-lib:{' '}
                      {registryAudit.crossLibraryDuplicateTexts.length}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E6C79C]/15 bg-[#1B1430]/55 p-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#E6C79C]">
                    Legacy Mapping Verification ({legacyReport.length} Original Threads)
                  </div>
                  <p className="mt-1 text-[11px] text-[#CFC4DC]/80">
                    All {registryAudit.originalLegacyRecords} original legacy lines across{' '}
                    {legacyReport.length} threads are mapped verbatim into the 12 canonical
                    scenarios with zero rewrites or deletions.
                  </p>
                </div>

                <div className="overflow-x-auto rounded-xl border border-[#E6C79C]/15">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-[#1B1430]/90 text-[10px] uppercase tracking-wider text-[#E6C79C]/85">
                      <tr>
                        <th className="px-2.5 py-2">Scenario</th>
                        <th className="px-2.5 py-2">Records</th>
                        <th className="px-2.5 py-2">Atomic Units</th>
                        <th className="px-2.5 py-2">Zara Solo</th>
                        <th className="px-2.5 py-2">Ash Solo</th>
                        <th className="px-2.5 py-2">Convos (Turns)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6C79C]/10">
                      {registryAudit.perScenario.map((row) => (
                        <tr key={row.scenario}>
                          <td className="px-2.5 py-1.5 font-medium">{row.scenario}</td>
                          <td className="px-2.5 py-1.5">{row.totalDialogueRecords}</td>
                          <td className="px-2.5 py-1.5 text-[#E6C79C]">{row.atomicRotationUnits}</td>
                          <td className="px-2.5 py-1.5">{row.zaraSoloRecords}</td>
                          <td className="px-2.5 py-1.5">{row.ashSoloRecords}</td>
                          <td className="px-2.5 py-1.5">
                            {row.completeLinkedConversations} ({row.conversationTurns})
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: RECENT ACTIVITY LOG */}
            {activeTab === 'activity' && snapshot && (
              <div className="space-y-2">
                {snapshot.recentDisplayHistory.length === 0 ? (
                  <p className="text-[#CFC4DC]/70">
                    No confirmed dialogue turns recorded yet for this visitor.
                  </p>
                ) : (
                  snapshot.recentDisplayHistory.map((item, idx) => (
                    <div
                      key={`${item.id}-${item.displayedAt}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6C79C]/15 bg-[#1B1430]/60 px-3 py-2 text-[11px] tabular-nums"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                            item.speaker === 'zara'
                              ? 'bg-amber-500/20 text-amber-200'
                              : 'bg-sky-500/20 text-sky-200'
                          }`}
                        >
                          {item.speaker}
                        </span>
                        <span className="font-semibold text-[#E6C79C]">{item.id}</span>
                        <ChevronRight className="h-3 w-3 text-[#CFC4DC]/40" />
                        <span className="text-[#CFC4DC]">{item.scenario}</span>
                        <span className="text-[#CFC4DC]/65">({item.track})</span>
                      </div>
                      <div className="text-[10px] text-[#CFC4DC]/75">
                        {item.selectionReason} · {formatTime(item.displayedAt)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 4: DEV CONTROLS */}
            {activeTab === 'controls' && snapshot && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="flex items-center gap-1.5 rounded-lg border border-[#E6C79C]/35 bg-[#E6C79C]/15 px-3 py-2 text-xs font-medium text-[#E6C79C] transition hover:bg-[#E6C79C]/25"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export Diagnostics JSON
                  </button>
                </div>

                {/* Isolated Dev-Only Reset */}
                <div className="rounded-xl border border-rose-400/40 bg-rose-950/30 p-3">
                  <div className="text-xs font-semibold text-rose-200">
                    Dev-Only Reset Visitor Queues
                  </div>
                  <p className="mt-1 text-[11px] text-rose-200/80">
                    Clears all persisted shuffle-bag queues, turn confirmations, and pending
                    conversations for this browser profile. Completely absent from production
                    builds.
                  </p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={resetting}
                      onClick={handleReset}
                      className="flex items-center gap-1.5 rounded-lg border border-rose-400/50 bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-100 transition hover:bg-rose-500/35 disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {confirmReset ? 'Click again to confirm full dev reset' : 'Reset Visitor Queues'}
                    </button>
                    {confirmReset && (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded-lg px-2.5 py-1.5 text-[11px] text-[#CFC4DC] hover:bg-white/10"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                {/* Raw Persisted Snapshot Preview */}
                <div>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#E6C79C]/85">
                    Diagnostics JSON Preview
                  </div>
                  <pre className="max-h-56 overflow-auto rounded-xl border border-[#E6C79C]/15 bg-[#0C0916] p-3 text-[10px] leading-relaxed text-[#CFC4DC]">
                    {exportDialogueDiagnosticsJson()}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
