import { useState } from 'react';
import { ArrowRight, CheckCircle2, Stethoscope } from 'lucide-react';
import { CaseProgressRecord, EmergencyCase } from '../types/escape';

interface CaseSelectionViewProps {
  cases: EmergencyCase[];
  progressMap: Record<string, CaseProgressRecord>;
  onStartCase: (caseId: string) => void;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function CaseSelectionView({
  cases,
  progressMap,
  onStartCase,
}: CaseSelectionViewProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [cardImgErrors, setCardImgErrors] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-16 pb-16">
      {/* 2-Column Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch pt-4">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-mono text-sky-700 font-medium">
              Emergency Medicine Clinical Escape Room
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-slate-900 leading-[1.12] [text-wrap:balance]">
              Diagnose under pressure. Turn clinical answers into bay lock codes.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              Step into active resuscitation bays with live ECG telemetry, STAT labs, and bedside
              imaging. Every medical decision you verify extracts the exact numbers, anatomical
              landmarks, and drug protocols needed to unlock physical bay mechanisms before the
              patient crashes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onStartCase(cases[0].id)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-sky-700 hover:bg-sky-600 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Enter Resus Bay 4</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <a
              href="#cases-grid"
              className="text-sm font-medium text-slate-700 hover:text-slate-900 underline-offset-4 hover:underline whitespace-nowrap shrink-0"
            >
              Browse All 3 Cases
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-64 sm:h-80 lg:h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
            {!heroImgError ? (
              <img
                src="/src/assets/images/hero_trauma_bay_1797525630823.jpg"
                alt="Hospital emergency resuscitation bay with brushed stainless steel crash cart and surgical lighting"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-slate-300 p-6 text-center">
                <Stethoscope className="w-10 h-10 text-sky-400 mb-3" aria-hidden="true" />
                <p className="font-display font-semibold text-white">Resuscitation Bay 4</p>
                <p className="text-xs text-slate-400 mt-1">Emergency Medicine Simulation</p>
              </div>
            )}
            <div
              className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent pointer-events-none"
              aria-hidden="true"
            />
            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs font-mono text-slate-100">
              <span>Trauma & Resuscitation Suite</span>
              <span>4 Locks Per Case</span>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Summary Strip */}
      <section
        aria-label="Simulation Format"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 py-6 border-y border-slate-200"
      >
        <div>
          <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">3 Bays</div>
          <div className="text-sm text-slate-600 mt-0.5">Renal, Trauma & Anaphylaxis</div>
        </div>
        <div>
          <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">4 Locks</div>
          <div className="text-sm text-slate-600 mt-0.5">Keypads, Dials, Anatomy & Order</div>
        </div>
        <div>
          <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">Live ECG</div>
          <div className="text-sm text-slate-600 mt-0.5">Interactive QRS Caliper & Labs</div>
        </div>
        <div>
          <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">Debrief</div>
          <div className="text-sm text-slate-600 mt-0.5">Board-Yield Rationales</div>
        </div>
      </section>

      {/* Case Selection Grid */}
      <section id="cases-grid" className="space-y-6 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Select an Emergency Bay</h2>
            <p className="text-sm text-slate-600 mt-1">
              Each shift presents an unstable patient with four interconnected physical locks.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cases.map((item) => {
            const record = progressMap[item.id];
            const imgBroken = cardImgErrors[item.id];

            return (
              <article
                key={item.id}
                className="rounded-xl bg-white border border-slate-200 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] w-full bg-slate-100 border-b border-slate-200 overflow-hidden">
                    {!imgBroken ? (
                      <img
                        src={item.imageUrl}
                        alt={item.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setCardImgErrors((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-600 p-4">
                        <Stethoscope className="w-8 h-8 text-sky-700 mb-2" aria-hidden="true" />
                        <span className="text-xs font-medium">{item.bayName}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-2.5">
                    {/* Unboxed metadata with middot separators */}
                    <p className="text-xs font-mono text-slate-500">
                      {item.bayName} · {item.durationMinutes} min · {item.difficulty}
                    </p>

                    <h3 className="text-lg font-bold text-slate-900 leading-snug">{item.title}</h3>

                    <p className="text-sm text-slate-600 leading-relaxed">
                      <span className="font-medium text-slate-800">
                        {item.patient.ageSex} —{' '}
                      </span>
                      {item.patient.chiefComplaint}.
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="text-xs font-mono text-slate-500 tabular-nums">
                    {record?.completed ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Best {formatSeconds(record.bestTimeRemainingSec)} left ·{' '}
                        {record.bestAccuracy}%
                      </span>
                    ) : (
                      <span>{item.specialty}</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartCase(item.id)}
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {record?.completed ? 'Replay Case' : 'Start Case'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="space-y-6 pt-4 scroll-mt-20">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">How Answers Unlock the Bay</h2>
          <p className="text-sm text-slate-600 mt-1">
            Clinical reasoning directly drives every physical lock mechanism in the room.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-white border border-slate-200 space-y-2">
            <p className="font-mono text-xs font-semibold text-sky-700">01. Inspect Telemetry & Labs</p>
            <h3 className="text-base font-bold text-slate-900">Measure Real Clues</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Activate the ECG QRS caliper, audit flagged STAT blood gases, and review bedside
              ultrasound or physical exam findings on the patient chart.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-white border border-slate-200 space-y-2">
            <p className="font-mono text-xs font-semibold text-sky-700">02. Verify Clinical Decisions</p>
            <h3 className="text-base font-bold text-slate-900">Extract Lock Tokens</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Correct clinical answers confirm key numbers and protocols—like QRS width, dose per
              kg, or target intercostal space—while wrong answers cost 30 seconds of stability.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-white border border-slate-200 space-y-2">
            <p className="font-mono text-xs font-semibold text-sky-700">03. Crack All 4 Locks</p>
            <h3 className="text-base font-bold text-slate-900">Stabilize & Escape</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Enter keypad PINs, align 3-dial medication safes, pinpoint anatomical landmarks on
              the SVG torso, and sequence resuscitation orders to open the bay door.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
