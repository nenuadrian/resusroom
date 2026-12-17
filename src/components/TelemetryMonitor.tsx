import { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Ruler, ShieldAlert } from 'lucide-react';
import { ECGPattern, VitalsSnapshot } from '../types/escape';

interface TelemetryMonitorProps {
  vitals: VitalsSnapshot;
  bayName: string;
}

function getWaveformPath(pattern: ECGPattern): string {
  // Single cycle is 180px wide; repeated twice across 360px for seamless loop,
  // and duplicated again inside 720px SVG container for continuous sweep.
  const cycle = (offsetX: number) => {
    switch (pattern) {
      case 'hyperkalemia_severe':
        // Flat P, wide slurred QRS (wide base), tall narrow peaked T wave
        return `
          M ${offsetX},56
          L ${offsetX + 28},56
          L ${offsetX + 38},62
          L ${offsetX + 54},18
          L ${offsetX + 74},74
          L ${offsetX + 94},54
          L ${offsetX + 108},14
          L ${offsetX + 124},56
          L ${offsetX + 180},56
        `;
      case 'hyperkalemia_improving':
        // Faint P, moderately narrow QRS, mildly prominent T
        return `
          M ${offsetX},56
          L ${offsetX + 16},56
          Q ${offsetX + 24},50 ${offsetX + 32},56
          L ${offsetX + 44},56
          L ${offsetX + 49},61
          L ${offsetX + 58},18
          L ${offsetX + 67},68
          L ${offsetX + 76},56
          L ${offsetX + 92},56
          Q ${offsetX + 106},28 ${offsetX + 120},56
          L ${offsetX + 180},56
        `;
      case 'sinus_tachycardia':
        // Faster cycle (two narrower beats in 180px)
        return `
          M ${offsetX},56
          L ${offsetX + 8},56 Q ${offsetX + 14},49 ${offsetX + 20},56
          L ${offsetX + 26},56 L ${offsetX + 29},60 L ${offsetX + 34},18 L ${offsetX + 39},66 L ${offsetX + 44},56
          L ${offsetX + 52},56 Q ${offsetX + 62},42 ${offsetX + 72},56
          L ${offsetX + 98},56 Q ${offsetX + 104},49 ${offsetX + 110},56
          L ${offsetX + 116},56 L ${offsetX + 119},60 L ${offsetX + 124},18 L ${offsetX + 129},66 L ${offsetX + 134},56
          L ${offsetX + 142},56 Q ${offsetX + 152},42 ${offsetX + 162},56
          L ${offsetX + 180},56
        `;
      case 'normal_sinus':
      default:
        return `
          M ${offsetX},56
          L ${offsetX + 18},56
          Q ${offsetX + 26},48 ${offsetX + 34},56
          L ${offsetX + 46},56
          L ${offsetX + 50},61
          L ${offsetX + 56},16
          L ${offsetX + 62},68
          L ${offsetX + 68},56
          L ${offsetX + 86},56
          Q ${offsetX + 102},38 ${offsetX + 118},56
          L ${offsetX + 180},56
        `;
    }
  };

  return `${cycle(0)} ${cycle(180)} ${cycle(360)} ${cycle(540)}`;
}

export function TelemetryMonitor({ vitals, bayName }: TelemetryMonitorProps) {
  const [showCaliper, setShowCaliper] = useState(false);

  const statusMeta = {
    CRITICAL: {
      icon: ShieldAlert,
      textClass: 'text-rose-400',
      borderClass: 'border-rose-500/40 bg-rose-950/50',
      traceStroke: '#FB7185',
    },
    GUARDED: {
      icon: AlertTriangle,
      textClass: 'text-amber-300',
      borderClass: 'border-amber-500/40 bg-amber-950/40',
      traceStroke: '#FBBF24',
    },
    STABILIZED: {
      icon: CheckCircle2,
      textClass: 'text-emerald-300',
      borderClass: 'border-emerald-500/40 bg-emerald-950/40',
      traceStroke: '#34D399',
    },
  }[vitals.statusLabel];

  const StatusIcon = statusMeta.icon;
  const wavePath = getWaveformPath(vitals.ecgPattern);

  return (
    <section
      aria-label="Patient Telemetry Monitor"
      className="rounded-xl bg-[#0B1120] text-slate-100 border border-slate-800 overflow-hidden shadow-sm"
    >
      {/* Monitor top bar */}
      <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-slate-800/90">
        <div className="flex items-center gap-2.5 min-w-0">
          <Activity className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
          <span className="font-mono text-xs font-medium text-slate-300 truncate">
            {bayName} · Lead II Telemetry
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowCaliper((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showCaliper
                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/50'
                : 'bg-slate-800/80 text-slate-300 border border-slate-700 hover:text-white'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showCaliper ? 'Hide Caliper' : 'QRS Caliper'}</span>
          </button>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-mono font-medium whitespace-nowrap shrink-0 ${statusMeta.borderClass} ${statusMeta.textClass}`}
          >
            <StatusIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{vitals.statusLabel}</span>
          </span>
        </div>
      </div>

      {/* Oscilloscope waveform canvas */}
      <div className="relative h-28 bg-[#070C17] border-b border-slate-800/80 overflow-hidden">
        {/* Subtle 5mm ECG grid */}
        <svg
          className="absolute inset-0 w-full h-full opacity-20"
          aria-hidden="true"
          preserveAspectRatio="none"
        >
          <defs>
            <pattern id="ecg-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#334155" strokeWidth="0.75" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#ecg-grid)" />
        </svg>

        {/* Moving ECG Trace */}
        <svg
          viewBox="0 0 360 96"
          preserveAspectRatio="none"
          className="relative w-[200%] h-full ecg-trace-animate"
          role="img"
          aria-label={`Live ECG waveform showing ${vitals.rhythmLabel}`}
        >
          <path
            d={wavePath}
            fill="none"
            stroke={statusMeta.traceStroke}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Interactive Caliper Overlay */}
        {showCaliper && (
          <div className="absolute inset-0 bg-slate-950/55 flex items-center justify-center px-4">
            <div className="flex items-center gap-4 bg-slate-900/95 border border-sky-400/50 rounded-lg px-4 py-2.5 shadow-md">
              <div className="flex items-center gap-2">
                <span className="inline-block w-0.5 h-7 bg-sky-400" aria-hidden="true" />
                <span className="font-mono text-xs text-sky-300">QRS Onset → J-Point</span>
                <span className="inline-block w-0.5 h-7 bg-sky-400" aria-hidden="true" />
              </div>
              <div className="font-mono text-sm font-semibold text-white tabular-nums">
                Measured QRS: <span className="text-sky-300">{vitals.qrsMs} ms</span>
              </div>
              <span className="font-mono text-xs text-slate-400">
                {vitals.qrsMs > 120 ? '(Widened > 120 ms)' : '(Normal < 120 ms)'}
              </span>
            </div>
          </div>
        )}

        {/* Rhythm label */}
        <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-slate-400 pointer-events-none">
          <span>{vitals.rhythmLabel}</span>
          <span className="tabular-nums">25 mm/s · 10 mm/mV</span>
        </div>
      </div>

      {/* Tabular Vitals Strip */}
      <div className="grid grid-cols-5 divide-x divide-slate-800/90">
        <div className="px-3 py-3">
          <div className="text-[11px] font-mono text-slate-400">HR</div>
          <div className="mt-0.5 font-mono text-xl font-semibold text-emerald-400 tabular-nums">
            {vitals.hr}
            <span className="ml-1 text-[11px] font-normal text-slate-400">bpm</span>
          </div>
        </div>
        <div className="px-3 py-3">
          <div className="text-[11px] font-mono text-slate-400">NIBP</div>
          <div className="mt-0.5 font-mono text-xl font-semibold text-rose-400 tabular-nums">
            {vitals.bp}
          </div>
        </div>
        <div className="px-3 py-3">
          <div className="text-[11px] font-mono text-slate-400">SpO2</div>
          <div className="mt-0.5 font-mono text-xl font-semibold text-sky-400 tabular-nums">
            {vitals.spo2}
            <span className="ml-0.5 text-[11px] font-normal text-slate-400">%</span>
          </div>
        </div>
        <div className="px-3 py-3">
          <div className="text-[11px] font-mono text-slate-400">RR</div>
          <div className="mt-0.5 font-mono text-xl font-semibold text-amber-300 tabular-nums">
            {vitals.rr}
            <span className="ml-0.5 text-[11px] font-normal text-slate-400">/m</span>
          </div>
        </div>
        <div className="px-3 py-3">
          <div className="text-[11px] font-mono text-slate-400">QRS</div>
          <div className="mt-0.5 font-mono text-xl font-semibold text-slate-100 tabular-nums">
            {vitals.qrsMs}
            <span className="ml-0.5 text-[11px] font-normal text-slate-400">ms</span>
          </div>
        </div>
      </div>
    </section>
  );
}
