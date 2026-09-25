/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Info,
  X
} from 'lucide-react';

interface SafetyBannerProps {
  mode: 'triage' | 'prescription' | 'reference' | 'history';
}

export const SafetyBanner: React.FC<SafetyBannerProps> = ({ mode }) => {
  const [isDismissed, setIsDismissed] = useState<boolean>(false);

  if (isDismissed) {
    return (
      <div id="safety-guardrail-banner" className="bg-slate-950/70 border-b border-amber-500/20 py-1 px-3 sm:px-6 lg:px-8 text-right">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center space-x-1.5 font-mono text-[10px] text-amber-400">
            <ShieldAlert className="w-3 h-3" />
            <span>CLINICAL GUARDRAIL ENFORCED</span>
          </div>
          <button
            type="button"
            id="reopen-safety-banner-btn"
            onClick={() => setIsDismissed(false)}
            className="text-[10px] text-cyan-400 hover:text-cyan-300 font-mono hover:underline flex items-center space-x-1"
          >
            <span>Show PHC Safety Notice</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  // Context-aware guidance based on current active mode
  const getContextualText = () => {
    switch (mode) {
      case 'triage':
        return (
          <>
            Non-diagnostic clinical decision aid for Primary Healthcare Centers. Classifies symptoms into standardized urgency levels (<strong className="text-rose-400 font-bold">Red Emergency</strong>, <strong className="text-amber-400 font-bold">Yellow Priority</strong>, <strong className="text-emerald-400 font-bold">Green Standard</strong>). Always dispatch an emergency ambulance (108 / 112) immediately for red-flag cases.
          </>
        );
      case 'prescription':
        return (
          <>
            Prescription OCR & Abbreviation Decoder (<strong className="text-cyan-300 font-mono">OD, BD, TDS, HS, 1-0-1, PC</strong>). Transcribed dosages and timings must be verified against original handwritten notes before dispensing. Blurred or ambiguous scripts are safety-flagged.
          </>
        );
      case 'reference':
        return (
          <>
            Standard clinical abbreviations & PHC emergency red-flag matrix. Refer to national rural health mission (NRHM / NHM) standing medical protocols.
          </>
        );
      case 'history':
        return (
          <>
            Active shift patient log stored in sandboxed local browser storage. No protected health information (PHI) or personal identifiers are uploaded to third-party ad networks.
          </>
        );
      default:
        return (
          <>
            ArogyaMitra AI provides clinical triage organization and prescription transcription for PHCs. It does <strong className="text-amber-300 font-semibold underline decoration-amber-400/60 underline-offset-2">NOT</strong> provide a definitive diagnosis or replace a licensed medical officer.
          </>
        );
    }
  };

  return (
    <div
      id="safety-guardrail-banner"
      className="bg-slate-950/75 backdrop-blur-xl border-b border-amber-500/30 text-amber-200/90 py-2 px-3 sm:px-6 lg:px-8 shadow-sm transition-all duration-300 relative z-30"
    >
      <div id="safety-guardrail-container" className="max-w-7xl mx-auto flex items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start sm:items-center space-x-2.5 min-w-0">
          <div className="p-1 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-400 shrink-0 mt-0.5 sm:mt-0 shadow-sm shadow-amber-500/20">
            <ShieldAlert className="w-3.5 h-3.5 animate-pulse" />
          </div>
          <div className="text-[11px] sm:text-xs leading-relaxed text-slate-300">
            <span className="font-mono font-bold text-amber-400 uppercase tracking-wider mr-1.5 inline-block">
              CLINICAL GUARDRAIL:
            </span>
            <span>{getContextualText()}</span>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <div
            id="safety-badge-verified"
            className="hidden sm:flex items-center space-x-1.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-950/60 text-amber-300 px-2.5 py-1 rounded-lg border border-amber-500/40 shadow-sm shadow-amber-500/10"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
            <span>PHC Protocol Verified</span>
          </div>

          <button
            type="button"
            id="dismiss-safety-banner-btn"
            onClick={() => setIsDismissed(true)}
            className="p-1 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-slate-900/80 transition-colors"
            title="Minimize Banner"
            aria-label="Minimize Safety Banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
