/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  AlertOctagon,
  HelpCircle,
  Clock,
  Utensils,
  Syringe,
  Activity,
  HeartPulse,
  ShieldCheck
} from 'lucide-react';
import { COMMON_MEDICAL_ABBREVIATIONS } from '../data.js';

export const ReferenceGuideMode: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('all');

  const filtered = COMMON_MEDICAL_ABBREVIATIONS.filter((item) => {
    const matchesSearch =
      item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.fullForm.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.meaningEnglish.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCat = selectedCat === 'all' || item.category === selectedCat;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="glass-panel rounded-2xl p-5 sm:p-7 border border-cyan-500/30 shadow-2xl relative overflow-hidden backdrop-blur-xl">
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex items-center space-x-4 relative z-10">
          <div className="p-3.5 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 shadow-md shadow-cyan-500/20 shrink-0">
            <BookOpen className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                CHW CLINICAL REFERENCE
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-1 tracking-tight">
              Medical Abbreviations & PHC Emergency Red Flags
            </h2>
            <p className="text-sm text-slate-300 mt-0.5 max-w-3xl leading-relaxed">
              Quick lookup table for prescription notations (<span className="text-cyan-300 font-mono">OD, BD, TDS, HS, AC, PC, 1-0-1</span>) and primary healthcare clinical red flags.
            </p>
          </div>
        </div>
      </div>

      {/* Emergency Red Flags Quick Card for PHC Workers */}
      <div className="glass-panel border-2 border-rose-500/60 rounded-2xl p-5 sm:p-6 shadow-[0_0_35px_rgba(244,63,94,0.15)] text-rose-100 backdrop-blur-xl relative overflow-hidden">
        <div className="flex items-center space-x-2.5 font-bold text-rose-300 text-base sm:text-lg mb-3">
          <AlertOctagon className="w-6 h-6 text-rose-400 shrink-0 animate-pulse" />
          <h3>Primary Healthcare Center (PHC) Emergency RED-FLAG Symptoms</h3>
        </div>
        <p className="text-xs sm:text-sm text-rose-200 mb-4 leading-relaxed">
          If a patient presenting at your village clinic or PHC shows <strong className="text-white">ANY</strong> of the following signs, categorize as <strong className="text-white bg-rose-600 px-2 py-0.5 rounded-full font-bold shadow-sm shadow-rose-600/40">RED EMERGENCY</strong>, provide immediate first aid, and arrange emergency ambulance transfer to a district hospital:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs sm:text-sm">
          <div className="bg-rose-950/40 p-4 rounded-xl border border-rose-800/60 shadow-inner">
            <h4 className="font-bold text-rose-300 uppercase tracking-wider text-xs mb-2 flex items-center space-x-1.5">
              <HeartPulse className="w-4 h-4 text-rose-400" />
              <span>1. Cardiac & Respiratory</span>
            </h4>
            <ul className="list-disc list-inside space-y-1.5 text-rose-100">
              <li>Severe crushing chest pain / sweating</li>
              <li>Sudden breathlessness or SpO2 &lt; 90%</li>
              <li>Blue lips/tongue (cyanosis)</li>
            </ul>
          </div>

          <div className="bg-rose-950/40 p-4 rounded-xl border border-rose-800/60 shadow-inner">
            <h4 className="font-bold text-rose-300 uppercase tracking-wider text-xs mb-2 flex items-center space-x-1.5">
              <Activity className="w-4 h-4 text-rose-400" />
              <span>2. Maternal & Pediatric</span>
            </h4>
            <ul className="list-disc list-inside space-y-1.5 text-rose-100">
              <li>Pregnancy: Severe headache, vision blur, seizures</li>
              <li>Heavy vaginal bleeding</li>
              <li>Child: Lethargic, sunken eyes, inability to drink ORS</li>
            </ul>
          </div>

          <div className="bg-rose-950/40 p-4 rounded-xl border border-rose-800/60 shadow-inner">
            <h4 className="font-bold text-rose-300 uppercase tracking-wider text-xs mb-2 flex items-center space-x-1.5">
              <AlertOctagon className="w-4 h-4 text-rose-400" />
              <span>3. Trauma, Bites & Neuro</span>
            </h4>
            <ul className="list-disc list-inside space-y-1.5 text-rose-100">
              <li>Snakebite or scorpion sting with swelling</li>
              <li>Sudden facial droop, slurred speech, limb weakness</li>
              <li>Convulsions / Seizure lasting &gt; 5 mins</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Abbreviation Dictionary Section */}
      <div className="glass-panel rounded-2xl border border-slate-800/80 p-5 sm:p-7 shadow-xl space-y-5 backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-white tracking-tight">
            Standard South Asian Prescription Abbreviation Dictionary
          </h3>

          {/* Search Bar */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search code (e.g. BD, 1-0-1, PC)..."
              className="w-full bg-slate-950/90 text-slate-100 placeholder-slate-500 rounded-xl border border-slate-700/80 pl-10 pr-3.5 py-2 text-xs focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all font-mono"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'All Abbreviations' },
            { id: 'dosage_frequency', label: '⏰ Dosage Frequency (OD, BD, TDS, 1-0-1)' },
            { id: 'timing_food', label: '🍽️ Food Timing (AC, PC, HS)' },
            { id: 'route_form', label: '💊 Route & Form (PO, IV, Tab)' },
            { id: 'urgency', label: '🚨 Urgency (SOS, STAT)' }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCat(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCat === cat.id
                  ? 'bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                  : 'bg-slate-900/90 text-slate-300 hover:text-white border border-slate-700/80 hover:border-slate-600'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Glossary Table */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((item) => (
            <div
              key={item.code}
              className="glass-panel-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-lg font-extrabold text-cyan-300 bg-cyan-950/80 px-2.5 py-0.5 rounded-lg border border-cyan-500/40 shadow-inner">
                    {item.code}
                  </span>
                  <span className="text-[11px] text-slate-400 uppercase tracking-wider font-mono font-medium">
                    {item.fullForm}
                  </span>
                </div>
                <h4 className="font-bold text-white text-sm sm:text-base mt-2">
                  {item.meaningEnglish}
                </h4>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-xs text-slate-400 flex items-center justify-between">
                <span>
                  <strong className="text-slate-300">Clinical Usage:</strong> {item.example}
                </span>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-10 text-slate-400">
            No abbreviations found matching "{searchTerm}".
          </div>
        )}
      </div>
    </div>
  );
};
