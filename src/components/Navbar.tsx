/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Sparkles,
  Activity,
  FileText,
  Mic,
  BookOpen,
  History,
  PhoneCall,
  Globe2,
  AlertTriangle,
  Sun,
  Moon,
  Heart
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../data.js';

export type AppMode = 'motion' | 'triage' | 'prescription' | 'voice' | 'reference' | 'history';

interface NavbarProps {
  currentMode: AppMode;
  onSelectMode: (mode: AppMode) => void;
  selectedLanguage: string;
  onSelectLanguage: (langCode: string) => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentMode,
  onSelectMode,
  selectedLanguage,
  onSelectLanguage,
  isDarkMode = false,
  onToggleDarkMode
}) => {
  const modes = [
    {
      id: 'motion' as AppMode,
      label: 'Dashboard',
      icon: Sparkles
    },
    {
      id: 'triage' as AppMode,
      label: 'Symptom Triage (रोगी प्राथमिकता)',
      icon: Activity
    },
    {
      id: 'prescription' as AppMode,
      label: 'Prescription Interpreter (पर्चा व्याख्या)',
      icon: FileText
    },
    {
      id: 'voice' as AppMode,
      label: 'Live Voice Assistant',
      icon: Mic
    },
    {
      id: 'reference' as AppMode,
      label: 'Medical Guide',
      icon: BookOpen
    },
    {
      id: 'history' as AppMode,
      label: 'Patient Logs',
      icon: History
    }
  ];

  return (
    <header className="w-full bg-white border-b border-slate-200/90 shadow-2xs select-none">
      {/* Top Bar matching Screenshots */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Brand Logo & Title */}
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#005f69] flex items-center justify-center text-white shadow-sm shrink-0">
            {/* Heart inside stethoscope icon matching screenshots */}
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current stroke-2">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              <path d="M12 5 9.04 11l6 2-3.04 6" />
            </svg>
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#005f69] flex items-center">
                <span>ArogyaMitra</span>
                <span className="text-[#2dd4bf] ml-1.5 font-extrabold">AI</span>
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#e6f4f1] text-[#005f69] border border-[#b2e2d9]">
                आरोग्यमित्र
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
              PERSONAL HEALTHCARE ASSISTANT • MOTION DESIGN SYSTEM
            </p>
          </div>
        </div>

        {/* Right Controls: Language Selector + Emergency Referral Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Language Selector matching screenshot */}
          <div className="relative flex items-center rounded-2xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 shadow-2xs">
            <span className="text-slate-400 mr-2 flex items-center space-x-1">
              <span>文A</span>
              <span className="text-slate-500 font-medium">Language:</span>
            </span>
            <select
              value={selectedLanguage}
              onChange={(e) => onSelectLanguage(e.target.value)}
              className="bg-transparent font-semibold text-slate-800 focus:outline-none cursor-pointer pr-1"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.nativeName} ({lang.name})
                </option>
              ))}
            </select>
          </div>

          {/* Emergency Referral (108/112) Red Pill matching screenshot */}
          <a
            href="tel:112"
            className="px-4 py-2 rounded-2xl bg-[#e11d48] hover:bg-[#be123c] text-white font-bold text-xs flex items-center space-x-2 shadow-sm transition-all hover:shadow"
            title="Call Indian National Emergency Response (108 / 112)"
          >
            <AlertTriangle className="w-4 h-4 fill-white text-[#e11d48]" />
            <span>Emergency Referral (108/112)</span>
          </a>
        </div>
      </div>

      {/* Navigation Tabs Bar matching Screenshots */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 overflow-x-auto scrollbar-none border-t border-slate-100">
        <nav className="flex items-center space-x-2 min-w-max py-0.5">
          {modes.map((item) => {
            const Icon = item.icon;
            const isActive = currentMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectMode(item.id)}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition-all flex items-center space-x-2 ${
                  isActive
                    ? 'bg-[#005f69] text-white shadow-sm'
                    : 'text-slate-700 hover:text-[#005f69] hover:bg-slate-50'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-teal-200' : 'text-slate-500'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
