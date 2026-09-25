/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Navbar,
  AppMode
} from './components/Navbar.js';
import { MotionStudioMode } from './components/MotionStudioMode.js';
import { SymptomTriageMode } from './components/SymptomTriageMode.js';
import { PrescriptionExplainerMode } from './components/PrescriptionExplainerMode.js';
import { VoiceAssistantMode } from './components/VoiceAssistantMode.js';
import { ReferenceGuideMode } from './components/ReferenceGuideMode.js';
import { HistoryMode } from './components/HistoryMode.js';
import { LiveAssistantModal } from './components/LiveAssistantModal.js';
import {
  TriagePatientContext,
  TriageResult,
  PrescriptionResult
} from './types.js';
import {
  PhoneCall,
  Wifi,
  Activity,
  Cpu,
  Globe2,
  Sparkles
} from 'lucide-react';

const LOCAL_STORAGE_KEY_TRIAGE = 'arogyamitra_triage_log_v2';
const LOCAL_STORAGE_KEY_RX = 'arogyamitra_rx_log_v2';
const LOCAL_STORAGE_KEY_DARK = 'arogyamitra_dark_mode';

export default function App() {
  const [currentMode, setCurrentMode] = useState<AppMode>('motion');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('hi');
  const [isLiveAssistantOpen, setIsLiveAssistantOpen] = useState<boolean>(false);
  const [isTriageLoading, setIsTriageLoading] = useState<boolean>(false);
  const [isRxLoading, setIsRxLoading] = useState<boolean>(false);

  // Dark Mode state: defaults to false (matching Screenshots 2-6 clinical light theme)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_DARK);
      return saved ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_DARK, JSON.stringify(isDarkMode));
    } catch {}
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  // History state loaded safely from localStorage
  const [triageHistory, setTriageHistory] = useState<TriageResult[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_TRIAGE);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [prescriptionHistory, setPrescriptionHistory] = useState<PrescriptionResult[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_RX);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save history updates to localStorage
  const handleSaveTriage = (result: TriageResult) => {
    setTriageHistory((prev) => {
      const existing = prev.filter((item) => item.id !== result.id);
      const updated = [result, ...existing];
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY_TRIAGE, JSON.stringify(updated.slice(0, 50)));
      } catch (e) {
        console.warn('LocalStorage save failed:', e);
      }
      return updated;
    });
  };

  const handleSavePrescription = (result: PrescriptionResult) => {
    setPrescriptionHistory((prev) => {
      const existing = prev.filter((item) => item.id !== result.id);
      const updated = [result, ...existing];
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY_RX, JSON.stringify(updated.slice(0, 50)));
      } catch (e) {
        console.warn('LocalStorage save failed:', e);
      }
      return updated;
    });
  };

  const handleClearHistory = () => {
    setTriageHistory([]);
    setPrescriptionHistory([]);
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY_TRIAGE);
      localStorage.removeItem(LOCAL_STORAGE_KEY_RX);
    } catch (e) {
      console.warn('LocalStorage clear failed:', e);
    }
  };

  const handleRemoveTriageItem = (id: string) => {
    setTriageHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY_TRIAGE, JSON.stringify(updated));
      } catch (e) {
        console.warn('LocalStorage update failed:', e);
      }
      return updated;
    });
  };

  const handleRemovePrescriptionItem = (id: string) => {
    setPrescriptionHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY_RX, JSON.stringify(updated));
      } catch (e) {
        console.warn('LocalStorage update failed:', e);
      }
      return updated;
    });
  };

  // API Client Call: Triage Symptoms
  const handleAnalyzeTriage = async (
    symptomText: string,
    patientContext: TriagePatientContext,
    languageCode: string
  ): Promise<TriageResult> => {
    setIsTriageLoading(true);
    try {
      const response = await fetch('/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptomText,
          patientContext,
          languageCode
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with ${response.status}`);
      }

      const data: TriageResult = await response.json();
      return data;
    } finally {
      setIsTriageLoading(false);
    }
  };

  // API Client Call: Explain Prescription
  const handleExplainPrescription = async (payload: {
    imageBase64?: string;
    sampleText?: string;
    sampleId?: string;
    languageCode: string;
  }): Promise<PrescriptionResult> => {
    setIsRxLoading(true);
    try {
      const response = await fetch('/api/prescription-explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with ${response.status}`);
      }

      const data: PrescriptionResult = await response.json();
      return data;
    } finally {
      setIsRxLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f2f7f7] dark:bg-[#020617] text-slate-900 dark:text-slate-100 flex flex-col selection:bg-teal-500 selection:text-white font-sans transition-colors duration-200">
      {/* Navbar with 6 Tabs & App Header matching Screenshots */}
      <Navbar
        currentMode={currentMode}
        onSelectMode={(mode) => setCurrentMode(mode)}
        selectedLanguage={selectedLanguage}
        onSelectLanguage={(lang) => setSelectedLanguage(lang)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentMode === 'motion' && (
          <MotionStudioMode
            onOpenLiveAssistant={() => setIsLiveAssistantOpen(true)}
            isDarkMode={isDarkMode}
            onToggleDarkMode={toggleDarkMode}
          />
        )}

        {currentMode === 'triage' && (
          <SymptomTriageMode
            selectedLanguage={selectedLanguage}
            onAnalyzeTriage={handleAnalyzeTriage}
            onSaveToHistory={handleSaveTriage}
            isLoading={isTriageLoading}
          />
        )}

        {currentMode === 'prescription' && (
          <PrescriptionExplainerMode
            selectedLanguage={selectedLanguage}
            onExplainPrescription={handleExplainPrescription}
            onSaveToHistory={handleSavePrescription}
            isLoading={isRxLoading}
          />
        )}

        {currentMode === 'voice' && (
          <VoiceAssistantMode selectedLanguage={selectedLanguage} />
        )}

        {currentMode === 'reference' && <ReferenceGuideMode />}

        {currentMode === 'history' && (
          <HistoryMode
            triageHistory={triageHistory}
            prescriptionHistory={prescriptionHistory}
            onClearHistory={handleClearHistory}
            onRemoveTriageItem={handleRemoveTriageItem}
            onRemovePrescriptionItem={handleRemovePrescriptionItem}
          />
        )}
      </main>

      {/* Interactive Real-Time Consultation Simulator Modal matching Screenshot 1 */}
      <LiveAssistantModal
        isOpen={isLiveAssistantOpen}
        onClose={() => setIsLiveAssistantOpen(false)}
        selectedLanguage={selectedLanguage}
      />

      {/* Footer with Indian Emergency Hotlines matching User Request & High-Tech Design */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#030917]/80 backdrop-blur-md mt-12 py-8 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Emergency Hotlines Box */}
          <div className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-[#ffffff] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 shrink-0">
                <PhoneCall className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <span className="font-mono text-xs font-bold text-slate-900 uppercase tracking-wider block">
                  Indian Emergency & Healthcare Hotlines
                </span>
                <p className="text-[11px] text-slate-600">
                  Direct government helplines for immediate patient dispatch & medical support:
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 flex items-center space-x-1.5 shadow-2xs">
                <span className="text-teal-700 font-bold">112</span>
                <span>National Emergency (ERSS)</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 flex items-center space-x-1.5 shadow-2xs">
                <span className="text-rose-600 font-bold">108</span>
                <span>Ambulance & Trauma</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 flex items-center space-x-1.5 shadow-2xs">
                <span className="text-teal-700 font-bold">102</span>
                <span>Mother & Child Care</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 flex items-center space-x-1.5 shadow-2xs">
                <span className="text-amber-700 font-bold">104</span>
                <span>Medical Advice Helpline</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 flex items-center space-x-1.5 shadow-2xs">
                <span className="text-emerald-700 font-bold">1075</span>
                <span>National Health Portal</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 flex items-center space-x-1.5 shadow-2xs">
                <span className="text-indigo-700 font-bold">14416</span>
                <span>Tele-MANAS Support</span>
              </span>
            </div>
          </div>

          {/* System Telemetry Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-[11px]">
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-2xs">
              <span className="text-slate-400 font-mono block text-[10px] uppercase tracking-wider">
                AI Inference Engine
              </span>
              <span className="text-slate-800 dark:text-slate-200 font-semibold flex items-center space-x-1.5 mt-0.5">
                <Cpu className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400" />
                <span>Gemini 3.6 Flash + Resilient Ladder</span>
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-2xs">
              <span className="text-slate-400 font-mono block text-[10px] uppercase tracking-wider">
                Language Support
              </span>
              <span className="text-slate-800 dark:text-slate-200 font-semibold flex items-center space-x-1.5 mt-0.5">
                <Globe2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>13+ South Asian & APAC Tongues</span>
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-2xs">
              <span className="text-slate-400 font-mono block text-[10px] uppercase tracking-wider">
                Network & Offline Resilience
              </span>
              <span className="text-slate-800 dark:text-slate-200 font-semibold flex items-center space-x-1.5 mt-0.5">
                <Wifi className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Smart Offline Rule-Based Fallback</span>
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-2xs">
              <span className="text-slate-400 font-mono block text-[10px] uppercase tracking-wider">
                Patient Data Privacy
              </span>
              <span className="text-slate-800 dark:text-slate-200 font-semibold flex items-center space-x-1.5 mt-0.5">
                <Activity className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Zero PHI Ad Tracker Transmission</span>
              </span>
            </div>
          </div>

          {/* Legal & Disclaimer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 text-slate-400 text-[10px]">
            <p>
              ArogyaMitra AI is designed for Primary Healthcare Centers (PHCs), sub-centers, and Community Health Workers (CHWs/ASHAs). Non-diagnostic triage decision aid only.
            </p>
            <div className="flex items-center space-x-4 shrink-0 font-mono">
              <span>v2.5.0 Visual Design Edition</span>
              <span>•</span>
              <span className="text-teal-700 dark:text-cyan-400">Google AI Studio Build</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
