import { useState } from 'react';
import { AlertCircle, ArrowDown, ArrowUp, FileText, FlaskConical, KeyRound } from 'lucide-react';
import { EmergencyCase } from '../types/escape';

interface ClinicalChartPanelProps {
  activeCase: EmergencyCase;
  unlockedTokens: string[];
  unlockedPearls: string[];
}

type ChartTab = 'chart' | 'labs' | 'evidence';

export function ClinicalChartPanel({
  activeCase,
  unlockedTokens,
  unlockedPearls,
}: ClinicalChartPanelProps) {
  const [tab, setTab] = useState<ChartTab>('chart');

  return (
    <section
      aria-label="Clinical Evidence and Chart"
      className="rounded-xl bg-white border border-slate-200 overflow-hidden"
    >
      {/* Segmented Control Tab Bar */}
      <div className="p-2 border-b border-slate-200 bg-slate-50/70">
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/70 rounded-lg" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'chart'}
            onClick={() => setTab('chart')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'chart'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Chart & Exam</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'labs'}
            onClick={() => setTab('labs')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'labs'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>STAT Labs</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'evidence'}
            onClick={() => setTab('evidence')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'evidence'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Clues ({unlockedTokens.length})</span>
          </button>
        </div>
      </div>

      {/* Tab Panels */}
      <div className="p-5">
        {tab === 'chart' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {activeCase.patient.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeCase.patient.ageSex} · Weight {activeCase.patient.weightKg} kg ·{' '}
                  {activeCase.specialty}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-700 mb-1">Chief Complaint</h4>
              <p className="text-sm text-slate-800 font-medium">
                {activeCase.patient.chiefComplaint}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-700 mb-1">History of Present Illness</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                {activeCase.patient.history}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-700 mb-1.5">Focused Physical Exam</h4>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {activeCase.patient.physicalExam.map((finding, idx) => (
                  <li key={idx} className="leading-snug">
                    {finding}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <h4 className="text-xs font-semibold text-slate-700 mb-1">Bedside Diagnostics</h4>
              <p className="text-sm text-slate-700 leading-relaxed">
                {activeCase.patient.bedsideImaging}
              </p>
            </div>
          </div>
        )}

        {tab === 'labs' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900">Point-of-Care & STAT Panel</h3>
              <span className="text-xs font-mono text-slate-500">
                Wt: {activeCase.patient.weightKg} kg
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                    <th className="py-2 pr-3">Analyte</th>
                    <th className="py-2 px-3">Result</th>
                    <th className="py-2 px-3">Reference</th>
                    <th className="py-2 pl-3 text-right">Flag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {activeCase.labs.map((lab) => (
                    <tr key={lab.name}>
                      <td className="py-2.5 pr-3 font-medium text-slate-800">{lab.name}</td>
                      <td className="py-2.5 px-3 font-mono font-semibold text-slate-900 tabular-nums">
                        {lab.value}{' '}
                        {lab.unit && (
                          <span className="text-xs font-normal text-slate-500">{lab.unit}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-xs text-slate-500 tabular-nums">
                        {lab.reference}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono text-xs">
                        {lab.flag === 'CRITICAL' && (
                          <span className="inline-flex items-center gap-1 text-rose-700 font-semibold">
                            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            CRITICAL
                          </span>
                        )}
                        {lab.flag === 'HIGH' && (
                          <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                            HIGH
                          </span>
                        )}
                        {lab.flag === 'LOW' && (
                          <span className="inline-flex items-center gap-1 text-sky-700 font-medium">
                            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                            LOW
                          </span>
                        )}
                        {!lab.flag && <span className="text-slate-400">Normal</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'evidence' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-2">
                Derived Lock Clues
              </h3>
              {unlockedTokens.length === 0 ? (
                <p className="text-sm text-slate-500 leading-relaxed">
                  Answer the clinical assessment prompts in the active station to extract lock digits
                  and procedural parameters here.
                </p>
              ) : (
                <ul className="space-y-2">
                  {unlockedTokens.map((token, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-sm font-mono text-slate-800"
                    >
                      <KeyRound className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{token}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {unlockedPearls.length > 0 && (
              <div className="pt-3 border-t border-slate-100">
                <h4 className="text-xs font-semibold text-slate-700 mb-2">
                  Stabilization Pearls Logged
                </h4>
                <ul className="space-y-2">
                  {unlockedPearls.map((pearl, idx) => (
                    <li key={idx} className="text-xs text-slate-600 leading-relaxed">
                      {idx + 1}. {pearl}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
