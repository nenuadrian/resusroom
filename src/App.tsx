import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Lock,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CaseDebriefView } from './components/CaseDebriefView';
import { CaseSelectionView } from './components/CaseSelectionView';
import { ClinicalChartPanel } from './components/ClinicalChartPanel';
import { EscapeLockPanel } from './components/EscapeLockPanel';
import { TelemetryMonitor } from './components/TelemetryMonitor';
import { EMERGENCY_CASES } from './data/cases';
import { CaseProgressRecord, VitalsSnapshot } from './types/escape';
import { soundEngine } from './utils/sound';

type AppScreen = 'CASES' | 'PLAYING' | 'DEBRIEF' | 'RECORDS';

const STORAGE_KEY = 'resusroom_progress_v1';

function loadProgress(): Record<string, CaseProgressRecord> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveProgress(data: Record<string, CaseProgressRecord>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues
  }
}

function formatTimer(sec: number): string {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('CASES');
  const [progressMap, setProgressMap] = useState<Record<string, CaseProgressRecord>>(() =>
    loadProgress()
  );

  // Active simulation state
  const [activeCaseId, setActiveCaseId] = useState<string>(EMERGENCY_CASES[0].id);
  const [stationIndex, setStationIndex] = useState(0);
  const [solvedStations, setSolvedStations] = useState<Record<string, boolean>>({});
  const [unlockedTokens, setUnlockedTokens] = useState<string[]>([]);
  const [unlockedPearls, setUnlockedPearls] = useState<string[]>([]);
  const [timeRemainingSec, setTimeRemainingSec] = useState(720);
  const [penaltiesSec, setPenaltiesSec] = useState(0);
  const [correctAttempts, setCorrectAttempts] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [outcome, setOutcome] = useState<'VICTORY' | 'TIMEOUT'>('VICTORY');
  const [muted, setMuted] = useState(false);

  const activeCase = useMemo(
    () => EMERGENCY_CASES.find((c) => c.id === activeCaseId) ?? EMERGENCY_CASES[0],
    [activeCaseId]
  );

  const currentStation = activeCase.stations[stationIndex];
  const totalDurationSec = activeCase.durationMinutes * 60;

  // Derive current patient vitals from highest consecutive solved station
  const currentVitals: VitalsSnapshot = useMemo(() => {
    let latest = activeCase.initialVitals;
    for (const st of activeCase.stations) {
      if (solvedStations[st.id]) {
        latest = st.vitalsAfterUnlock;
      }
    }
    return latest;
  }, [activeCase, solvedStations]);

  const startCase = useCallback((caseId: string) => {
    const found = EMERGENCY_CASES.find((c) => c.id === caseId) ?? EMERGENCY_CASES[0];
    setActiveCaseId(found.id);
    setStationIndex(0);
    setSolvedStations({});
    setUnlockedTokens([]);
    setUnlockedPearls([]);
    setTimeRemainingSec(found.durationMinutes * 60);
    setPenaltiesSec(0);
    setCorrectAttempts(0);
    setTotalAttempts(0);
    setOutcome('VICTORY');
    setScreen('PLAYING');
    soundEngine.playClick();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Countdown clock while playing
  useEffect(() => {
    if (screen !== 'PLAYING') return;

    const timer = window.setInterval(() => {
      setTimeRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setOutcome('TIMEOUT');
          setScreen('DEBRIEF');
          soundEngine.playError();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [screen]);

  const handleTokenRevealed = useCallback((token: string) => {
    setUnlockedTokens((prev) => (prev.includes(token) ? prev : [...prev, token]));
  }, []);

  const handlePenalty = useCallback(
    (seconds: number) => {
      setPenaltiesSec((prev) => prev + seconds);
      setTimeRemainingSec((prev) => {
        const next = Math.max(0, prev - seconds);
        if (next === 0) {
          setOutcome('TIMEOUT');
          setScreen('DEBRIEF');
        }
        return next;
      });
    },
    []
  );

  const handleQuestionAttempt = useCallback((correct: boolean) => {
    setTotalAttempts((prev) => prev + 1);
    if (correct) {
      setCorrectAttempts((prev) => prev + 1);
    }
  }, []);

  const handleStationUnlocked = useCallback(() => {
    setSolvedStations((prev) => ({ ...prev, [currentStation.id]: true }));
    setUnlockedPearls((prev) =>
      prev.includes(currentStation.clinicalPearl)
        ? prev
        : [...prev, currentStation.clinicalPearl]
    );
  }, [currentStation]);

  const handleProceedNext = useCallback(() => {
    if (stationIndex + 1 < activeCase.stations.length) {
      setStationIndex((prev) => prev + 1);
      soundEngine.playClick();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Completed final lock -> Victory!
      soundEngine.playVictory();
      const accuracy =
        totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 100;

      setProgressMap((prev) => {
        const existing = prev[activeCase.id];
        const nextRecord: CaseProgressRecord = {
          caseId: activeCase.id,
          completed: true,
          bestTimeRemainingSec: Math.max(
            existing?.bestTimeRemainingSec ?? 0,
            timeRemainingSec
          ),
          bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, accuracy),
          attempts: (existing?.attempts ?? 0) + 1,
          lastCompletedAt: new Date().toLocaleDateString(),
        };
        const updated = { ...prev, [activeCase.id]: nextRecord };
        saveProgress(updated);
        return updated;
      });

      setOutcome('VICTORY');
      setScreen('DEBRIEF');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [
    activeCase.id,
    activeCase.stations.length,
    correctAttempts,
    stationIndex,
    timeRemainingSec,
    totalAttempts,
  ]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const completedCount = Object.values(progressMap).filter((r) => r.completed).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setScreen('CASES')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            ResusRoom
          </button>

          {/* Zone 2: 4 Single-line Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setScreen('CASES')}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'CASES' ? 'text-slate-900 underline' : ''
              }`}
            >
              Cases
            </button>
            <a
              href="#how-it-works"
              onClick={() => {
                if (screen !== 'CASES') setScreen('CASES');
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <button
              type="button"
              onClick={() => setScreen('PLAYING')}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'PLAYING' ? 'text-slate-900 underline' : ''
              }`}
            >
              Active Bay
            </button>
            <button
              type="button"
              onClick={() => setScreen('RECORDS')}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'RECORDS' ? 'text-slate-900 underline' : ''
              }`}
            >
              Shift Log
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            {screen === 'PLAYING' ? (
              <button
                type="button"
                onClick={() => setScreen('CASES')}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Exit Bay
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startCase(activeCase.id)}
                className="px-4 py-2 rounded-lg bg-sky-700 hover:bg-sky-600 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start Shift
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6">
        {screen === 'CASES' && (
          <CaseSelectionView
            cases={EMERGENCY_CASES}
            progressMap={progressMap}
            onStartCase={startCase}
          />
        )}

        {screen === 'PLAYING' && (
          <div className="space-y-6">
            {/* Workspace Simulation Toolbar (separate from <header>) */}
            <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-slate-500">
                  {activeCase.bayName} · {activeCase.specialty}
                </p>
                <h1 className="text-lg font-bold text-slate-900">{activeCase.title}</h1>
              </div>

              {/* Lock Progress Stepper */}
              <div className="flex items-center gap-1.5" role="navigation" aria-label="Station Locks">
                {activeCase.stations.map((st, idx) => {
                  const solved = Boolean(solvedStations[st.id]);
                  const isCurrent = idx === stationIndex;
                  const canJump = solved || idx <= Object.keys(solvedStations).length;

                  return (
                    <button
                      key={st.id}
                      type="button"
                      disabled={!canJump}
                      onClick={() => {
                        if (canJump) setStationIndex(idx);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors whitespace-nowrap shrink-0 ${
                        isCurrent
                          ? 'bg-sky-700 text-white border-sky-700'
                          : solved
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 cursor-pointer'
                          : 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                      }`}
                    >
                      {solved ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Lock className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>0{idx + 1}</span>
                    </button>
                  );
                })}
              </div>

              {/* Timer & Utility Controls */}
              <div className="flex items-center gap-2.5 shrink-0">
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono text-sm font-semibold tabular-nums ${
                    timeRemainingSec <= 60
                      ? 'bg-rose-50 text-rose-800 border-rose-200'
                      : timeRemainingSec <= 180
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-slate-50 text-slate-900 border-slate-200'
                  }`}
                >
                  <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{formatTimer(timeRemainingSec)}</span>
                </div>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  {muted ? (
                    <VolumeX className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => startCase(activeCase.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Two-Zone Escape Room Stage */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-6">
                <TelemetryMonitor vitals={currentVitals} bayName={activeCase.bayName} />
                <ClinicalChartPanel
                  activeCase={activeCase}
                  unlockedTokens={unlockedTokens}
                  unlockedPearls={unlockedPearls}
                />
              </div>

              <div className="lg:col-span-7">
                <EscapeLockPanel
                  station={currentStation}
                  stationIndex={stationIndex}
                  totalStations={activeCase.stations.length}
                  isSolved={Boolean(solvedStations[currentStation.id])}
                  onTokenRevealed={handleTokenRevealed}
                  onPenalty={handlePenalty}
                  onQuestionAttempt={handleQuestionAttempt}
                  onStationUnlocked={handleStationUnlocked}
                  onProceedNext={handleProceedNext}
                />
              </div>
            </div>
          </div>
        )}

        {screen === 'DEBRIEF' && (
          <CaseDebriefView
            activeCase={activeCase}
            outcome={outcome}
            timeRemainingSec={timeRemainingSec}
            totalDurationSec={totalDurationSec}
            correctAttempts={correctAttempts}
            totalAttempts={totalAttempts}
            penaltiesSec={penaltiesSec}
            onReplay={() => startCase(activeCase.id)}
            onReturnToCases={() => setScreen('CASES')}
          />
        )}

        {screen === 'RECORDS' && (
          <div className="max-w-4xl mx-auto py-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Medical Student Shift Log</h1>
                <p className="text-sm text-slate-600 mt-1">
                  {completedCount} of {EMERGENCY_CASES.length} emergency bays cleared
                </p>
              </div>

              <button
                type="button"
                onClick={() => setScreen('CASES')}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Back to Cases
              </button>
            </div>

            <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-3 px-5">Case</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5">Best Time Left</th>
                    <th className="py-3 px-5">Best Accuracy</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {EMERGENCY_CASES.map((c) => {
                    const rec = progressMap[c.id];
                    return (
                      <tr key={c.id}>
                        <td className="py-3.5 px-5">
                          <div className="font-semibold text-slate-900">{c.title}</div>
                          <div className="text-xs text-slate-500">
                            {c.bayName} · {c.specialty}
                          </div>
                        </td>
                        <td className="py-3.5 px-5 font-mono text-xs">
                          {rec?.completed ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                              Cleared
                            </span>
                          ) : (
                            <span className="text-slate-500">Pending</span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 font-mono tabular-nums text-slate-700">
                          {rec?.completed ? formatTimer(rec.bestTimeRemainingSec) : '—'}
                        </td>
                        <td className="py-3.5 px-5 font-mono tabular-nums text-slate-700">
                          {rec?.completed ? `${rec.bestAccuracy}%` : '—'}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => startCase(c.id)}
                            className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer whitespace-nowrap"
                          >
                            {rec?.completed ? 'Replay' : 'Start'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>ResusRoom · Clinical Escape Simulation for Medical Students</span>
          <span>Educational simulation only — not for clinical patient care</span>
        </div>
      </footer>
    </div>
  );
}
