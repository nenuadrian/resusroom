import { CheckCircle2, RotateCcw, ShieldAlert } from 'lucide-react';
import { EmergencyCase } from '../types/escape';

interface CaseDebriefViewProps {
  activeCase: EmergencyCase;
  outcome: 'VICTORY' | 'TIMEOUT';
  timeRemainingSec: number;
  totalDurationSec: number;
  correctAttempts: number;
  totalAttempts: number;
  penaltiesSec: number;
  onReplay: () => void;
  onReturnToCases: () => void;
}

function formatMMSS(sec: number): string {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function CaseDebriefView({
  activeCase,
  outcome,
  timeRemainingSec,
  totalDurationSec,
  correctAttempts,
  totalAttempts,
  penaltiesSec,
  onReplay,
  onReturnToCases,
}: CaseDebriefViewProps) {
  const isVictory = outcome === 'VICTORY';
  const accuracy =
    totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 100;
  const elapsedSec = Math.max(0, totalDurationSec - timeRemainingSec);

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8">
      {/* Outcome Header Card */}
      <section
        className={`p-7 rounded-xl border ${
          isVictory
            ? 'bg-emerald-50/70 border-emerald-200'
            : 'bg-rose-50/70 border-rose-200'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div
              className={`inline-flex items-center gap-2 text-xs font-mono font-semibold ${
                isVictory ? 'text-emerald-800' : 'text-rose-800'
              }`}
            >
              {isVictory ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  <span>ALL 4 LOCKS CRACKED · PATIENT STABILIZED</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4 text-rose-600" aria-hidden="true" />
                  <span>STABILITY TIMER EXPIRED · CODE BLUE DEBRIEF</span>
                </>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {isVictory
                ? `${activeCase.bayName} Cleared: ${activeCase.title}`
                : `${activeCase.bayName} Timeout: ${activeCase.title}`}
            </h1>

            <p className="text-sm text-slate-700 leading-relaxed">
              {isVictory
                ? `You stabilized ${activeCase.patient.name} (${activeCase.patient.ageSex}) and unlocked all resuscitation protocols before transfer.`
                : `Patient stability reached 00:00 on ${activeCase.patient.name}. Review the station pearls below and retry the bay to improve resuscitation speed.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={onReturnToCases}
              className="px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              All Cases
            </button>
          </div>
        </div>
      </section>

      {/* Tabular Performance Metrics */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-slate-200">
          <div className="text-xs text-slate-500">Time Remaining</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {formatMMSS(timeRemainingSec)}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white border border-slate-200">
          <div className="text-xs text-slate-500">Total Case Time</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {formatMMSS(elapsedSec)}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white border border-slate-200">
          <div className="text-xs text-slate-500">Clinical Accuracy</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {accuracy}%
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white border border-slate-200">
          <div className="text-xs text-slate-500">Time Penalties</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            -{penaltiesSec}s
          </div>
        </div>
      </section>

      {/* Station-by-Station Clinical Pearls */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-900">High-Yield Resuscitation Pearls</h2>
        </div>

        <div className="divide-y divide-slate-100">
          {activeCase.stations.map((station) => (
            <div key={station.id} className="p-6 space-y-1.5">
              <p className="text-xs font-mono text-sky-700 font-medium">
                {station.number} · {station.title}
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">{station.clinicalPearl}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
