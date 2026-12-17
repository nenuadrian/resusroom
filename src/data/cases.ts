import { EmergencyCase } from '../types/escape';

export const EMERGENCY_CASES: EmergencyCase[] = [
  {
    id: 'bay4-hyperkalemia',
    bayName: 'Resus Bay 4',
    title: 'The Missed Dialysis',
    specialty: 'Renal & Cardiac Emergency',
    difficulty: 'Standard',
    durationMinutes: 12,
    imageUrl: '/src/assets/images/case_cardiac_cart_1797525634243.jpg',
    imageAlt: 'Emergency department red crash cart drawer with sterile ampoules and ECG pads',
    patient: {
      name: 'Arthur Pendelton',
      ageSex: '58M',
      weightKg: 82,
      chiefComplaint: 'Profound generalized weakness, diaphoresis, and near-syncope',
      history:
        'End-stage renal disease on Mon/Wed/Fri hemodialysis. Missed his last two sessions due to transportation breakdown. Reports eating bananas and taking lisinopril at home. Arrived via EMS with bradycardia.',
      physicalExam: [
        'General: Lethargic, diaphoretic, oriented to person only',
        'Cardiovascular: Bradycardic at 34 bpm, weak radial pulses, delayed capillary refill (4 s)',
        'Pulmonary: Bibasilar crackles, mild increased work of breathing',
        'Access: Mature left radiocephalic AV fistula with palpable thrill',
      ],
      bedsideImaging:
        '12-Lead ECG: Absent P waves, tall symmetric peaked T waves in V2–V4, and widened QRS complex measuring 180 ms approaching a sine-wave pattern.',
    },
    initialVitals: {
      hr: 34,
      bp: '78/44',
      spo2: 93,
      rr: 22,
      temp: '36.4 °C',
      rhythmLabel: 'Wide-Complex Junctional / Pre-Sine',
      ecgPattern: 'hyperkalemia_severe',
      qrsMs: 180,
      statusLabel: 'CRITICAL',
    },
    labs: [
      { name: 'Potassium (K+)', value: '7.9', unit: 'mmol/L', reference: '3.5–5.1', flag: 'CRITICAL' },
      { name: 'Sodium (Na+)', value: '134', unit: 'mmol/L', reference: '135–145', flag: 'LOW' },
      { name: 'Bicarbonate (HCO3-)', value: '14', unit: 'mmol/L', reference: '22–28', flag: 'LOW' },
      { name: 'Venous pH', value: '7.21', unit: '', reference: '7.32–7.42', flag: 'LOW' },
      { name: 'Glucose (POC)', value: '142', unit: 'mg/dL', reference: '70–140', flag: 'HIGH' },
      { name: 'Creatinine', value: '9.4', unit: 'mg/dL', reference: '0.7–1.3', flag: 'CRITICAL' },
    ],
    stations: [
      {
        id: 'hk-lock-1',
        number: 'Lock 01',
        title: 'Crash Cart Override Keypad',
        mechanismSummary: '4-Digit Keypad · ECG Interval + Stabilizer Concentration',
        clinicalContext:
          'Telemetry shows pre-terminal conduction widening. Inspect the ECG monitor (use the QRS Caliper tool) and select the immediate membrane-stabilizing intervention to derive the Crash Cart override PIN.',
        questions: [
          {
            id: 'hk-q1',
            prompt: 'Which ECG abnormality on the monitor signals imminent progression to sine-wave arrest?',
            options: [
              'Delta waves with shortened PR interval',
              'Widened QRS (180 ms) with peaked T waves and absent P waves',
              'Sawtooth atrial flutter waves at 300/min',
              'Diffuse ST depression with U waves',
            ],
            correctIndex: 1,
            rationale:
              'Severe hyperkalemia progressively flattens P waves, peaks T waves, and widens the QRS complex (here 180 ms) before degenerating into a sine-wave pattern and VF/asystole.',
            revealedToken: 'QRS Width: 180 ms (Code Prefix: 18)',
          },
          {
            id: 'hk-q2',
            prompt: 'Which IV agent must be given first to immediately stabilize the cardiac myocyte membrane?',
            options: [
              'Furosemide 80 mg IV',
              'Sodium Polystyrene Sulfonate PO',
              'Calcium Gluconate 10% (10 mL IV)',
              'Regular Insulin 10 Units IV alone',
            ],
            correctIndex: 2,
            rationale:
              'IV Calcium Gluconate 10% acts within 1–3 minutes to restore the gradient between resting and threshold potential, protecting the myocardium without lowering serum potassium.',
            revealedToken: 'Calcium Gluconate: 10% (Code Suffix: 10)',
          },
        ],
        lock: {
          type: 'keypad',
          codeLength: 4,
          correctCode: '1810',
          formulaHint: 'Combine [QRS ms first 2 digits] + [Calcium Gluconate %]',
          deviceTitle: 'Red Crash Cart — Drawer 1 Electronic Lock',
        },
        hints: [
          'Check the ECG QRS measurement using the monitor caliper (180 ms) and the concentration of standard IV Calcium Gluconate (10%).',
          'Take "18" from 180 ms and "10" from 10% Calcium Gluconate to form the 4-digit PIN: 1810.',
        ],
        vitalsAfterUnlock: {
          hr: 48,
          bp: '88/52',
          spo2: 95,
          rr: 20,
          temp: '36.4 °C',
          rhythmLabel: 'Slow Sinus / Narrowing QRS',
          ecgPattern: 'hyperkalemia_improving',
          qrsMs: 124,
          statusLabel: 'GUARDED',
        },
        clinicalPearl:
          'IV Calcium protects the heart for 30–60 minutes; you must immediately follow with intracellular K+ shifting and total-body elimination.',
      },
      {
        id: 'hk-lock-2',
        number: 'Lock 02',
        title: 'Infusion Manifold Safe',
        mechanismSummary: '3-Dial Selector · Intracellular Potassium Shift',
        clinicalContext:
          'Calcium stabilized the myocardium, but serum K+ remains 7.9 mmol/L. Check the POC glucose on the lab panel and configure the 3-dial infusion safe to shift potassium inside the cells.',
        questions: [
          {
            id: 'hk-q3',
            prompt: 'Point-of-care glucose is 142 mg/dL. What is the safest rapid intracellular K+ shift regimen?',
            options: [
              'Regular Insulin 10 Units IV + Dextrose 50% (25 g IV)',
              'Regular Insulin 10 Units IV without Dextrose',
              'Dextrose 50% IV push without Insulin',
              'Calcium Chloride repeat bolus alone',
            ],
            correctIndex: 0,
            rationale:
              'Because baseline glucose is below 250 mg/dL, Regular Insulin 10 Units IV must be paired with D50 (25 g IV) to drive K+ intracellularly while preventing delayed hypoglycemia.',
            revealedToken: 'Shift Regimen: Insulin 10 Units + D50',
          },
          {
            id: 'hk-q4',
            prompt: 'Which cellular pump is stimulated by insulin and beta-2 agonists to move potassium intracellularly?',
            options: [
              'Voltage-gated L-type Ca2+ channel',
              'Sarcolemmal Na+/K+ ATPase pump',
              'Renal collecting duct ENaC channel',
              'Gastric H+/K+ ATPase',
            ],
            correctIndex: 1,
            rationale:
              'Insulin and high-dose nebulized beta-2 agonists (albuterol) activate Na+/K+ ATPase pumps, shifting K+ into skeletal muscle and hepatic cells within 15–30 minutes.',
            revealedToken: 'Mechanism: Na+/K+ ATPase · Adjunct: Albuterol Neb',
          },
        ],
        lock: {
          type: 'dials',
          deviceTitle: 'Pyxis Infusion Manifold — 3-Tumbler Safe',
          dials: [
            {
              id: 'insulin-dose',
              label: 'Regular Insulin Dose',
              options: ['5 Units', '10 Units', '25 Units', '50 Units'],
              correctValue: '10 Units',
            },
            {
              id: 'pump-target',
              label: 'Cellular Pump',
              options: ['Na+/K+ ATPase', 'L-Type Ca2+ Channel', 'ENaC Channel', 'H+/K+ Exchanger'],
              correctValue: 'Na+/K+ ATPase',
            },
            {
              id: 'adjunct-neb',
              label: 'Nebulized Adjunct',
              options: ['Atropine', 'Albuterol Neb', 'Racemic Epinephrine', 'Ipratropium'],
              correctValue: 'Albuterol Neb',
            },
          ],
        },
        hints: [
          'Standard hyperkalemia shift uses 10 Units Regular Insulin (+ D50 since glucose is 142) plus high-dose nebulized Albuterol.',
          'Set Dial 1 to "10 Units", Dial 2 to "Na+/K+ ATPase", and Dial 3 to "Albuterol Neb".',
        ],
        vitalsAfterUnlock: {
          hr: 62,
          bp: '102/62',
          spo2: 97,
          rr: 18,
          temp: '36.5 °C',
          rhythmLabel: 'Sinus Bradycardia / Normalizing T',
          ecgPattern: 'hyperkalemia_improving',
          qrsMs: 102,
          statusLabel: 'GUARDED',
        },
        clinicalPearl:
          'Albuterol 10–20 mg nebulized (4–8× the standard asthma dose) lowers serum K+ by ~0.5–1.0 mmol/L and is additive with insulin.',
      },
      {
        id: 'hk-lock-3',
        number: 'Lock 03',
        title: 'Dialysis Access Locker',
        mechanismSummary: 'Priority Sequence · Total-Body Potassium Clearance',
        clinicalContext:
          'Your patient is stabilizing, but intracellular shifts are temporary. Sequence the complete hyperkalemia management pathway to unlock the emergency hemodialysis access locker.',
        questions: [
          {
            id: 'hk-q5',
            prompt: 'Why is IV Furosemide unreliable as definitive K+ removal for Arthur?',
            options: [
              'Furosemide causes acute hyperkalemia',
              'He has ESRD with anuria and cannot excrete urinary potassium',
              'Loop diuretics antagonize Calcium Gluconate',
              'His blood pressure is too high for loop diuretics',
            ],
            correctIndex: 1,
            rationale:
              'In anuric ESRD patients, renal potassium excretion is negligible; emergent hemodialysis is the definitive treatment to remove total-body potassium.',
            revealedToken: 'Definitive Clearance: Emergent Hemodialysis',
          },
        ],
        lock: {
          type: 'sequence',
          deviceTitle: 'Nephrology Cart — Priority Sequence Lock',
          items: [
            'Initiate emergent hemodialysis via AV fistula',
            'Shift K+ intracellularly (Insulin + D50 & Albuterol)',
            'Stabilize myocardium (Calcium Gluconate 10% IV)',
            'Administer GI K+ binder (Sodium Zirconium)',
          ],
          correctOrder: [
            'Stabilize myocardium (Calcium Gluconate 10% IV)',
            'Shift K+ intracellularly (Insulin + D50 & Albuterol)',
            'Administer GI K+ binder (Sodium Zirconium)',
            'Initiate emergent hemodialysis via AV fistula',
          ],
        },
        hints: [
          'Always follow the "Stabilize -> Shift -> Eliminate" resuscitation hierarchy.',
          'Order: 1. Calcium Gluconate -> 2. Insulin + D50 & Albuterol -> 3. GI K+ binder -> 4. Emergent hemodialysis.',
        ],
        vitalsAfterUnlock: {
          hr: 70,
          bp: '112/68',
          spo2: 98,
          rr: 16,
          temp: '36.5 °C',
          rhythmLabel: 'Normal Sinus Rhythm',
          ecgPattern: 'normal_sinus',
          qrsMs: 92,
          statusLabel: 'STABILIZED',
        },
        clinicalPearl:
          'Never puncture or place IVs/BP cuffs on the AV fistula arm except by trained dialysis staff accessing the fistula for hemodialysis.',
      },
      {
        id: 'hk-lock-4',
        number: 'Lock 04',
        title: 'Resus Bay 4 Exit Gate',
        mechanismSummary: '3-Dial Disposition · Final Clinical Synthesis',
        clinicalContext:
          'Before unlocking Bay 4 for dialysis transfer, verify the core physiology and safe disposition parameters on the exit terminal.',
        questions: [
          {
            id: 'hk-q6',
            prompt: 'How does Calcium Gluconate protect the heart during severe hyperkalemia?',
            options: [
              'Directly lowers serum potassium via renal excretion',
              'Restores resting membrane potential to -90 mV immediately',
              'Raises threshold potential to re-establish the excitability gradient',
              'Drives potassium into cells via insulin receptor cross-reactivity',
            ],
            correctIndex: 2,
            rationale:
              'Hyperkalemia makes resting membrane potential less negative; IV Calcium raises the threshold potential (less negative), restoring the voltage gap needed for normal Na+ channel activation.',
            revealedToken: 'Synthesis Verified: Membrane Gradient Restored',
          },
        ],
        lock: {
          type: 'dials',
          deviceTitle: 'Bay 4 Exit Door — Disposition Terminal',
          dials: [
            {
              id: 'final-dx',
              label: 'Primary Etiology',
              options: ['Hyperkalemia', 'Hypokalemia', 'Inferior STEMI', 'Digoxin Toxicity'],
              correctValue: 'Hyperkalemia',
            },
            {
              id: 'k-target',
              label: 'Safe Post-HD Target',
              options: ['< 2.5 mmol/L', '< 5.5 mmol/L', '> 6.5 mmol/L', '8.0 mmol/L'],
              correctValue: '< 5.5 mmol/L',
            },
            {
              id: 'disposition',
              label: 'Definitive Transfer',
              options: ['Discharge Home', 'Telemetry Only', 'Emergent Hemodialysis', 'Furosemide Drip'],
              correctValue: 'Emergent Hemodialysis',
            },
          ],
        },
        hints: [
          'Match the primary electrolyte crisis, safe potassium goal (< 5.5 mmol/L), and definitive dialysis transfer.',
          'Set: Hyperkalemia · < 5.5 mmol/L · Emergent Hemodialysis.',
        ],
        vitalsAfterUnlock: {
          hr: 72,
          bp: '118/74',
          spo2: 99,
          rr: 16,
          temp: '36.6 °C',
          rhythmLabel: 'Normal Sinus Rhythm',
          ecgPattern: 'normal_sinus',
          qrsMs: 88,
          statusLabel: 'STABILIZED',
        },
        clinicalPearl:
          'Repeat serum potassium 1–2 hours after shifting therapy to guard against rebound hyperkalemia or delayed insulin-induced hypoglycemia.',
      },
    ],
  },
  {
    id: 'bay2-pneumothorax',
    bayName: 'Trauma Bay 2',
    title: 'The Stairwell Fall',
    specialty: 'Trauma & Thoracic Surgery',
    difficulty: 'Acute',
    durationMinutes: 10,
    imageUrl: '/src/assets/images/case_thoracic_anatomy_1797525633424.jpg',
    imageAlt: 'Scientific illustration of human thoracic ribcage and lungs pleural space anatomy',
    patient: {
      name: 'Marcus Vance',
      ageSex: '31M',
      weightKg: 78,
      chiefComplaint: 'Severe acute dyspnea, right chest pain, and rapid hemodynamic collapse',
      history:
        'High-velocity fall down a concrete stairwell 20 minutes ago with blunt impact to the right lateral chest wall. EMS applied a non-rebreather mask at 15 L/min, yet SpO2 continues falling.',
      physicalExam: [
        'Airway/Neck: Trachea visibly deviated to the LEFT; prominent jugular venous distension (JVD)',
        'Chest/Lungs: Absent breath sounds over the entire RIGHT hemithorax; hyperresonance to percussion on the RIGHT',
        'Cardiovascular: Tachycardic at 136 bpm, thready radial pulses, cool extremities',
        'Subcutaneous emphysema palpable along right lateral ribs 4–6',
      ],
      bedsideImaging:
        'Bedside eFAST Lung Ultrasound: Absent pleural sliding and Barcode (Stratosphere) sign across the right anterior/lateral chest wall. Left lung shows normal seashore sign.',
    },
    initialVitals: {
      hr: 136,
      bp: '76/48',
      spo2: 81,
      rr: 34,
      temp: '36.8 °C',
      rhythmLabel: 'Sinus Tachycardia (Obstructive Shock)',
      ecgPattern: 'sinus_tachycardia',
      qrsMs: 84,
      statusLabel: 'CRITICAL',
    },
    labs: [
      { name: 'Lactate (POC)', value: '5.4', unit: 'mmol/L', reference: '0.5–2.0', flag: 'CRITICAL' },
      { name: 'PaO2 (ABG on NRB)', value: '52', unit: 'mmHg', reference: '80–100', flag: 'CRITICAL' },
      { name: 'Arterial pH', value: '7.28', unit: '', reference: '7.35–7.45', flag: 'LOW' },
      { name: 'Hemoglobin', value: '12.6', unit: 'g/dL', reference: '13.5–17.5', flag: 'LOW' },
      { name: 'Shock Index (HR/SBP)', value: '1.79', unit: '', reference: '0.5–0.7', flag: 'CRITICAL' },
    ],
    stations: [
      {
        id: 'tp-lock-1',
        number: 'Lock 01',
        title: 'Trauma Cart Airway Keypad',
        mechanismSummary: '4-Digit Keypad · ATLS Intercostal Landmarks',
        clinicalContext:
          'Do not send an unstable patient to radiology. Diagnose the shock physiology from the physical exam and derive the ATLS needle decompression intercostal spaces to unlock the Trauma Cart.',
        questions: [
          {
            id: 'tp-q1',
            prompt: 'Absent right breath sounds, right hyperresonance, JVD, and left tracheal deviation confirm:',
            options: [
              'Pericardial tamponade',
              'Right-sided Tension Pneumothorax (Obstructive Shock)',
              'Massive left pulmonary embolism',
              'Neurogenic spinal shock',
            ],
            correctIndex: 1,
            rationale:
              'Unilateral absent breath sounds with hyperresonance and contralateral tracheal deviation define tension pneumothorax, causing obstructive shock by kinking the vena cava. Tamponade presents with equal breath sounds.',
            revealedToken: 'Adult ATLS 10th Ed Primary Site: 5th ICS (05)',
          },
          {
            id: 'tp-q2',
            prompt: 'Alongside the adult 4th–5th ICS anterior axillary site, which classic alternative landmark is used in pediatrics or thin adults?',
            options: [
              '2nd Intercostal Space, Midclavicular Line (02)',
              '8th Intercostal Space, Paraspinal Line (08)',
              '1st Intercostal Space, Sternal Border (01)',
              '9th Intercostal Space, Subxiphoid (09)',
            ],
            correctIndex: 0,
            rationale:
              'ATLS 10th Edition recommends the 4th–5th ICS anterior-to-midaxillary line in adults due to thinner chest wall depth, while the 2nd ICS midclavicular line remains the pediatric/alternative site.',
            revealedToken: 'Alternative Landmark: 2nd ICS MCL (02)',
          },
        ],
        lock: {
          type: 'keypad',
          codeLength: 4,
          correctCode: '0502',
          formulaHint: 'Combine [Adult Anterior Axillary ICS: 05] + [Alternative MCL ICS: 02]',
          deviceTitle: 'Trauma Bay 2 — Decompression Kit Keypad',
        },
        hints: [
          'ATLS 10th Ed adult preferred space is 4th/5th ICS (05) and the classic alternative is 2nd ICS (02).',
          'Enter 0502 on the trauma cart keypad.',
        ],
        vitalsAfterUnlock: {
          hr: 126,
          bp: '84/54',
          spo2: 85,
          rr: 30,
          temp: '36.8 °C',
          rhythmLabel: 'Sinus Tachycardia',
          ecgPattern: 'sinus_tachycardia',
          qrsMs: 84,
          statusLabel: 'CRITICAL',
        },
        clinicalPearl:
          'Tension pneumothorax is strictly a clinical diagnosis; waiting for a portable chest X-ray delays decompression and precipitates PEA arrest.',
      },
      {
        id: 'tp-lock-2',
        number: 'Lock 02',
        title: 'Anatomical Decompression Lock',
        mechanismSummary: 'Interactive Thorax Pin · Site & Rib-Edge Technique',
        clinicalContext:
          'With the 14-gauge angiocatheter in hand, pinpoint the exact anatomical insertion site on the patient thorax diagram and specify the rib-border rule to avoid intercostal vessel injury.',
        questions: [
          {
            id: 'tp-q3',
            prompt: 'What is the immediate priority before ordering any chest imaging?',
            options: [
              'Obtain portable AP Chest X-Ray first',
              'Immediate needle thoracostomy decompression',
              'Start IV norepinephrine infusion alone',
              'Perform emergent endotracheal intubation before decompression',
            ],
            correctIndex: 1,
            rationale:
              'Positive-pressure ventilation prior to decompression worsens tension physiology rapidly. Immediate needle decompression restores venous return.',
            revealedToken: 'Site: Right 5th ICS Anterior Axillary Line',
          },
        ],
        lock: {
          type: 'anatomy',
          deviceTitle: 'Patient Thorax — Sterile Insertion Target',
          diagramMode: 'thorax',
          hotspots: [
            {
              id: 'left-2nd-mcl',
              label: 'Left 2nd ICS (MCL)',
              xPercent: 64,
              yPercent: 28,
              detail: 'Contralateral upper anterior chest',
            },
            {
              id: 'right-5th-aal',
              label: 'Right 5th ICS (Anterior Axillary)',
              xPercent: 22,
              yPercent: 52,
              detail: 'Right lateral safety triangle (4th–5th ICS AAL)',
            },
            {
              id: 'subxiphoid',
              label: 'Subxiphoid Pericardial',
              xPercent: 50,
              yPercent: 62,
              detail: 'Inferior sternal notch',
            },
            {
              id: 'right-8th-base',
              label: 'Right 8th ICS (Diaphragmatic)',
              xPercent: 28,
              yPercent: 74,
              detail: 'Low right costal margin (liver risk)',
            },
          ],
          correctHotspotId: 'right-5th-aal',
          secondaryPrompt: 'Where relative to the rib must the needle/tube pass to protect the neurovascular bundle?',
          secondaryOptions: [
            'Inferior border of the rib above',
            'Superior border of the rib below',
            'Directly through costal cartilage',
          ],
          correctSecondaryIndex: 1,
        },
        hints: [
          'Remember: Right-sided pathology! Look for the right lateral 5th ICS anterior axillary pin (patient right = viewer left).',
          'Select "Right 5th ICS (Anterior Axillary)" on the diagram and "Superior border of the rib below" (the VAN bundle runs along the inferior rib groove).',
        ],
        vitalsAfterUnlock: {
          hr: 102,
          bp: '104/66',
          spo2: 94,
          rr: 22,
          temp: '36.8 °C',
          rhythmLabel: 'Sinus Tachycardia (Resolving)',
          ecgPattern: 'sinus_tachycardia',
          qrsMs: 84,
          statusLabel: 'GUARDED',
        },
        clinicalPearl:
          'The intercostal Vein, Artery, and Nerve run tucked beneath the inferior margin of each rib—always insert just OVER the top (superior border) of the rib below.',
      },
      {
        id: 'tp-lock-3',
        number: 'Lock 03',
        title: 'Pleur-evac Drainage Safe',
        mechanismSummary: '3-Dial Selector · Tube Thoracostomy Setup',
        clinicalContext:
          'A hiss of pressurized air escapes and blood pressure recovers! Bedside ultrasound shows a small 300 mL right hemothorax component. Configure the definitive chest tube & drainage unit.',
        questions: [
          {
            id: 'tp-q4',
            prompt: 'Which finding on the 3-chamber Pleur-evac unit indicates an active pleural air leak?',
            options: [
              'Continuous gentle bubbling in the suction control chamber',
              'Intermittent or continuous bubbling in the water-seal chamber',
              'Absence of tidaling with respiration',
              'Serosanguinous fluid in the collection chamber',
            ],
            correctIndex: 1,
            rationale:
              'Bubbling in the water-seal chamber means air is escaping from the pleural space (ongoing air leak or bronchopleural fistula).',
            revealedToken: 'Hemopneumothorax Caliber: 28 Fr · Suction: -20 cmH2O',
          },
        ],
        lock: {
          type: 'dials',
          deviceTitle: 'Chest Tube Supply Vault — 3-Dial Lock',
          dials: [
            {
              id: 'tube-size',
              label: 'Chest Tube Size',
              options: ['14 Fr Pigtail', '28 Fr Chest Tube', '8 Fr Catheter', '36 Fr Rectal'],
              correctValue: '28 Fr Chest Tube',
            },
            {
              id: 'suction-lvl',
              label: 'Wall Suction',
              options: ['0 cmH2O', '-10 cmH2O', '-20 cmH2O', '-60 cmH2O'],
              correctValue: '-20 cmH2O',
            },
            {
              id: 'leak-chamber',
              label: 'Air Leak Indicator',
              options: ['Collection Chamber', 'Water-Seal Chamber', 'Suction Control', 'Humidifier'],
              correctValue: 'Water-Seal Chamber',
            },
          ],
        },
        hints: [
          'Trauma with hemothorax component needs a larger bore tube (28 Fr) rather than a 14 Fr pigtail, at standard -20 cmH2O suction.',
          'Set: 28 Fr Chest Tube · -20 cmH2O · Water-Seal Chamber.',
        ],
        vitalsAfterUnlock: {
          hr: 88,
          bp: '114/72',
          spo2: 98,
          rr: 18,
          temp: '36.8 °C',
          rhythmLabel: 'Normal Sinus Rhythm',
          ecgPattern: 'normal_sinus',
          qrsMs: 84,
          statusLabel: 'STABILIZED',
        },
        clinicalPearl:
          'Recent ATLS updates favor 28–32 Fr (rather than oversized 36–40 Fr) tubes for acute trauma hemothorax—same drainage efficacy with significantly less pain.',
      },
      {
        id: 'tp-lock-4',
        number: 'Lock 04',
        title: 'Trauma Bay 2 Exit Gate',
        mechanismSummary: 'Priority Sequence · Post-Procedure Disposition',
        clinicalContext:
          'Drainage is connected and tidaling smoothly with 320 mL initial dark blood. Order the complete trauma stabilization sequence to clear Bay 2 for CT & Trauma ICU admission.',
        questions: [
          {
            id: 'tp-q5',
            prompt: 'If immediate bloody chest tube output had exceeded 1,500 mL (or >200 mL/hr for 2–4h), what would be indicated?',
            options: [
              'Clamp the chest tube to tamponade bleeding',
              'Emergent operative thoracotomy',
              'Increase suction to -60 cmH2O',
              'Administer oral tranexamic acid and observe',
            ],
            correctIndex: 1,
            rationale:
              'Never clamp a briskly bleeding trauma chest tube; massive hemothorax (>1,500 mL immediate output or >200 mL/hr) is an indication for emergent thoracotomy.',
            revealedToken: 'Disposition Protocol Confirmed',
          },
        ],
        lock: {
          type: 'sequence',
          deviceTitle: 'Bay 2 Exit Door — Trauma Sequence Lock',
          items: [
            'Insert 28 Fr chest tube on -20 cmH2O water seal',
            'Confirm lung re-expansion on post-procedure CXR',
            'Recognize tension physiology clinically (no CXR delay)',
            'Decompress immediately at Right 4th–5th ICS AAL',
          ],
          correctOrder: [
            'Recognize tension physiology clinically (no CXR delay)',
            'Decompress immediately at Right 4th–5th ICS AAL',
            'Insert 28 Fr chest tube on -20 cmH2O water seal',
            'Confirm lung re-expansion on post-procedure CXR',
          ],
        },
        hints: [
          'Sequence moves from clinical diagnosis -> needle decompression -> tube thoracostomy -> confirmatory CXR.',
          'Order: Recognize clinically -> Needle decompress Right 4th–5th ICS -> 28 Fr chest tube -> Post-procedure CXR.',
        ],
        vitalsAfterUnlock: {
          hr: 82,
          bp: '118/76',
          spo2: 99,
          rr: 16,
          temp: '36.8 °C',
          rhythmLabel: 'Normal Sinus Rhythm',
          ecgPattern: 'normal_sinus',
          qrsMs: 84,
          statusLabel: 'STABILIZED',
        },
        clinicalPearl:
          'Never clamp a chest tube in a patient with an active air leak—it rapidly recreates tension pneumothorax.',
      },
    ],
  },
  {
    id: 'bay1-anaphylaxis',
    bayName: 'Resus Bay 1',
    title: 'The Ward 7 Reaction',
    specialty: 'Allergy & Critical Care',
    difficulty: 'Advanced',
    durationMinutes: 10,
    imageUrl: '/src/assets/images/case_epinephrine_tray_1797525634096.jpg',
    imageAlt: 'Sterile glass medical vials and emergency syringe in stainless steel tray',
    patient: {
      name: 'Elena Rostova',
      ageSex: '24F',
      weightKg: 60,
      chiefComplaint: 'Sudden throat tightness, stridor, diffuse urticaria, and hypotension',
      history:
        'Admitted for pyelonephritis; IV Ceftriaxone infusion started 8 minutes ago. History of severe migraines treated with daily Propranolol 80 mg.',
      physicalExam: [
        'Airway: Audible inspiratory stridor, hoarse voice, mild uvular edema',
        'Skin: Diffuse raised erythematous wheals across trunk and neck; flushing',
        'Pulmonary: Bilateral expiratory wheezing, prolonged expiratory phase',
        'Cardiovascular: Hypotensive (72/40 mmHg), heart rate only mildly elevated at 104 bpm (blunted by beta-blocker)',
      ],
      bedsideImaging:
        'Bedside Airway Assessment: Supraglottic edema progressing. IV Ceftriaxone line still clamped/hanging at bedside pole.',
    },
    initialVitals: {
      hr: 104,
      bp: '72/40',
      spo2: 86,
      rr: 28,
      temp: '37.9 °C',
      rhythmLabel: 'Blunted Sinus Tachycardia (Beta-Blocked)',
      ecgPattern: 'sinus_tachycardia',
      qrsMs: 80,
      statusLabel: 'CRITICAL',
    },
    labs: [
      { name: 'Weight', value: '60', unit: 'kg', reference: 'Adult', flag: undefined },
      { name: 'Serum Lactate', value: '3.9', unit: 'mmol/L', reference: '0.5–2.0', flag: 'HIGH' },
      { name: 'Venous pH', value: '7.31', unit: '', reference: '7.32–7.42', flag: 'LOW' },
      { name: 'Tryptase (Ordered)', value: 'Pending', unit: 'ng/mL', reference: '< 11.4', flag: undefined },
      { name: 'Beta-Blocker Level', value: 'Active Rx', unit: 'Propranolol', reference: '80 mg/day', flag: 'HIGH' },
    ],
    stations: [
      {
        id: 'an-lock-1',
        number: 'Lock 01',
        title: 'Epinephrine Pyxis Keypad',
        mechanismSummary: '4-Digit Keypad · Weight-Based Dose + Concentration',
        clinicalContext:
          'Inspiratory stridor and distributive shock require immediate anaphylaxis treatment. Calculate the exact dose and concentration for this 60 kg patient to unlock the Epinephrine Pyxis drawer.',
        questions: [
          {
            id: 'an-q1',
            prompt: 'What is the single most critical first-line medication, concentration, and route?',
            options: [
              'Diphenhydramine 50 mg IV push',
              'Epinephrine 1:1000 (1.0 mg/mL) Intramuscular',
              'Methylprednisolone 125 mg IV push',
              'Epinephrine 1:10,000 (0.1 mg/mL) IV bolus',
            ],
            correctIndex: 1,
            rationale:
              'Intramuscular Epinephrine 1:1000 (1.0 mg/mL) is the sole first-line lifesaving therapy for anaphylaxis. IV antihistamines and steroids never replace or delay epinephrine.',
            revealedToken: 'Concentration: 1:1000 = 1.0 mg/mL (Suffix: 10)',
          },
          {
            id: 'an-q2',
            prompt: 'Using 0.01 mg/kg (max 0.5 mg), what is the correct single IM dose for Elena (60 kg)?',
            options: [
              '0.1 mg (01)',
              '0.3 mg (03)',
              '0.5 mg (05)',
              '1.0 mg (10)',
            ],
            correctIndex: 2,
            rationale:
              '0.01 mg/kg × 60 kg = 0.6 mg, capped at the adult maximum single IM dose of 0.5 mg (0.5 mL of 1:1000).',
            revealedToken: 'Adult Max Single Dose: 0.5 mg (Prefix: 05)',
          },
        ],
        lock: {
          type: 'keypad',
          codeLength: 4,
          correctCode: '0510',
          formulaHint: 'Combine [Dose in tenths mg: 05] + [1.0 mg/mL in tenths: 10]',
          deviceTitle: 'Bay 1 Pyxis — Epinephrine Emergency Drawer',
        },
        hints: [
          'Her 60 kg weight (0.01 mg/kg = 0.6 mg) hits the adult cap of 0.5 mg ("05"), and 1:1000 concentration is 1.0 mg/mL ("10").',
          'Enter 0510 on the Pyxis keypad.',
        ],
        vitalsAfterUnlock: {
          hr: 112,
          bp: '84/50',
          spo2: 91,
          rr: 24,
          temp: '37.9 °C',
          rhythmLabel: 'Sinus Tachycardia',
          ecgPattern: 'sinus_tachycardia',
          qrsMs: 80,
          statusLabel: 'GUARDED',
        },
        clinicalPearl:
          'Never give 1:1000 epinephrine IV push—uncontrolled IV boluses carry high risk of lethal arrhythmias and hypertensive crisis.',
      },
      {
        id: 'an-lock-2',
        number: 'Lock 02',
        title: 'Anatomical Injection Map',
        mechanismSummary: 'Interactive Body Pin · Optimal IM Delivery',
        clinicalContext:
          'You have drawn 0.5 mL of 1:1000 Epinephrine. Select the optimal anatomical injection site and needle angle on the patient map for rapid systemic absorption.',
        questions: [
          {
            id: 'an-q3',
            prompt: 'Why is the anterolateral thigh (vastus lateralis) preferred over the deltoid or subcutaneous tissue?',
            options: [
              'Subcutaneous fat absorbs epinephrine fastest',
              'Vastus lateralis delivers significantly faster, higher peak plasma levels than deltoid or SubQ',
              'Deltoid injection causes permanent radial nerve palsy',
              'Thigh injection prevents the need for IV fluids',
            ],
            correctIndex: 1,
            rationale:
              'Superior muscle vascularity in the vastus lateralis achieves peak plasma epinephrine concentrations in ~8 minutes compared with >30 minutes for subcutaneous or deltoid routes.',
            revealedToken: 'Target Muscle: Anterolateral Thigh (Vastus Lateralis)',
          },
        ],
        lock: {
          type: 'anatomy',
          deviceTitle: 'Administration Guide — Injection Site Verification',
          diagramMode: 'injection',
          hotspots: [
            {
              id: 'deltoid',
              label: 'Left Deltoid (Upper Arm)',
              xPercent: 72,
              yPercent: 30,
              detail: 'Slower absorption than thigh during shock',
            },
            {
              id: 'vastus-lateralis',
              label: 'Anterolateral Thigh (Vastus Lateralis)',
              xPercent: 34,
              yPercent: 68,
              detail: 'Middle third of lateral thigh — rapid peak uptake',
            },
            {
              id: 'abdomen-subq',
              label: 'Periumbilical Subcutaneous',
              xPercent: 52,
              yPercent: 48,
              detail: 'Subcutaneous depot — delayed absorption',
            },
            {
              id: 'antecubital-iv',
              label: 'Antecubital Vein',
              xPercent: 24,
              yPercent: 44,
              detail: 'Direct IV bolus (unsafe for 1:1000)',
            },
          ],
          correctHotspotId: 'vastus-lateralis',
          secondaryPrompt: 'Select the needle insertion angle for intramuscular delivery:',
          secondaryOptions: [
            '15 degrees (intradermal)',
            '45 degrees (subcutaneous)',
            '90 degrees perpendicular to skin',
          ],
          correctSecondaryIndex: 2,
        },
        hints: [
          'Pick the large lateral thigh muscle (vastus lateralis) and perpendicular IM angle.',
          'Select "Anterolateral Thigh (Vastus Lateralis)" + "90 degrees perpendicular to skin".',
        ],
        vitalsAfterUnlock: {
          hr: 108,
          bp: '78/46',
          spo2: 94,
          rr: 22,
          temp: '37.9 °C',
          rhythmLabel: 'Refractory Distributive Shock',
          ecgPattern: 'sinus_tachycardia',
          qrsMs: 80,
          statusLabel: 'GUARDED',
        },
        clinicalPearl:
          'IM epinephrine can be repeated every 5–15 minutes if symptoms persist—up to 20% of patients require more than one dose.',
      },
      {
        id: 'an-lock-3',
        number: 'Lock 03',
        title: 'Refractory Shock Rescue Safe',
        mechanismSummary: '3-Dial Selector · Beta-Blocker Antidote',
        clinicalContext:
          'Despite 2 IM Epinephrine doses and 2 L of isotonic crystalloid, BP remains 78/46 mmHg! Review her medication list (Propranolol) and configure the rescue antidote safe.',
        questions: [
          {
            id: 'an-q4',
            prompt: 'Why is Elena refractory to epinephrine, and which rescue agent bypasses her beta-blockade?',
            options: [
              'Propranolol blocks beta receptors; administer Glucagon IV (1–5 mg)',
              'Propranolol blocks alpha receptors; administer Phenylephrine PO',
              'Ceftriaxone chelates epinephrine; administer Naloxone IV',
              'Propranolol causes bradykinin surge; administer Icatibant',
            ],
            correctIndex: 0,
            rationale:
              'Beta-blockers blunt epinephrine inotropy/chronotropy and leave unopposed alpha vasoconstriction. Glucagon directly activates myocardial adenylate cyclase (cAMP) independently of beta receptors.',
            revealedToken: 'Rescue: Glucagon IV (Direct cAMP Activation)',
          },
        ],
        lock: {
          type: 'dials',
          deviceTitle: 'Critical Care Med-Safe — Rescue Configuration',
          dials: [
            {
              id: 'rescue-drug',
              label: 'Rescue Medication',
              options: ['Atropine', 'Glucagon', 'Hydrocortisone', 'Famotidine'],
              correctValue: 'Glucagon',
            },
            {
              id: 'rescue-mech',
              label: 'Receptor Bypass',
              options: [
                'Direct cAMP Activation',
                'H1 Receptor Blockade',
                'Muscarinic Antagonism',
                'Na+ Channel Blockade',
              ],
              correctValue: 'Direct cAMP Activation',
            },
            {
              id: 'positioning',
              label: 'Hemodynamic Position',
              options: ['Sit Bolt Upright', 'Supine + Legs Elevated', 'Prone', 'Trendelenburg Head-Down'],
              correctValue: 'Supine + Legs Elevated',
            },
          ],
        },
        hints: [
          'Glucagon activates cAMP independently of blocked beta receptors; keep hypotensive anaphylaxis patients supine with legs elevated to avoid empty-ventricle collapse.',
          'Set: Glucagon · Direct cAMP Activation · Supine + Legs Elevated.',
        ],
        vitalsAfterUnlock: {
          hr: 96,
          bp: '110/68',
          spo2: 98,
          rr: 18,
          temp: '37.8 °C',
          rhythmLabel: 'Sinus Rhythm (Stabilizing)',
          ecgPattern: 'normal_sinus',
          qrsMs: 80,
          statusLabel: 'STABILIZED',
        },
        clinicalPearl:
          'Never sit a hypotensive anaphylaxis patient upright abruptly—sudden postural pooling can trigger "empty ventricle syndrome" and immediate cardiac arrest.',
      },
      {
        id: 'an-lock-4',
        number: 'Lock 04',
        title: 'Bay 1 Biphasic Observation Gate',
        mechanismSummary: 'Priority Sequence · Adjuncts & Monitoring',
        clinicalContext:
          'Stridor and wheezing have resolved and blood pressure is stable. Sequence the full anaphylaxis response and safe observation period to unlock Bay 1.',
        questions: [
          {
            id: 'an-q5',
            prompt: 'After stabilization, what is the minimum observation duration to monitor for biphasic anaphylaxis?',
            options: [
              '30 minutes after hives fade',
              '4 to 6 hours minimum (longer for severe/refractory cases)',
              'Immediate discharge once BP > 100 systolic',
              '72 hours mandatory ICU stay for all mild cases',
            ],
            correctIndex: 1,
            rationale:
              'Biphasic reactions occur in up to 5–20% of cases without re-exposure, typically within 4–6 hours. Severe or refractory cases require extended observation plus an outpatient Epinephrine auto-injector prescription.',
            revealedToken: 'Observation Window: 4–6 Hours Minimum',
          },
        ],
        lock: {
          type: 'sequence',
          deviceTitle: 'Bay 1 Exit Door — Protocol Sequence',
          items: [
            'Administer H1/H2 blockers + steroids; observe 4–6 hours',
            'Give isotonic IV fluids + Glucagon for beta-blockade',
            'Stop IV Ceftriaxone infusion immediately',
            'Inject Epinephrine 0.5 mg IM in anterolateral thigh',
          ],
          correctOrder: [
            'Stop IV Ceftriaxone infusion immediately',
            'Inject Epinephrine 0.5 mg IM in anterolateral thigh',
            'Give isotonic IV fluids + Glucagon for beta-blockade',
            'Administer H1/H2 blockers + steroids; observe 4–6 hours',
          ],
        },
        hints: [
          'First stop the trigger, then give IM Epinephrine, then treat refractory shock, then adjuncts & observation.',
          'Order: Stop Ceftriaxone -> Epinephrine 0.5 mg IM -> Fluids + Glucagon -> Adjuncts & 4–6h observation.',
        ],
        vitalsAfterUnlock: {
          hr: 82,
          bp: '116/74',
          spo2: 99,
          rr: 16,
          temp: '37.6 °C',
          rhythmLabel: 'Normal Sinus Rhythm',
          ecgPattern: 'normal_sinus',
          qrsMs: 80,
          statusLabel: 'STABILIZED',
        },
        clinicalPearl:
          'Every anaphylaxis patient leaving the hospital needs two Epinephrine auto-injectors, an action plan, and allergy referral.',
      },
    ],
  },
];
