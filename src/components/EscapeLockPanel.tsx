import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Delete,
  HelpCircle,
  Lock,
  LockOpen,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  AnatomyConfig,
  DialsConfig,
  EscapeStation,
  KeypadConfig,
  SequenceConfig,
} from '../types/escape';
import { soundEngine } from '../utils/sound';

interface EscapeLockPanelProps {
  station: EscapeStation;
  stationIndex: number;
  totalStations: number;
  isSolved: boolean;
  onTokenRevealed: (token: string) => void;
  onPenalty: (seconds: number, reason: string) => void;
  onQuestionAttempt: (correct: boolean) => void;
  onStationUnlocked: () => void;
  onProceedNext: () => void;
}

export function EscapeLockPanel({
  station,
  stationIndex,
  totalStations,
  isSolved,
  onTokenRevealed,
  onPenalty,
  onQuestionAttempt,
  onStationUnlocked,
  onProceedNext,
}: EscapeLockPanelProps) {
  // Clinical reasoning state per station
  const [answeredQuestions, setAnsweredQuestions] = useState<Record<string, number>>({});
  const [questionFeedback, setQuestionFeedback] = useState<
    Record<string, { correct: boolean; message: string }>
  >({});

  // Lock mechanism state
  const [keypadInput, setKeypadInput] = useState('');
  const [dialValues, setDialValues] = useState<Record<string, string>>({});
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);
  const [selectedSecondaryIdx, setSelectedSecondaryIdx] = useState<number | null>(null);
  const [sequenceOrder, setSequenceOrder] = useState<string[]>([]);
  const [lockError, setLockError] = useState<string | null>(null);

  // Hints
  const [hintsRevealed, setHintsRevealed] = useState(0);

  // Reset local interactive state whenever active station changes
  useEffect(() => {
    setAnsweredQuestions({});
    setQuestionFeedback({});
    setKeypadInput('');
    setSelectedHotspotId(null);
    setSelectedSecondaryIdx(null);
    setLockError(null);
    setHintsRevealed(0);

    if (station.lock.type === 'dials') {
      const initialDials: Record<string, string> = {};
      station.lock.dials.forEach((dial) => {
        initialDials[dial.id] = dial.options[0];
      });
      setDialValues(initialDials);
    } else {
      setDialValues({});
    }

    if (station.lock.type === 'sequence') {
      setSequenceOrder([...station.lock.items]);
    } else {
      setSequenceOrder([]);
    }
  }, [station]);

  const allQuestionsSolved = station.questions.every(
    (q) => answeredQuestions[q.id] === q.correctIndex
  );

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (isSolved) return;
    const question = station.questions.find((q) => q.id === questionId);
    if (!question) return;

    // If already answered correctly, do not re-penalize
    if (answeredQuestions[questionId] === question.correctIndex) return;

    const isCorrect = optionIdx === question.correctIndex;
    onQuestionAttempt(isCorrect);

    if (isCorrect) {
      soundEngine.playClick();
      setAnsweredQuestions((prev) => ({ ...prev, [questionId]: optionIdx }));
      setQuestionFeedback((prev) => ({
        ...prev,
        [questionId]: { correct: true, message: question.rationale },
      }));
      onTokenRevealed(question.revealedToken);
    } else {
      soundEngine.playError();
      setQuestionFeedback((prev) => ({
        ...prev,
        [questionId]: {
          correct: false,
          message: 'Not the optimal resuscitation action (-30s patient stability). Re-check the chart and try again.',
        },
      }));
      onPenalty(30, 'Incorrect clinical decision');
    }
  };

  const handleRevealHint = () => {
    if (hintsRevealed >= 2 || isSolved) return;
    soundEngine.playClick();
    setHintsRevealed((prev) => prev + 1);
    onPenalty(20, 'Clinical hint requested');
  };

  // Keypad handlers
  const handleKeypadDigit = (digit: string, cfg: KeypadConfig) => {
    if (isSolved) return;
    setLockError(null);
    soundEngine.playClick();
    setKeypadInput((prev) => (prev.length < cfg.codeLength ? prev + digit : prev));
  };

  const handleKeypadSubmit = (cfg: KeypadConfig) => {
    if (isSolved) return;
    if (keypadInput.length < cfg.codeLength) {
      setLockError(`Enter all ${cfg.codeLength} digits before unlocking.`);
      soundEngine.playError();
      return;
    }
    if (keypadInput === cfg.correctCode) {
      setLockError(null);
      soundEngine.playUnlock();
      onStationUnlocked();
    } else {
      soundEngine.playError();
      setLockError('Incorrect override code (-30s patient stability). Verify your clinical formula.');
      onPenalty(30, 'Incorrect keypad code');
    }
  };

  // Dials handlers
  const handleCycleDial = (dialId: string, options: string[], delta: number) => {
    if (isSolved) return;
    setLockError(null);
    soundEngine.playClick();
    setDialValues((prev) => {
      const current = prev[dialId] ?? options[0];
      const idx = options.indexOf(current);
      const nextIdx = (idx + delta + options.length) % options.length;
      return { ...prev, [dialId]: options[nextIdx] };
    });
  };

  const handleDialsSubmit = (cfg: DialsConfig) => {
    if (isSolved) return;
    const allMatch = cfg.dials.every((d) => dialValues[d.id] === d.correctValue);
    if (allMatch) {
      setLockError(null);
      soundEngine.playUnlock();
      onStationUnlocked();
    } else {
      soundEngine.playError();
      setLockError('Dial calibration mismatch (-30s patient stability). Review the clinical parameters.');
      onPenalty(30, 'Incorrect safe dial setting');
    }
  };

  // Anatomy handlers
  const handleAnatomySubmit = (cfg: AnatomyConfig) => {
    if (isSolved) return;
    if (!selectedHotspotId || selectedSecondaryIdx === null) {
      setLockError('Select both an anatomical target pin and the procedural technique.');
      soundEngine.playError();
      return;
    }
    if (
      selectedHotspotId === cfg.correctHotspotId &&
      selectedSecondaryIdx === cfg.correctSecondaryIndex
    ) {
      setLockError(null);
      soundEngine.playUnlock();
      onStationUnlocked();
    } else {
      soundEngine.playError();
      setLockError(
        'Incorrect anatomical landmark or insertion technique (-30s patient stability).'
      );
      onPenalty(30, 'Incorrect anatomical placement');
    }
  };

  // Sequence handlers
  const moveSequenceItem = (index: number, direction: -1 | 1) => {
    if (isSolved) return;
    const target = index + direction;
    if (target < 0 || target >= sequenceOrder.length) return;
    setLockError(null);
    soundEngine.playClick();
    setSequenceOrder((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleSequenceSubmit = (cfg: SequenceConfig) => {
    if (isSolved) return;
    const isExact = cfg.correctOrder.every((item, idx) => sequenceOrder[idx] === item);
    if (isExact) {
      setLockError(null);
      soundEngine.playUnlock();
      onStationUnlocked();
    } else {
      soundEngine.playError();
      setLockError(
        'Resuscitation priority order is unsafe (-30s patient stability). Re-order steps top to bottom.'
      );
      onPenalty(30, 'Incorrect intervention sequence');
    }
  };

  return (
    <section
      aria-label={`Station ${station.number}: ${station.title}`}
      className="rounded-xl bg-white border border-slate-200 overflow-hidden"
    >
      {/* Station Header */}
      <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-mono text-slate-500">
            {station.number} of 0{totalStations} · {station.mechanismSummary}
          </p>
          <h2 className="text-xl font-bold text-slate-900 mt-0.5">{station.title}</h2>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border whitespace-nowrap shrink-0 ${
            isSolved
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-slate-100 text-slate-700 border-slate-200'
          }`}
        >
          {isSolved ? (
            <>
              <LockOpen className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              <span>UNLOCKED</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>LOCKED</span>
            </>
          )}
        </span>
      </div>

      <div className="p-6 space-y-6">
        {/* Clinical Context */}
        <p className="text-sm text-slate-700 leading-relaxed">{station.clinicalContext}</p>

        {/* Step 1: Clinical Reasoning Questions */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              1. Clinical Assessment (Extracts Lock Clues)
            </h3>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {station.questions.filter((q) => answeredQuestions[q.id] === q.correctIndex).length}/
              {station.questions.length} Verified
            </span>
          </div>

          <div className="space-y-4">
            {station.questions.map((q, qIdx) => {
              const selectedCorrect = answeredQuestions[q.id] === q.correctIndex;
              const fb = questionFeedback[q.id];

              return (
                <div
                  key={q.id}
                  className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3"
                >
                  <p className="text-sm font-medium text-slate-900">
                    Q{qIdx + 1}. {q.prompt}
                  </p>

                  <div className="grid grid-cols-1 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isCorrectChoice = selectedCorrect && optIdx === q.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={selectedCorrect || isSolved}
                          onClick={() => handleSelectOption(q.id, optIdx)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors flex items-center justify-between gap-2 ${
                            isCorrectChoice
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium'
                              : selectedCorrect
                              ? 'bg-white border-slate-200 text-slate-400 cursor-default'
                              : 'bg-white border-slate-200 text-slate-800 hover:border-sky-400 hover:bg-sky-50/40 cursor-pointer'
                          }`}
                        >
                          <span>{opt}</span>
                          {isCorrectChoice && (
                            <CheckCircle2
                              className="w-4 h-4 text-emerald-600 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {fb && (
                    <div
                      className={`p-3 rounded-lg text-xs leading-relaxed border flex items-start gap-2 ${
                        fb.correct
                          ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                          : 'bg-rose-50 border-rose-200 text-rose-900'
                      }`}
                    >
                      {fb.correct ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <div>
                        <p>{fb.message}</p>
                        {fb.correct && (
                          <p className="mt-1.5 font-mono font-semibold text-sky-800">
                            Clue Extracted: {q.revealedToken}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 2: Physical Bay Lock Mechanism */}
        <div className="pt-4 border-t border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              2. {station.lock.deviceTitle}
            </h3>
            {!allQuestionsSolved && !isSolved && (
              <span className="text-xs text-slate-500">
                Complete Clinical Assessment above to verify clues, or enter lock directly
              </span>
            )}
          </div>

          {/* KEYPAD MECHANISM */}
          {station.lock.type === 'keypad' && (
            <div className="p-5 rounded-xl bg-slate-900 text-slate-100 border border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-mono text-sky-300">{station.lock.formulaHint}</p>
                <div className="flex items-center gap-2">
                  {Array.from({ length: station.lock.codeLength }).map((_, i) => (
                    <div
                      key={i}
                      className="w-10 h-12 rounded-md bg-slate-950 border border-slate-700 flex items-center justify-center font-mono text-xl font-bold text-emerald-400 tabular-nums"
                    >
                      {keypadInput[i] ?? '–'}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    disabled={isSolved}
                    onClick={() => handleKeypadDigit(digit, station.lock as KeypadConfig)}
                    className="h-11 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-[0.98] border border-slate-700 font-mono text-base font-semibold text-white transition-transform cursor-pointer disabled:opacity-50"
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={isSolved}
                  onClick={() => {
                    setKeypadInput('');
                    setLockError(null);
                    soundEngine.playClick();
                  }}
                  className="h-11 rounded-lg bg-slate-800/70 hover:bg-slate-700 border border-slate-700 text-xs font-mono text-slate-300 inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
                <button
                  type="button"
                  disabled={isSolved}
                  onClick={() => handleKeypadDigit('0', station.lock as KeypadConfig)}
                  className="h-11 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-[0.98] border border-slate-700 font-mono text-base font-semibold text-white transition-transform cursor-pointer disabled:opacity-50"
                >
                  0
                </button>
                <button
                  type="button"
                  disabled={isSolved}
                  onClick={() => {
                    setKeypadInput((prev) => prev.slice(0, -1));
                    setLockError(null);
                    soundEngine.playClick();
                  }}
                  aria-label="Backspace"
                  className="h-11 rounded-lg bg-slate-800/70 hover:bg-slate-700 border border-slate-700 text-slate-300 inline-flex items-center justify-center cursor-pointer disabled:opacity-50"
                >
                  <Delete className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {!isSolved && (
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => handleKeypadSubmit(station.lock as KeypadConfig)}
                    className="px-6 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Unlock Drawer
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 3-DIAL MECHANISM */}
          {station.lock.type === 'dials' && (
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {station.lock.dials.map((dial) => {
                  const val = dialValues[dial.id] ?? dial.options[0];
                  return (
                    <div
                      key={dial.id}
                      className="p-3.5 rounded-lg bg-white border border-slate-200 flex flex-col justify-between gap-2.5"
                    >
                      <span className="text-xs font-medium text-slate-500">{dial.label}</span>
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          disabled={isSolved}
                          onClick={() => handleCycleDial(dial.id, dial.options, -1)}
                          aria-label={`Previous ${dial.label}`}
                          className="w-10 h-10 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <span className="font-mono text-xs font-semibold text-slate-900 text-center leading-tight px-1">
                          {val}
                        </span>
                        <button
                          type="button"
                          disabled={isSolved}
                          onClick={() => handleCycleDial(dial.id, dial.options, 1)}
                          aria-label={`Next ${dial.label}`}
                          className="w-10 h-10 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {!isSolved && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleDialsSubmit(station.lock as DialsConfig)}
                    className="px-5 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-600 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Engage Safe Lock
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ANATOMY PIN MECHANISM */}
          {station.lock.type === 'anatomy' && (
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
                {/* Interactive SVG Diagram */}
                <div className="relative aspect-[4/3] w-full rounded-lg bg-white border border-slate-200 overflow-hidden">
                  {station.lock.diagramMode === 'thorax' ? (
                    <svg
                      viewBox="0 0 320 240"
                      className="w-full h-full"
                      role="img"
                      aria-label="Anterior anatomical thorax diagram with clickable needle decompression landmarks"
                    >
                      <rect width="320" height="240" fill="#F8FAFC" />
                      {/* Anatomical orientation labels */}
                      <text x="16" y="22" fontSize="10" fill="#64748B" fontFamily="IBM Plex Mono">
                        PATIENT RIGHT
                      </text>
                      <text x="228" y="22" fontSize="10" fill="#64748B" fontFamily="IBM Plex Mono">
                        PATIENT LEFT
                      </text>
                      {/* Torso outline */}
                      <path
                        d="M 70,40 L 250,40 L 265,220 L 55,220 Z"
                        fill="#FFFFFF"
                        stroke="#CBD5E1"
                        strokeWidth="1.5"
                      />
                      {/* Sternum */}
                      <rect x="152" y="45" width="16" height="95" rx="6" fill="#E2E8F0" stroke="#94A3B8" />
                      {/* Clavicles */}
                      <path d="M 80,50 Q 120,42 152,50" fill="none" stroke="#94A3B8" strokeWidth="3" />
                      <path d="M 240,50 Q 200,42 168,50" fill="none" stroke="#94A3B8" strokeWidth="3" />
                      {/* Rib Arcs */}
                      {[72, 92, 112, 132, 152, 172].map((y, idx) => (
                        <g key={y} stroke="#CBD5E1" strokeWidth="2" fill="none">
                          <path d={`M 152,${y} C 110,${y - 4} 78,${y + 8} 72,${y + 20}`} />
                          <path d={`M 168,${y} C 210,${y - 4} 242,${y + 8} 248,${y + 20}`} />
                          <text x="157" y={y + 3} fontSize="8" fill="#64748B" fontFamily="IBM Plex Mono">
                            {idx + 2}
                          </text>
                        </g>
                      ))}
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 320 240"
                      className="w-full h-full"
                      role="img"
                      aria-label="Anterior anatomical body diagram showing IM and IV injection landmarks"
                    >
                      <rect width="320" height="240" fill="#F8FAFC" />
                      <text x="14" y="20" fontSize="10" fill="#64748B" fontFamily="IBM Plex Mono">
                        SELECT INJECTION SITE
                      </text>
                      {/* Head & Torso */}
                      <circle cx="160" cy="36" r="16" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
                      <path
                        d="M 110,60 L 210,60 L 200,138 L 120,138 Z"
                        fill="#FFFFFF"
                        stroke="#94A3B8"
                        strokeWidth="1.5"
                      />
                      {/* Arms */}
                      <path d="M 110,60 L 68,128 L 82,135 L 116,82" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
                      <path d="M 210,60 L 252,128 L 238,135 L 204,82" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
                      {/* Thighs / Legs */}
                      <path d="M 120,138 L 106,225 L 146,225 L 156,144" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
                      <path d="M 200,138 L 214,225 L 174,225 L 164,144" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
                    </svg>
                  )}

                  {/* Clickable Hotspot Pins */}
                  {station.lock.hotspots.map((spot, idx) => {
                    const isSelected = selectedHotspotId === spot.id;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        disabled={isSolved}
                        onClick={() => {
                          setSelectedHotspotId(spot.id);
                          setLockError(null);
                          soundEngine.playClick();
                        }}
                        style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                        aria-label={spot.label}
                        className={`-translate-x-1/2 -translate-y-1/2 absolute w-9 h-9 rounded-full border-2 font-mono text-xs font-bold flex items-center justify-center transition-transform cursor-pointer ${
                          isSelected
                            ? 'bg-sky-600 text-white border-white shadow-md scale-110'
                            : 'bg-white text-slate-800 border-slate-700 hover:border-sky-600 hover:scale-105'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </button>
                    );
                  })}
                </div>

                {/* Hotspot legend & secondary technique check */}
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-700">Selected Landmark</p>
                    {station.lock.hotspots.map((spot, idx) => {
                      const isSelected = selectedHotspotId === spot.id;
                      return (
                        <button
                          key={spot.id}
                          type="button"
                          disabled={isSolved}
                          onClick={() => {
                            setSelectedHotspotId(spot.id);
                            setLockError(null);
                            soundEngine.playClick();
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-sky-50 border-sky-400 text-sky-950 font-semibold'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <span className="font-mono mr-2">{String.fromCharCode(65 + idx)}.</span>
                          {spot.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-slate-200 space-y-1.5">
                    <p className="text-xs font-semibold text-slate-700">
                      {station.lock.secondaryPrompt}
                    </p>
                    {station.lock.secondaryOptions.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={isSolved}
                        onClick={() => {
                          setSelectedSecondaryIdx(idx);
                          setLockError(null);
                          soundEngine.playClick();
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                          selectedSecondaryIdx === idx
                            ? 'bg-sky-50 border-sky-400 text-sky-950 font-semibold'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {!isSolved && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleAnatomySubmit(station.lock as AnatomyConfig)}
                    className="px-5 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-600 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Confirm Site & Technique
                  </button>
                </div>
              )}
            </div>
          )}

          {/* PRIORITY SEQUENCE MECHANISM */}
          {station.lock.type === 'sequence' && (
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <p className="text-xs text-slate-600">
                Order the emergency protocol from Step 1 (top) to Step {sequenceOrder.length}{' '}
                (bottom):
              </p>

              <div className="space-y-2">
                {sequenceOrder.map((stepText, idx) => (
                  <div
                    key={stepText}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg bg-white border border-slate-200"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 font-mono text-xs font-semibold text-slate-700 flex items-center justify-center shrink-0 tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="text-sm text-slate-800">{stepText}</span>
                    </div>

                    {!isSolved && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveSequenceItem(idx, -1)}
                          aria-label={`Move step ${idx + 1} up`}
                          className="w-10 h-10 rounded-md border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-700 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === sequenceOrder.length - 1}
                          onClick={() => moveSequenceItem(idx, 1)}
                          aria-label={`Move step ${idx + 1} down`}
                          className="w-10 h-10 rounded-md border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-700 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {!isSolved && (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => handleSequenceSubmit(station.lock as SequenceConfig)}
                    className="px-5 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-600 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Verify Sequence Lock
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Lock error banner */}
          {lockError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-center gap-2">
              <XCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
              <span>{lockError}</span>
            </div>
          )}

          {/* Solved Outcome & Next Room CTA */}
          {isSolved && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  <span>MECHANISM UNLOCKED · VITALS UPDATED</span>
                </div>
                <p className="text-sm text-emerald-950 leading-relaxed">{station.clinicalPearl}</p>
              </div>
              <button
                type="button"
                onClick={onProceedNext}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>
                  {stationIndex + 1 < totalStations ? 'Next Lock' : 'Complete Case'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Progressive Hint Controls */}
        {!isSolved && (
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Stuck on a clinical calculation or lock format?
              </span>
              {hintsRevealed < 2 && (
                <button
                  type="button"
                  onClick={handleRevealHint}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  <span>
                    {hintsRevealed === 0 ? 'Use Clinical Hint (-20s)' : 'Reveal Lock Hint (-20s)'}
                  </span>
                </button>
              )}
            </div>

            {hintsRevealed > 0 && (
              <div className="space-y-1.5">
                {station.hints.slice(0, hintsRevealed).map((hint, idx) => (
                  <p
                    key={idx}
                    className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950"
                  >
                    <span className="font-semibold">Hint {idx + 1}:</span> {hint}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
