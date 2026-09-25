/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  FileText,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sun,
  Moon,
  Coffee,
  Utensils,
  ShieldAlert,
  Copy,
  Printer,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Camera,
  Pill
} from 'lucide-react';
import { PrescriptionResult } from '../types.js';
import { SUPPORTED_LANGUAGES } from '../data.js';

interface PrescriptionResultCardProps {
  result: PrescriptionResult;
  onRetryClearPhoto?: () => void;
  onSaveToHistory?: (result: PrescriptionResult) => void;
  isSaved?: boolean;
}

export const PrescriptionResultCard: React.FC<PrescriptionResultCardProps> = ({
  result,
  onRetryClearPhoto,
  onSaveToHistory,
  isSaved = false
}) => {
  const [showRawNotes, setShowRawNotes] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [savedStatus, setSavedStatus] = useState(isSaved);

  const activeLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === result.language_code) || SUPPORTED_LANGUAGES[0];

  const handleCopySummary = () => {
    let text = `--- AROGYAMITRA AI PRESCRIPTION SUMMARY (${activeLang.name}) ---\n`;
    text += `Schedule: ${result.dosage_timing_table_summary}\n\n`;
    result.medicines.forEach((med, idx) => {
      text += `${idx + 1}. ${med.name}\n`;
      text += `   Notation: ${med.original_instruction} (${med.decoded_abbreviation})\n`;
      text += `   Instruction (${activeLang.name}): ${med.regional_language_instruction}\n`;
      text += `   Purpose: ${med.purpose_simple}\n\n`;
    });
    text += `Safety Warnings:\n`;
    result.vital_safety_warnings.forEach((w) => {
      text += `- ${w}\n`;
    });
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSave = () => {
    if (onSaveToHistory) {
      onSaveToHistory(result);
      setSavedStatus(true);
    }
  };

  // ---------------------------------------------------------------------------
  // CRITICAL SAFETY GUARDRAIL: UNREADABLE PRESCRIPTION ALERT
  // ---------------------------------------------------------------------------
  if (!result.is_readable) {
    return (
      <div className="bg-rose-950/80 border-2 border-rose-500 rounded-2xl p-5 sm:p-7 text-rose-100 shadow-2xl">
        <div className="flex items-start space-x-3">
          <div className="p-3 rounded-xl bg-rose-900/60 border border-rose-500/40 text-rose-300 shrink-0">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-600 text-white">
                SAFETY GUARDRAIL ALERT
              </span>
              <span className="text-xs text-rose-300 font-mono">is_readable: false</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white mt-1">
              Unreadable or Ambiguous Prescription Handwriting
            </h3>
            <p className="text-sm sm:text-base text-rose-200 mt-2 leading-relaxed">
              {result.unreadable_reason ||
                'The doctor’s handwriting or prescription photo is too blurred, smudged, or unclear to interpret safely.'}
            </p>
          </div>
        </div>

        {/* Why guessing is dangerous */}
        <div className="mt-5 bg-black/40 rounded-xl p-4 border border-rose-500/40">
          <h4 className="font-bold text-rose-300 text-sm flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Why ArogyaMitra AI Refuses to Guess:</span>
          </h4>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
            In rural Primary Healthcare Centers (PHCs), guessing ambiguous dosage abbreviations (such as confusing <strong className="text-white">OD</strong> once-daily with <strong className="text-white">QID</strong> four-times-daily, or smudged drug strengths like <strong className="text-white">5mg vs 50mg</strong>) can result in severe patient toxicity or treatment failure.
          </p>
        </div>

        {/* Extracted snippet if any */}
        {result.doctor_notes_extracted && (
          <div className="mt-4 bg-slate-900/80 rounded-xl p-4 border border-slate-700/80">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block mb-1">
              Raw Extracted Snippet (Unclear):
            </span>
            <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap">
              {result.doctor_notes_extracted}
            </pre>
          </div>
        )}

        {/* Tips for clearer photo */}
        <div className="mt-5 bg-slate-900/90 rounded-xl p-4 border border-slate-700">
          <h4 className="font-bold text-emerald-400 text-sm flex items-center space-x-2 mb-2">
            <Camera className="w-4 h-4" />
            <span>How to Capture a Clear Prescription Photo:</span>
          </h4>
          <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-200">
            <li>Hold your phone steady directly above the prescription paper (avoid tilting).</li>
            <li>Ensure bright natural lighting or turn on the camera flash without reflection glare.</li>
            <li>Make sure the doctor’s stamp, medicine name, and dosage numbers are in focus.</li>
            <li>If the handwriting remains illegible, consult the prescribing PHC medical officer or pharmacist directly.</li>
          </ul>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {onRetryClearPhoto && (
            <button
              onClick={onRetryClearPhoto}
              className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold shadow-lg shadow-emerald-500/20 transition-all"
            >
              <Camera className="w-5 h-5" />
              <span>Take a Clearer Photo</span>
            </button>
          )}

          <div className="text-xs text-rose-300/80 flex items-center space-x-1 ml-auto">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>ArogyaMitra AI Patient Safety Protocol</span>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // READABLE PRESCRIPTION RESULTS
  // ---------------------------------------------------------------------------
  return (
    <div
      id="prescription-result-card"
      className="glass-panel border border-cyan-500/30 rounded-2xl p-4 sm:p-6 shadow-2xl text-white shadow-cyan-950/20 backdrop-blur-xl relative overflow-hidden"
    >
      {/* Top ambient glow accent */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 shadow-md shadow-cyan-500/20">
            <Pill className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 shadow-md shadow-cyan-500/30 font-mono">
                PRESCRIPTION EXPLAINER & TIMING
              </span>
              <span className="text-xs text-slate-400 font-mono">
                ID: {result.id.slice(-6)}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white mt-1">
              Simplified Dosage Timing & Regional Language Guide
            </h3>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center space-x-2 self-start sm:self-center">
          <button
            onClick={handleCopySummary}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700/80 hover:border-cyan-500/40 hover:-translate-y-0.5 transition-all shadow-sm"
          >
            <Copy className="w-3.5 h-3.5 text-cyan-400" />
            <span>{copiedText ? 'Copied!' : 'Copy Summary'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700/80 hover:border-cyan-500/40 hover:-translate-y-0.5 transition-all shadow-sm"
          >
            <Printer className="w-3.5 h-3.5 text-cyan-400" />
            <span>Print Chart</span>
          </button>

          {onSaveToHistory && (
            <button
              onClick={handleSave}
              disabled={savedStatus}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                savedStatus
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50 shadow-sm shadow-emerald-500/20 cursor-default'
                  : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border-slate-700/80 hover:border-emerald-500/40 hover:-translate-y-0.5'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>{savedStatus ? 'Saved' : 'Save to Log'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Simplified Dosage Timing Chart (Morning / Afternoon / Evening / Night) */}
      <div className="mt-5 bg-slate-950/70 rounded-2xl border border-cyan-500/30 p-4 sm:p-5 shadow-lg relative z-10">
        <div className="flex items-center justify-between mb-3 border-b border-slate-800/80 pb-2">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-cyan-400 shrink-0" />
            <h4 className="font-bold text-white text-sm sm:text-base">
              Daily Medication Timing Chart ({activeLang.name})
            </h4>
          </div>
          <span className="text-xs bg-cyan-950/60 text-cyan-300 px-2.5 py-0.5 rounded-full border border-cyan-700/60 font-mono font-medium">
            Visual Matrix
          </span>
        </div>

        {/* Simple overall summary */}
        <p className="text-xs sm:text-sm text-slate-300 mb-4 bg-slate-900/90 p-3.5 rounded-xl border border-slate-800">
          <strong className="text-cyan-300 font-semibold">Overall Schedule: </strong>
          {result.dosage_timing_table_summary}
        </p>

        {/* Interactive 4-Column Table / Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[580px]">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-2.5 px-3">Medicine Name</th>
                <th className="py-2.5 px-2 text-center">
                  <div className="flex items-center justify-center space-x-1 text-amber-300">
                    <Sun className="w-4 h-4" />
                    <span>Morning</span>
                  </div>
                </th>
                <th className="py-2.5 px-2 text-center">
                  <div className="flex items-center justify-center space-x-1 text-amber-400">
                    <Sun className="w-4 h-4" />
                    <span>Afternoon</span>
                  </div>
                </th>
                <th className="py-2.5 px-2 text-center">
                  <div className="flex items-center justify-center space-x-1 text-cyan-300">
                    <Moon className="w-4 h-4" />
                    <span>Evening</span>
                  </div>
                </th>
                <th className="py-2.5 px-2 text-center">
                  <div className="flex items-center justify-center space-x-1 text-indigo-300">
                    <Moon className="w-4 h-4" />
                    <span>Night</span>
                  </div>
                </th>
                <th className="py-2.5 px-3">Food Timing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-xs sm:text-sm">
              {result.medicines.map((med) => (
                <tr key={med.id} className="hover:bg-slate-900/50 transition-colors">
                  <td className="py-3 px-3 font-semibold text-white">
                    <div className="font-semibold text-slate-100">{med.name}</div>
                    <div className="text-[11px] text-cyan-400 font-mono">
                      {med.original_instruction}
                    </div>
                  </td>

                  {/* Morning */}
                  <td className="py-3 px-2 text-center">
                    {med.timing_chart.morning ? (
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40 shadow-sm shadow-amber-500/20">
                        1
                      </span>
                    ) : (
                      <span className="text-slate-600 font-mono">-</span>
                    )}
                  </td>

                  {/* Afternoon */}
                  <td className="py-3 px-2 text-center">
                    {med.timing_chart.afternoon ? (
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40 shadow-sm shadow-amber-500/20">
                        1
                      </span>
                    ) : (
                      <span className="text-slate-600 font-mono">-</span>
                    )}
                  </td>

                  {/* Evening */}
                  <td className="py-3 px-2 text-center">
                    {med.timing_chart.evening ? (
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40 shadow-sm shadow-cyan-500/20">
                        1
                      </span>
                    ) : (
                      <span className="text-slate-600 font-mono">-</span>
                    )}
                  </td>

                  {/* Night */}
                  <td className="py-3 px-2 text-center">
                    {med.timing_chart.night ? (
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/40 shadow-sm shadow-indigo-500/20">
                        1
                      </span>
                    ) : (
                      <span className="text-slate-600 font-mono">-</span>
                    )}
                  </td>

                  {/* Food instruction */}
                  <td className="py-3 px-3 font-medium">
                    <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-900 text-slate-300 border border-slate-700/80 text-xs">
                      <Utensils className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{med.timing_chart.with_food}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Individual Medicine Cards with Regional Language Instructions */}
      <div className="mt-6 space-y-3 relative z-10">
        <h4 className="font-bold text-white text-sm sm:text-base flex items-center space-x-2">
          <Pill className="w-4 h-4 text-cyan-400" />
          <span>
            Detailed Medicine Instructions ({activeLang.flag} {activeLang.nativeName})
          </span>
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {result.medicines.map((med, idx) => (
            <div
              key={med.id || idx}
              className="glass-panel-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider block">
                      Medication #{idx + 1}
                    </span>
                    <h5 className="font-bold text-white text-base sm:text-lg mt-0.5">{med.name}</h5>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-cyan-950/70 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold shrink-0">
                    {med.original_instruction}
                  </span>
                </div>

                {/* Abbreviation Decoded */}
                <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 mb-3 text-xs text-slate-300">
                  <span className="text-cyan-400 font-semibold">Notation Decoded: </span>
                  {med.decoded_abbreviation}
                </div>

                {/* Regional language instruction */}
                <div className="bg-cyan-950/30 p-3.5 rounded-xl border border-cyan-500/30 mb-2 shadow-inner">
                  <span className="text-[10px] font-mono font-bold text-cyan-300 uppercase tracking-widest block mb-1">
                    {activeLang.flag} Patient Explanation ({activeLang.nativeName})
                  </span>
                  <p className="text-sm sm:text-base font-semibold text-cyan-100 leading-relaxed">
                    {med.regional_language_instruction}
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>
                  <strong className="text-slate-300">Purpose:</strong> {med.purpose_simple}
                </span>
                {med.duration && (
                  <span className="bg-slate-800/80 px-2 py-0.5 rounded text-slate-300 font-mono">
                    {med.duration}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Vital Safety Warnings */}
      {result.vital_safety_warnings && result.vital_safety_warnings.length > 0 && (
        <div className="mt-5 bg-amber-950/40 rounded-xl border border-amber-500/40 p-4 sm:p-5">
          <div className="flex items-center space-x-2 font-bold text-amber-300 text-sm sm:text-base mb-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            <span>Vital Prescription Safety Warnings (PHC Guardrail):</span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-amber-100">
            {result.vital_safety_warnings.map((warn, idx) => (
              <li key={idx} className="flex items-start space-x-2 bg-amber-900/30 p-2.5 rounded-lg border border-amber-700/30">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{warn}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Raw Extracted Doctor Notes Toggle */}
      <div className="mt-4">
        <button
          onClick={() => setShowRawNotes(!showRawNotes)}
          className="flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <span>
            {showRawNotes ? 'Hide' : 'Show'} Raw Extracted Prescription Notes (OCR Transcription)
          </span>
          {showRawNotes ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showRawNotes && (
          <div className="mt-2 bg-black/60 rounded-xl p-4 border border-slate-800 text-xs font-mono text-slate-300 whitespace-pre-wrap">
            {result.doctor_notes_extracted}
          </div>
        )}
      </div>

      {/* Footer Safety Disclaimer */}
      <div className="mt-5 flex items-center space-x-2 text-xs text-slate-400 bg-black/30 p-3 rounded-lg border border-white/5">
        <ShieldAlert className="w-4 h-4 text-teal-400 shrink-0" />
        <p>{result.safety_disclaimer}</p>
      </div>
    </div>
  );
};
