export type ECGPattern =
  | 'hyperkalemia_severe'
  | 'hyperkalemia_improving'
  | 'sinus_tachycardia'
  | 'normal_sinus';

export interface VitalsSnapshot {
  hr: number;
  bp: string;
  spo2: number;
  rr: number;
  temp: string;
  rhythmLabel: string;
  ecgPattern: ECGPattern;
  qrsMs: number;
  statusLabel: 'CRITICAL' | 'GUARDED' | 'STABILIZED';
}

export interface LabValue {
  name: string;
  value: string;
  unit: string;
  reference: string;
  flag?: 'HIGH' | 'LOW' | 'CRITICAL';
}

export interface ClinicalQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  rationale: string;
  revealedToken: string;
}

export type LockType = 'keypad' | 'dials' | 'anatomy' | 'sequence';

export interface KeypadConfig {
  type: 'keypad';
  codeLength: number;
  correctCode: string;
  formulaHint: string;
  deviceTitle: string;
}

export interface DialSpec {
  id: string;
  label: string;
  options: string[];
  correctValue: string;
}

export interface DialsConfig {
  type: 'dials';
  deviceTitle: string;
  dials: DialSpec[];
}

export interface AnatomyHotspot {
  id: string;
  label: string;
  xPercent: number;
  yPercent: number;
  detail: string;
}

export interface AnatomyConfig {
  type: 'anatomy';
  deviceTitle: string;
  diagramMode: 'thorax' | 'injection';
  hotspots: AnatomyHotspot[];
  correctHotspotId: string;
  secondaryPrompt: string;
  secondaryOptions: string[];
  correctSecondaryIndex: number;
}

export interface SequenceConfig {
  type: 'sequence';
  deviceTitle: string;
  items: string[]; // Scrambled initial order or canonical items; we will scramble deterministically in UI
  correctOrder: string[];
}

export type LockMechanism = KeypadConfig | DialsConfig | AnatomyConfig | SequenceConfig;

export interface EscapeStation {
  id: string;
  number: string;
  title: string;
  mechanismSummary: string;
  clinicalContext: string;
  questions: ClinicalQuestion[];
  lock: LockMechanism;
  hints: [string, string];
  vitalsAfterUnlock: VitalsSnapshot;
  clinicalPearl: string;
}

export interface EmergencyCase {
  id: string;
  bayName: string;
  title: string;
  specialty: string;
  difficulty: 'Standard' | 'Acute' | 'Advanced';
  durationMinutes: number;
  imageUrl: string;
  imageAlt: string;
  patient: {
    name: string;
    ageSex: string;
    weightKg: number;
    chiefComplaint: string;
    history: string;
    physicalExam: string[];
    bedsideImaging: string;
  };
  initialVitals: VitalsSnapshot;
  labs: LabValue[];
  stations: EscapeStation[];
}

export interface CaseProgressRecord {
  caseId: string;
  completed: boolean;
  bestTimeRemainingSec: number;
  bestAccuracy: number;
  attempts: number;
  lastCompletedAt?: string;
}
