/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  History,
  Trash2,
  Activity,
  FileText,
  AlertOctagon,
  AlertTriangle,
  CheckCircle,
  Pill,
  Printer,
  Copy,
  Check,
  ShieldAlert
} from 'lucide-react';
import { TriageResult, PrescriptionResult } from '../types.js';
import { SUPPORTED_LANGUAGES } from '../data.js';
import { TriageResultCard } from './TriageResultCard.js';
import { PrescriptionResultCard } from './PrescriptionResultCard.js';

interface HistoryModeProps {
  triageHistory: TriageResult[];
  prescriptionHistory: PrescriptionResult[];
  onClearHistory: () => void;
  onRemoveTriageItem: (id: string) => void;
  onRemovePrescriptionItem: (id: string) => void;
}

export const HistoryMode: React.FC<HistoryModeProps> = ({
  triageHistory,
  prescriptionHistory,
  onClearHistory,
  onRemoveTriageItem,
  onRemovePrescriptionItem
}) => {
  const [activeTab, setActiveTab] = useState<'triage' | 'prescription'>('triage');
  const [selectedTriage, setSelectedTriage] = useState<TriageResult | null>(null);
  const [selectedRx, setSelectedRx] = useState<PrescriptionResult | null>(null);

  const isEmpty =
    activeTab === 'triage' ? triageHistory.length === 0 : prescriptionHistory.length === 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="glass-panel rounded-2xl p-5 sm:p-7 border border-cyan-500/30 shadow-2xl relative overflow-hidden backdrop-blur-xl">
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center space-x-4">
            <div className="p-3.5 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 shadow-md shadow-cyan-500/20 shrink-0">
              <History className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  LOCAL CLINICAL LOG
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-1 tracking-tight">
                Recent Triage & Prescription History
              </h2>
              <p className="text-sm text-slate-300 mt-0.5 max-w-3xl leading-relaxed">
                Locally saved assessments during your clinic shift. Review or re-print patient handover slips.
              </p>
            </div>
          </div>

          {(triageHistory.length > 0 || prescriptionHistory.length > 0) && (
            <button
              onClick={() => {
                if (window.confirm('Clear all saved triage and prescription records from local log?')) {
                  onClearHistory();
                  setSelectedTriage(null);
                  setSelectedRx(null);
                }
              }}
              className="flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 text-xs font-semibold border border-rose-700/60 hover:border-rose-500 hover:-translate-y-0.5 transition-all self-start sm:self-center shadow-sm"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Log</span>
            </button>
          )}
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
        <button
          onClick={() => {
            setActiveTab('triage');
            setSelectedRx(null);
          }}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'triage'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-md shadow-emerald-500/20'
              : 'bg-slate-900/90 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Saved Symptom Triages ({triageHistory.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('prescription');
            setSelectedTriage(null);
          }}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'prescription'
              ? 'bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-900/90 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Saved Rx Explanations ({prescriptionHistory.length})</span>
        </button>
      </div>

      {/* Selected Item Detail View (Modal or Expand) */}
      {selectedTriage && (
        <div className="glass-panel rounded-2xl border-2 border-emerald-500/70 p-4 sm:p-6 shadow-2xl relative backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
            <span className="text-xs font-mono font-bold uppercase text-emerald-400">
              Viewing Saved Triage Record — ID: {selectedTriage.id.slice(-6)}
            </span>
            <button
              onClick={() => setSelectedTriage(null)}
              className="text-xs bg-slate-900 hover:bg-slate-800 border border-slate-700 px-3 py-1 rounded-lg text-slate-200 transition-colors"
            >
              Close Preview
            </button>
          </div>
          <TriageResultCard result={selectedTriage} isSaved={true} />
        </div>
      )}

      {selectedRx && (
        <div className="glass-panel rounded-2xl border-2 border-cyan-500/70 p-4 sm:p-6 shadow-2xl relative backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
            <span className="text-xs font-mono font-bold uppercase text-cyan-400">
              Viewing Saved Prescription Record — ID: {selectedRx.id.slice(-6)}
            </span>
            <button
              onClick={() => setSelectedRx(null)}
              className="text-xs bg-slate-900 hover:bg-slate-800 border border-slate-700 px-3 py-1 rounded-lg text-slate-200 transition-colors"
            >
              Close Preview
            </button>
          </div>
          <PrescriptionResultCard result={selectedRx} isSaved={true} />
        </div>
      )}

      {/* List view of history */}
      {isEmpty ? (
        <div className="glass-panel rounded-2xl border border-slate-800/80 p-10 text-center text-slate-400 space-y-3 backdrop-blur-xl">
          <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 flex items-center justify-center mx-auto">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">No Saved Records Yet</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              {activeTab === 'triage'
                ? 'When you analyze patient symptoms in Triage Mode and click "Save to Log", they will appear here.'
                : 'When you decode doctor prescriptions in Rx Explainer Mode and click "Save to Log", they will appear here.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeTab === 'triage'
            ? triageHistory.map((item) => {
                const badgeColor =
                  item.urgency_level === 'RED'
                    ? 'bg-rose-600 text-white shadow-sm shadow-rose-600/40'
                    : item.urgency_level === 'YELLOW'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm shadow-amber-500/40'
                    : 'bg-emerald-500 text-slate-950 font-bold shadow-sm shadow-emerald-500/40';

                return (
                  <div
                    key={item.id}
                    className="glass-panel-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${badgeColor}`}>
                          {item.urgency_level}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">
                          {new Date(item.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <h4 className="font-bold text-white text-sm line-clamp-1">
                        {item.urgency_title}
                      </h4>
                      <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                        {item.summary_local_language}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-slate-800/80">
                      <button
                        onClick={() => {
                          setSelectedTriage(item);
                          setSelectedRx(null);
                        }}
                        className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 hover:underline flex items-center space-x-1"
                      >
                        <span>View Full Handover →</span>
                      </button>

                      <button
                        onClick={() => onRemoveTriageItem(item.id)}
                        className="text-xs text-slate-500 hover:text-rose-400 transition-colors p-1"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            : prescriptionHistory.map((item) => (
                <div
                  key={item.id}
                  className="glass-panel-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                          item.is_readable
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                            : 'bg-rose-600 text-white shadow-sm shadow-rose-600/40'
                        }`}
                      >
                        {item.is_readable ? 'Readable Rx' : 'Unreadable Alert'}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        {new Date(item.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <h4 className="font-bold text-white text-sm">
                      {item.is_readable
                        ? `${item.medicines.length} Medicines Decoded`
                        : 'Unreadable Prescription Alert'}
                    </h4>
                    <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                      {item.is_readable
                        ? item.dosage_timing_table_summary
                        : item.unreadable_reason}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-slate-800/80">
                    <button
                      onClick={() => {
                        setSelectedRx(item);
                        setSelectedTriage(null);
                      }}
                      className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 hover:underline flex items-center space-x-1"
                    >
                      <span>View Schedule Chart →</span>
                    </button>

                    <button
                      onClick={() => onRemovePrescriptionItem(item.id)}
                      className="text-xs text-slate-500 hover:text-rose-400 transition-colors p-1"
                      title="Delete record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
        </div>
      )}
    </div>
  );
};
