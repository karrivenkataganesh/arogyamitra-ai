/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SupportedLanguage, AbbreviationEntry, SamplePrescription } from './types.js';

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧', speechLangCode: 'en-IN' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', speechLangCode: 'hi-IN' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🇮🇳', speechLangCode: 'bn-IN' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳', speechLangCode: 'ta-IN' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳', speechLangCode: 'te-IN' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', flag: '🇮🇳', speechLangCode: 'mr-IN' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', flag: '🇮🇳', speechLangCode: 'kn-IN' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', flag: '🇮🇳', speechLangCode: 'ml-IN' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', flag: '🇵🇰', speechLangCode: 'ur-PK' },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', flag: '🇳🇵', speechLangCode: 'ne-NP' },
  { code: 'si', name: 'Sinhala', nativeName: 'සිංහල', flag: '🇱🇰', speechLangCode: 'si-LK' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩', speechLangCode: 'id-ID' },
  { code: 'tl', name: 'Filipino (Tagalog)', nativeName: 'Filipino', flag: '🇵🇭', speechLangCode: 'tl-PH' },
];

export interface QuickSymptomChip {
  id: string;
  label: string;
  category: 'fever' | 'respiratory' | 'cardiac_emergency' | 'gastro' | 'trauma_bite' | 'maternal_child';
  urgencyHint: 'RED' | 'YELLOW' | 'GREEN';
  symptomText: string;
}

export const COMMON_TRIAGE_SYMPTOMS: QuickSymptomChip[] = [
  {
    id: 'chest-pain-sweating',
    label: 'Chest pain & heavy sweating',
    category: 'cardiac_emergency',
    urgencyHint: 'RED',
    symptomText: 'Severe crushing chest pain radiating to left arm with heavy sweating and shortness of breath for the last 30 minutes.'
  },
  {
    id: 'child-dehydration',
    label: 'Child vomiting & lethargy',
    category: 'maternal_child',
    urgencyHint: 'RED',
    symptomText: '2-year-old child with persistent vomiting and watery diarrhea for 12 hours, sunken eyes, lethargic, not passing urine for 8 hours.'
  },
  {
    id: 'snakebite-sting',
    label: 'Snakebite / Insect bite with swelling',
    category: 'trauma_bite',
    urgencyHint: 'RED',
    symptomText: 'Patient bitten by unidentified snake on lower leg 40 minutes ago. Progressive swelling, pain, and mild dizziness.'
  },
  {
    id: 'high-fever-chills',
    label: 'High fever with chills (3 days)',
    category: 'fever',
    urgencyHint: 'YELLOW',
    symptomText: 'High grade fever (103°F) with shivering chills, severe body ache, and frontal headache for 3 days. No bleeding spots.'
  },
  {
    id: 'pregnancy-headache-blur',
    label: 'Pregnant: Severe headache & blur',
    category: 'maternal_child',
    urgencyHint: 'RED',
    symptomText: '32 weeks pregnant woman complaining of sudden severe headache, blurred vision, and swollen ankles/face. Blood pressure 160/100.'
  },
  {
    id: 'severe-abdominal-pain',
    label: 'Severe lower abdominal pain',
    category: 'gastro',
    urgencyHint: 'YELLOW',
    symptomText: 'Acute lower right abdominal pain started 6 hours ago, nausea, mild fever of 100.4°F, tender on palpation.'
  },
  {
    id: 'moderate-cough-wheeze',
    label: 'Persistent cough & mild wheezing',
    category: 'respiratory',
    urgencyHint: 'YELLOW',
    symptomText: 'Cough with yellowish sputum for 5 days, mild nocturnal wheezing, no hemoptysis, SpO2 96% on room air.'
  },
  {
    id: 'mild-cold-sore-throat',
    label: 'Mild runny nose & sore throat',
    category: 'respiratory',
    urgencyHint: 'GREEN',
    symptomText: 'Mild watery nasal discharge, scratchy throat, slight fatigue for 2 days. No fever, eating and drinking normally.'
  },
  {
    id: 'minor-skin-rash',
    label: 'Minor localized itchy skin rash',
    category: 'fever',
    urgencyHint: 'GREEN',
    symptomText: 'Small itchy erythematous rash on forearm appeared after weeding in field yesterday. No difficulty breathing or swelling elsewhere.'
  }
];

export const COMMON_MEDICAL_ABBREVIATIONS: AbbreviationEntry[] = [
  { code: 'OD', fullForm: 'Omne Die', meaningEnglish: 'Once daily (1 time every 24 hours)', example: 'Tab Atorvastatin 20mg OD HS', category: 'dosage_frequency' },
  { code: 'BD / BID', fullForm: 'Bis In Die', meaningEnglish: 'Twice daily (Every 12 hours - Morning and Night)', example: 'Tab Metformin 500mg BD PC', category: 'dosage_frequency' },
  { code: 'TDS / TID', fullForm: 'Ter In Die', meaningEnglish: 'Three times daily (Every 8 hours - Morning, Afternoon, Night)', example: 'Tab Amoxicillin 500mg TDS', category: 'dosage_frequency' },
  { code: 'QID', fullForm: 'Quater In Die', meaningEnglish: 'Four times daily (Every 6 hours)', example: 'Syp Antacid 10ml QID', category: 'dosage_frequency' },
  { code: '1-0-1', fullForm: 'Morning - Noon - Night notation', meaningEnglish: '1 dose in Morning, 0 in Afternoon, 1 dose at Night', example: 'Tab Telmisartan 40mg 1-0-1', category: 'dosage_frequency' },
  { code: '1-1-1', fullForm: 'Morning - Noon - Night notation', meaningEnglish: '1 dose Morning, 1 dose Afternoon, 1 dose Night (3 times a day)', example: 'Tab Paracetamol 650mg 1-1-1 PC', category: 'dosage_frequency' },
  { code: '1-0-0', fullForm: 'Morning - Noon - Night notation', meaningEnglish: '1 dose Morning only (0 Afternoon, 0 Night)', example: 'Tab Thyroxine 50mcg 1-0-0 AC', category: 'dosage_frequency' },
  { code: '0-0-1', fullForm: 'Morning - Noon - Night notation', meaningEnglish: '1 dose at Night only (0 Morning, 0 Afternoon)', example: 'Tab Cetirizine 10mg 0-0-1 HS', category: 'dosage_frequency' },
  { code: 'AC', fullForm: 'Ante Cibum', meaningEnglish: 'Before meals / empty stomach (30 mins before eating)', example: 'Cap Pantoprazole 40mg OD AC', category: 'timing_food' },
  { code: 'PC', fullForm: 'Post Cibum', meaningEnglish: 'After meals (15–30 mins after eating food)', example: 'Tab Ibuprofen 400mg BD PC', category: 'timing_food' },
  { code: 'HS', fullForm: 'Hora Somni', meaningEnglish: 'At bedtime / Before sleeping at night', example: 'Tab Montelukast 10mg OD HS', category: 'timing_food' },
  { code: 'SOS / PRN', fullForm: 'Si Opus Sit / Pro Re Nata', meaningEnglish: 'As needed / When required (e.g., only if fever or pain occurs)', example: 'Tab Paracetamol 650mg SOS for fever > 100°F', category: 'urgency' },
  { code: 'STAT', fullForm: 'Statim', meaningEnglish: 'Immediately / Right now (single emergency dose)', example: 'Inj Ondansetron 4mg STAT IV', category: 'urgency' },
  { code: 'PO', fullForm: 'Per Os', meaningEnglish: 'By mouth / Orally', example: 'Tab Ciprofloxacin 500mg PO BD', category: 'route_form' },
  { code: 'IV / IM', fullForm: 'Intravenous / Intramuscular', meaningEnglish: 'Injection into vein (IV) or muscle (IM)', example: 'Inj Ceftriaxone 1g IV BD', category: 'route_form' },
  { code: 'Tab / Cap / Syp', fullForm: 'Tablet / Capsule / Syrup', meaningEnglish: 'Dosage form', example: 'Syp Paracetamol 250mg/5ml', category: 'route_form' }
];

export const SAMPLE_PRESCRIPTIONS: SamplePrescription[] = [
  {
    id: 'sample-fever-infection',
    title: 'PHC Sample 1: Acute Throat Infection & Fever',
    description: 'Typical rural PHC prescription for a 34-year-old patient with throat pain and fever. Contains standard 1-0-1 and TDS notations.',
    category: 'fever_infection',
    doctorHandwritingSampleText: `Primary Health Center - Rural Outpatient Dept
Patient: Ramesh Kumar, Age: 34M, Date: 01/08/2026
Diagnosis: Acute Pharyngitis with pyrexia

Rx:
1. Tab Amoxicillin 500mg - 1-0-1 (BD) PC x 5 days
2. Tab Paracetamol 650mg - 1-1-1 (TDS) PC x 3 days (SOS if fever > 100 F)
3. Tab Cetirizine 10mg - 0-0-1 (OD HS) x 5 days
4. Warm salt water gargle TDS
Adv: Drink plenty of boiled warm water. Return immediately if breathing difficulty occurs.`
  },
  {
    id: 'sample-chronic-bp-diabetes',
    title: 'PHC Sample 2: Hypertension & Type 2 Diabetes Monthly Rx',
    description: 'Monthly refill prescription containing pre-meal (AC) and post-meal (PC) timed doses for elderly patient.',
    category: 'chronic_diabetes_bp',
    doctorHandwritingSampleText: `Community Health Center - Chronic Disease Clinic
Patient: Smt. Lakshmi Devi, Age: 62F, Date: 01/08/2026
Diagnosis: T2DM + Essential Hypertension (BP 140/88)

Rx:
1. Tab Telmisartan 40mg - 1-0-0 (OD AC) Morning before breakfast x 30 days
2. Tab Metformin 500mg - 1-0-1 (BD PC) After breakfast and dinner x 30 days
3. Tab Atorvastatin 20mg - 0-0-1 (OD HS) Bedtime x 30 days
4. Cap Pantoprazole 40mg - 1-0-0 AC (30 min before breakfast) x 10 days

Advise: Low salt diet, 30 min evening walk. Check fasting blood sugar after 1 month.`
  },
  {
    id: 'sample-pediatric-diarrhea',
    title: 'PHC Sample 3: Pediatric Diarrhea & Fever Care',
    description: 'Child prescription with ORS solution preparation instructions and weight-based syrup dosage.',
    category: 'pediatric_cough',
    doctorHandwritingSampleText: `Sub-Center Health Clinic - Pediatric Care
Patient: Aarav, Age: 3 yrs (14 kg), Date: 01/08/2026
Diagnosis: Acute Gastroenteritis / Watery Diarrhea

Rx:
1. ORS Powder (WHO formula) - Dissolve 1 sachet in 1 Litre boiled cooled water. Give 100ml after every loose stool.
2. Tab Zinc 20mg - 1-0-0 (OD) x 14 days (Do NOT stop early!)
3. Syp Paracetamol 250mg/5ml - 3 ml TDS PC SOS for fever

Warning: If child refuses to drink, becomes lethargic, or has blood in stool - bring to PHC immediately (RED flag).`
  },
  {
    id: 'sample-unreadable-test',
    title: 'PHC Sample 4: Illegible / Smudged Prescription Test',
    description: 'Tests ArogyaMitra AI safety guardrail for blurred or ambiguous handwriting where reading is unsafe.',
    category: 'ambiguous_unreadable',
    doctorHandwritingSampleText: `[ILLEGIBLE SMUDGED PRESCRIPTION PHOTO]
Dr. [Unreadable signature]
Rx:
1. Tab [Smudged ink - looks like Am.... or At.... 50?mg] - [blurry 1-?-?]
2. Syp [Unreadable name] 5ml ?
[End of image - bottom half cut off and blurred by flash glare]`
  }
];
