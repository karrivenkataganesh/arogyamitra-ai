/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle,
  Volume2,
  VolumeX,
  Copy,
  Printer,
  ShieldCheck,
  Stethoscope,
  HeartPulse,
  Ban,
  FileSpreadsheet,
  Check,
  ArrowRight
} from 'lucide-react';
import { TriageResult } from '../types.js';
import { SUPPORTED_LANGUAGES } from '../data.js';

interface TriageResultCardProps {
  result: TriageResult;
  onSaveToHistory?: (result: TriageResult) => void;
  isSaved?: boolean;
}

export const TriageResultCard: React.FC<TriageResultCardProps> = ({
  result,
  onSaveToHistory,
  isSaved = false
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copiedHandover, setCopiedHandover] = useState(false);
  const [savedStatus, setSavedStatus] = useState(isSaved);

  const activeLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === result.language_code) || SUPPORTED_LANGUAGES[0];

  // Colors based on urgency_level (Futuristic Dark Healthcare Glassmorphism)
  const urgencyStyle =
    result.urgency_level === 'RED'
      ? {
          bg: 'bg-rose-950/40 border-rose-500/70 shadow-[0_0_30px_rgba(244,63,94,0.18)] backdrop-blur-xl',
          text: 'text-rose-100',
          title: 'text-rose-400 font-bold',
          badgeBg: 'bg-rose-600 text-white shadow-lg shadow-rose-600/40 animate-pulse',
          icon: <AlertOctagon className="w-6 h-6 text-rose-400" />
        }
      : result.urgency_level === 'YELLOW'
      ? {
          bg: 'bg-amber-950/40 border-amber-500/70 shadow-[0_0_30px_rgba(245,158,11,0.18)] backdrop-blur-xl',
          text: 'text-amber-100',
          title: 'text-amber-400 font-bold',
          badgeBg: 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/30',
          icon: <AlertTriangle className="w-6 h-6 text-amber-400" />
        }
      : {
          bg: 'bg-emerald-950/40 border-emerald-500/70 shadow-[0_0_30px_rgba(16,185,129,0.18)] backdrop-blur-xl',
          text: 'text-emerald-100',
          title: 'text-emerald-400 font-bold',
          badgeBg: 'bg-emerald-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/30',
          icon: <CheckCircle className="w-6 h-6 text-emerald-400" />
        };

  // Text-to-speech read aloud
  const toggleSpeak = () => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in this browser.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    // Try reading the local language summary first
    const textToSpeak = `${result.urgency_title}. ${result.summary_local_language}`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = activeLang.speechLangCode || 'en-IN';
    utterance.rate = 0.95;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  // Copy clinical SBAR handover note
  const copyHandover = () => {
    const text = `--- PHC DOCTOR HANDOVER NOTE (SBAR) ---
Urgency: ${result.urgency_level}
Situation: ${result.doctor_handover_note.sbar_situation}
Background: ${result.doctor_handover_note.sbar_background}
Assessment: ${result.doctor_handover_note.sbar_assessment}
Recommendation: ${result.doctor_handover_note.sbar_recommendation}
Suggested Vitals: ${result.suggested_vital_checks.join(', ')}
--------------------------------------
ArogyaMitra AI Triage ID: ${result.id}`;

    navigator.clipboard.writeText(text);
    setCopiedHandover(true);
    setTimeout(() => setCopiedHandover(false), 2500);
  };

  // Print Patient Handover Slip
  const printTriageSlip = () => {
    window.print();
  };

  const handleSave = () => {
    if (onSaveToHistory) {
      onSaveToHistory(result);
      setSavedStatus(true);
    }
  };

  return (
    <div
      id="triage-result-card"
      className={`border-2 rounded-2xl p-4 sm:p-6 shadow-xl transition-all ${urgencyStyle.bg}`}
    >
      {/* Top Bar: Urgency Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-black/40 border border-white/10">
            {urgencyStyle.icon}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span
                className={`px-3 py-1 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider ${urgencyStyle.badgeBg}`}
              >
                TRIAGE: {result.urgency_level}
              </span>
              <span className="text-xs text-slate-300 font-mono">ID: {result.id.slice(-6)}</span>
            </div>
            <h3 className={`text-base sm:text-lg mt-1 ${urgencyStyle.title}`}>
              {result.urgency_title}
            </h3>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2 self-start sm:self-center">
          <button
            onClick={toggleSpeak}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-600 transition-colors"
            title="Read aloud triage advice in regional language"
          >
            {isSpeaking ? (
              <>
                <VolumeX className="w-4 h-4 text-amber-400 animate-pulse" />
                <span>Stop Voice</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-emerald-400" />
                <span>Listen ({activeLang.name})</span>
              </>
            )}
          </button>

          <button
            onClick={printTriageSlip}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-600 transition-colors"
            title="Print Triage Handover Slip"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Print</span>
          </button>

          {onSaveToHistory && (
            <button
              onClick={handleSave}
              disabled={savedStatus}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                savedStatus
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-700/50 cursor-default'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
              }`}
            >
              {savedStatus ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Saved</span>
                </>
              ) : (
                <span>Save to Log</span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Regional Language Summary & English Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {/* Regional Language Summary */}
        <div className="bg-black/30 rounded-xl p-4 border border-white/10">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">
              {activeLang.flag} Patient Summary ({activeLang.nativeName})
            </span>
            <span className="text-[11px] text-slate-400">Regional Language</span>
          </div>
          <p className="text-sm sm:text-base text-slate-100 font-medium leading-relaxed">
            {result.summary_local_language}
          </p>
        </div>

        {/* English Handover Summary */}
        <div className="bg-black/30 rounded-xl p-4 border border-white/10">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wide">
              🇬🇧 English Summary (For Doctor Handover)
            </span>
            <span className="text-[11px] text-slate-400">Clinical English</span>
          </div>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {result.summary_english}
          </p>
        </div>
      </div>

      {/* RED FLAGS ALERT (If any) */}
      {result.key_red_flags && result.key_red_flags.length > 0 && (
        <div className="mt-4 bg-rose-950/90 border-2 border-rose-500 rounded-xl p-4 text-rose-100 shadow-lg">
          <div className="flex items-center space-x-2 font-bold text-rose-300 mb-2">
            <AlertOctagon className="w-5 h-5 text-rose-400 shrink-0" />
            <span>CRITICAL RED-FLAG DANGER SIGNS DETECTED:</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-sm text-rose-200 ml-1">
            {result.key_red_flags.map((flag, idx) => (
              <li key={idx} className="font-semibold">
                {flag}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* First-Aid & Comfort Measures (While waiting for doctor) */}
      <div className="mt-5 bg-slate-900/80 rounded-xl border border-slate-700 p-4 sm:p-5">
        <div className="flex items-center space-x-2 mb-3 border-b border-slate-700/80 pb-2">
          <HeartPulse className="w-5 h-5 text-emerald-400 shrink-0" />
          <h4 className="font-bold text-white text-sm sm:text-base">
            {result.first_aid_and_comfort.title || 'Immediate First-Aid & Comfort Guidance (While Waiting)'}
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Steps / What to do */}
          <div className="space-y-2">
            <h5 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-1">
              <CheckCircle className="w-3.5 h-3.5 mr-1" />
              <span>Recommended First-Aid Actions</span>
            </h5>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
              {result.first_aid_and_comfort.steps.map((step, idx) => (
                <li key={idx} className="flex items-start space-x-2 bg-slate-800/60 p-2 rounded-lg border border-slate-700/60">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* DONTs / What NOT to do */}
          <div className="space-y-2">
            <h5 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center space-x-1">
              <Ban className="w-3.5 h-3.5 mr-1" />
              <span>What NOT To Do (Safety Warnings)</span>
            </h5>
            <ul className="space-y-2 text-xs sm:text-sm text-rose-200">
              {result.first_aid_and_comfort.donts.map((dont, idx) => (
                <li key={idx} className="flex items-start space-x-2 bg-rose-950/40 p-2 rounded-lg border border-rose-800/40">
                  <Ban className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{dont}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* SBAR Doctor Handover Note */}
      <div className="mt-5 bg-slate-950/90 rounded-xl border border-slate-700 p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <Stethoscope className="w-5 h-5 text-cyan-400 shrink-0" />
            <div>
              <h4 className="font-bold text-white text-sm sm:text-base">
                Doctor Handover Note (SBAR Format)
              </h4>
              <p className="text-xs text-slate-400">
                Standardized clinical handover summary for the PHC Medical Officer
              </p>
            </div>
          </div>

          <button
            onClick={copyHandover}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-xs font-medium border border-cyan-500/40 transition-colors self-start sm:self-center"
          >
            {copiedHandover ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Copied Handover!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Handover Note</span>
              </>
            )}
          </button>
        </div>

        {/* SBAR 4-Block Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
          <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
            <span className="font-bold text-cyan-400 text-xs uppercase tracking-wider block mb-1">
              [S] - Situation
            </span>
            <p className="text-slate-200">{result.doctor_handover_note.sbar_situation}</p>
          </div>

          <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
            <span className="font-bold text-cyan-400 text-xs uppercase tracking-wider block mb-1">
              [B] - Background
            </span>
            <p className="text-slate-200">{result.doctor_handover_note.sbar_background}</p>
          </div>

          <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
            <span className="font-bold text-cyan-400 text-xs uppercase tracking-wider block mb-1">
              [A] - Assessment
            </span>
            <p className="text-slate-200">{result.doctor_handover_note.sbar_assessment}</p>
          </div>

          <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
            <span className="font-bold text-cyan-400 text-xs uppercase tracking-wider block mb-1">
              [R] - Recommendation
            </span>
            <p className="text-slate-200">{result.doctor_handover_note.sbar_recommendation}</p>
          </div>
        </div>

        {/* Suggested Vital Checks */}
        {result.suggested_vital_checks && result.suggested_vital_checks.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 pt-3 border-t border-slate-800">
            <span className="text-xs font-semibold text-slate-400">
              Suggested Vitals to Measure:
            </span>
            {result.suggested_vital_checks.map((vital, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 text-xs font-medium border border-slate-700"
              >
                {vital}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Safety Disclaimer */}
      <div className="mt-4 flex items-center space-x-2 text-xs text-slate-400 bg-black/20 p-3 rounded-lg border border-white/5">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
        <p>{result.safety_disclaimer}</p>
      </div>
    </div>
  );
};
