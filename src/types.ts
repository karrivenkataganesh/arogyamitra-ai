/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SupportedLanguage {
  code: string; // e.g., 'en', 'hi', 'bn'
  name: string; // English name
  nativeName: string; // Native script name
  flag: string; // Emoji flag or code
  speechLangCode: string; // Web Speech API BCP 47 tag e.g. 'hi-IN'
}

export type TriageUrgencyLevel = 'RED' | 'YELLOW' | 'GREEN';

export interface TriagePatientContext {
  patientName?: string;
  patientAge?: string;
  gender?: 'Male' | 'Female' | 'Other' | 'Not Specified';
  isPregnantOrLactating?: boolean;
  knownConditions?: string;
  vitals?: {
    temp?: string; // e.g., 102°F
    bp?: string; // e.g., 130/80
    pr?: string; // e.g., 110 bpm
    spO2?: string; // e.g., 95%
  };
}

export interface TriageResult {
  id: string;
  timestamp: string;
  urgency_level: TriageUrgencyLevel;
  urgency_title: string;
  summary_local_language: string;
  summary_english: string;
  key_red_flags: string[];
  first_aid_and_comfort: {
    title: string;
    steps: string[];
    donts: string[];
  };
  doctor_handover_note: {
    sbar_situation: string;
    sbar_background: string;
    sbar_assessment: string;
    sbar_recommendation: string;
  };
  suggested_vital_checks: string[];
  safety_disclaimer: string;
  language_code: string;
}

export interface PrescriptionMedicine {
  id: string;
  name: string;
  original_instruction: string;
  decoded_abbreviation: string;
  regional_language_instruction: string;
  purpose_simple: string;
  duration: string;
  timing_chart: {
    morning: boolean;
    afternoon: boolean;
    evening: boolean;
    night: boolean;
    with_food: 'After food' | 'Before food' | 'With food' | 'Anytime';
  };
  special_notes?: string;
}

export interface PrescriptionResult {
  id: string;
  timestamp: string;
  is_readable: boolean;
  unreadable_reason?: string;
  doctor_notes_extracted: string;
  patient_info_extracted?: {
    name?: string;
    age?: string;
    date?: string;
    doctor_name?: string;
  };
  medicines: PrescriptionMedicine[];
  dosage_timing_table_summary: string;
  vital_safety_warnings: string[];
  diet_and_lifestyle_advice?: string[];
  safety_disclaimer: string;
  language_code: string;
}

export interface SamplePrescription {
  id: string;
  title: string;
  description: string;
  category: 'fever_infection' | 'chronic_diabetes_bp' | 'pediatric_cough' | 'ambiguous_unreadable';
  doctorHandwritingSampleText: string;
  imageDataUrl?: string;
}

export interface AbbreviationEntry {
  code: string;
  fullForm: string;
  meaningEnglish: string;
  example: string;
  category: 'dosage_frequency' | 'timing_food' | 'route_form' | 'urgency';
}
