/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Activity,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Heart,
  User,
  ChevronDown,
  ChevronUp,
  Dices,
  RefreshCw,
  Stethoscope
} from 'lucide-react';
import {
  SUPPORTED_LANGUAGES,
  COMMON_TRIAGE_SYMPTOMS
} from '../data.js';
import { TriagePatientContext, TriageResult, SupportedLanguage } from '../types.js';
import { TriageResultCard } from './TriageResultCard.js';

interface SymptomTriageModeProps {
  selectedLanguage: string;
  onAnalyzeTriage: (
    symptomText: string,
    patientContext: TriagePatientContext,
    languageCode: string
  ) => Promise<TriageResult>;
  onSaveToHistory: (result: TriageResult) => void;
  isLoading: boolean;
}

export const SymptomTriageMode: React.FC<SymptomTriageModeProps> = ({
  selectedLanguage,
  onAnalyzeTriage,
  onSaveToHistory,
  isLoading
}) => {
  const [symptomText, setSymptomText] = useState(
    'मरीज को 2 दिन से बहुत तेज बुखार है, सांस लेने में तकलीफ हो रही है और ठंड लग रही है।'
  );
  const [patientName, setPatientName] = useState('Kamala Devi');
  const [patientAge, setPatientAge] = useState('35');
  const [gender, setGender] = useState<'Female' | 'Male' | 'Other' | 'Not Specified'>('Female');
  const [showVitals, setShowVitals] = useState(false);
  const [vitals, setVitals] = useState({ temp: '102.4°F', bp: '118/76', pr: '98', spO2: '96%' });
  const [isPregnant, setIsPregnant] = useState(false);
  const [knownConditions, setKnownConditions] = useState('');

  const [isRecording, setIsRecording] = useState(false);
  const [currentResult, setCurrentResult] = useState<TriageResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeLang: SupportedLanguage =
    SUPPORTED_LANGUAGES.find((l) => l.code === selectedLanguage) || SUPPORTED_LANGUAGES[0];

  const presets = [
    {
      label: 'Severe Chest Pain & Cold Sweats',
      text: '52-year-old male with crushing retrosternal chest pain radiating to left jaw, profuse cold sweats, and nausea for 45 minutes.',
      name: 'Rajesh Kumar',
      age: '52',
      gender: 'Male' as const,
      temp: '98.6°F',
      bp: '160/100',
      pr: '112',
      spO2: '94%'
    },
    {
      label: 'High Fever & Persistent Vomiting in Child',
      text: '3-year-old female child with high fever (103°F), persistent vomiting after any liquid, sunken fontanelle, and no urine output for 7 hours.',
      name: 'Pooja',
      age: '3',
      gender: 'Female' as const,
      temp: '103.2°F',
      bp: '90/60',
      pr: '135',
      spO2: '97%'
    },
    {
      label: 'Mild Cold, Dry Cough...',
      text: 'Mild watery nasal congestion, scratchy throat, dry cough for 2 days. Normal appetite, no difficulty in breathing.',
      name: 'Anil Sharma',
      age: '28',
      gender: 'Male' as const,
      temp: '99.0°F',
      bp: '120/80',
      pr: '74',
      spO2: '99%'
    }
  ];

  const handleRandomData = () => {
    const randomPreset = presets[Math.floor(Math.random() * presets.length)];
    setSymptomText(randomPreset.text);
    setPatientName(randomPreset.name);
    setPatientAge(randomPreset.age);
    setGender(randomPreset.gender);
    setVitals({
      temp: randomPreset.temp,
      bp: randomPreset.bp,
      pr: randomPreset.pr,
      spO2: randomPreset.spO2
    });
  };

  const handleApplyPreset = (p: typeof presets[0]) => {
    setSymptomText(p.text);
    setPatientName(p.name);
    setPatientAge(p.age);
    setGender(p.gender);
    setVitals({
      temp: p.temp,
      bp: p.bp,
      pr: p.pr,
      spO2: p.spO2
    });
  };

  const handleVoiceToggle = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      if (!isRecording) {
        setIsRecording(true);
        setTimeout(() => {
          setIsRecording(false);
          const sampleSpeech =
            'मरीज को 102 डिग्री बुखार है और सांस लेने में हल्की रुकावट लग रही है।';
          setSymptomText((prev) => (prev ? prev + ' ' + sampleSpeech : sampleSpeech));
        }, 2200);
      } else {
        setIsRecording(false);
      }
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = activeLang.speechLangCode || 'hi-IN';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsRecording(true);
      recognition.onend = () => setIsRecording(false);
      recognition.onerror = () => setIsRecording(false);
      recognition.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        if (text) {
          setSymptomText((prev) => (prev ? prev + ' ' + text : text));
        }
      };
      recognition.start();
    } catch {
      setIsRecording(false);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!symptomText.trim() || isLoading) return;

    setErrorMsg(null);
    try {
      const patientContext: TriagePatientContext = {
        patientName,
        patientAge,
        gender,
        isPregnantOrLactating: isPregnant,
        knownConditions,
        vitals
      };

      const result = await onAnalyzeTriage(symptomText, patientContext, selectedLanguage);
      setCurrentResult(result);
      onSaveToHistory(result);
    } catch (err: any) {
      setErrorMsg(err.message || 'Triage assessment failed. Please retry.');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Banner Card matching Screenshot 220843 */}
      <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/90 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <div className="w-10 h-10 rounded-2xl bg-[#f3f4f6] flex items-center justify-center text-slate-700 shrink-0">
              <Activity className="w-5 h-5 text-slate-700" />
            </div>
            <div>
              <div className="flex flex-wrap items-baseline gap-2">
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
                  Community Health Triage Mode
                </h2>
                <span className="text-sm font-normal text-slate-500 font-sans">
                  (रोग प्राथमिकता जांच)
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
                Input patient symptoms in regional language via voice or text. Evaluates urgency (RED, YELLOW,
                GREEN) and provides instant PHC action protocols.
              </p>
            </div>
          </div>

          {/* Presets Row matching Screenshot 220843 */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-xs font-semibold text-slate-500">Presets:</span>
            {presets.map((p, idx) => {
              const isPeach = idx < 2;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all flex items-center space-x-1.5 ${
                    isPeach
                      ? 'border-orange-200 bg-orange-50/80 text-orange-950 hover:bg-orange-100'
                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <Sparkles className="w-3 h-3 text-orange-600" />
                  <span className="truncate max-w-[210px]">{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2-Column Layout matching Screenshot 220843 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Left Form Card */}
        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
          {/* Header Row with Random Data button */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs sm:text-sm font-bold text-slate-800">
              <User className="w-4 h-4 text-slate-600" />
              <span>Patient Information & Vitals</span>
            </div>

            <button
              type="button"
              onClick={handleRandomData}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors shadow-2xs"
            >
              <Dices className="w-3.5 h-3.5 text-slate-600" />
              <span>Random Data</span>
            </button>
          </div>

          {/* Demographics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Patient Name (Optional)
              </label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. Kamala Devi"
                className="w-full bg-white text-slate-800 placeholder-slate-400 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-teal-500 transition-all shadow-2xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Age
              </label>
              <input
                type="text"
                value={patientAge}
                onChange={(e) => setPatientAge(e.target.value)}
                placeholder="35"
                className="w-full bg-white text-slate-800 placeholder-slate-400 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-teal-500 transition-all shadow-2xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e: any) => setGender(e.target.value)}
                className="w-full bg-white text-slate-800 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-teal-500 transition-all shadow-2xs"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
                <option value="Not Specified">Not Specified</option>
              </select>
            </div>
          </div>

          {/* Recorded Vital Signs Accordion */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowVitals(!showVitals)}
              className="w-full px-4 py-2.5 bg-slate-50 flex items-center justify-between text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <div className="flex items-center space-x-2">
                <Stethoscope className="w-4 h-4 text-slate-600" />
                <span>Recorded Vital Signs (Optional PHC Measurements)</span>
              </div>
              {showVitals ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showVitals && (
              <div className="p-4 bg-white grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-200">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Temp</label>
                  <input
                    type="text"
                    value={vitals.temp}
                    onChange={(e) => setVitals({ ...vitals, temp: e.target.value })}
                    className="w-full bg-white text-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">BP</label>
                  <input
                    type="text"
                    value={vitals.bp}
                    onChange={(e) => setVitals({ ...vitals, bp: e.target.value })}
                    className="w-full bg-white text-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Pulse</label>
                  <input
                    type="text"
                    value={vitals.pr}
                    onChange={(e) => setVitals({ ...vitals, pr: e.target.value })}
                    className="w-full bg-white text-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">SpO2</label>
                  <input
                    type="text"
                    value={vitals.spO2}
                    onChange={(e) => setVitals({ ...vitals, spO2: e.target.value })}
                    className="w-full bg-white text-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Symptoms Textarea matching Screenshot 220843 */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-800">
                Patient Symptoms (लक्षण दर्ज करें)
              </label>
              <span className="text-[11px] text-slate-500">
                Language: {activeLang.name}
              </span>
            </div>
            <textarea
              rows={4}
              value={symptomText}
              onChange={(e) => setSymptomText(e.target.value)}
              placeholder='Describe symptoms in regional language or English... e.g. "मरीज को 2 दिन से बहुत तेज बुखार है, सांस लेने में तकलीफ हो रही है और ठंड लग रही है।"'
              className="w-full bg-white text-slate-800 placeholder-slate-400 p-4 rounded-2xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-teal-500 transition-all leading-relaxed shadow-2xs"
            />
          </div>

          {/* Voice Input Button matching Screenshot 220843 */}
          <button
            type="button"
            onClick={handleVoiceToggle}
            className={`w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center space-x-3.5 transition-colors ${
              isRecording ? 'border-rose-400 bg-rose-50/60' : ''
            }`}
          >
            <div
              className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                isRecording
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-slate-700 text-white'
              }`}
            >
              {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </div>
            <div className="text-left">
              <span className="text-xs sm:text-sm font-bold text-slate-800 block">
                {isRecording ? 'Listening in real-time...' : 'Voice Input (आवाज से दर्ज करें)'}
              </span>
              <span className="text-[11px] text-slate-500">
                Hands-free recording for CHW workers
              </span>
            </div>
          </button>

          {/* Submit Action Button matching Screenshot 220843 */}
          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={isLoading || !symptomText.trim()}
            className="w-full py-4 px-6 rounded-2xl bg-[#3f4b3b] hover:bg-[#343e30] disabled:opacity-50 text-white font-semibold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Assessing Patient Triage...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 -rotate-45" />
                <span>Assess Patient Triage Urgency (रोग प्राथमिकता जांचें)</span>
              </>
            )}
          </button>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Right Column: Result or Ready State matching Screenshot 220843 */}
        <div>
          {currentResult ? (
            <TriageResultCard result={currentResult} onSaveToHistory={onSaveToHistory} />
          ) : (
            <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col items-center justify-center text-center min-h-[500px] space-y-4">
              <div className="w-20 h-20 rounded-full bg-[#f3f4f6] flex items-center justify-center text-slate-700">
                <Heart className="w-8 h-8 text-slate-700" />
              </div>

              <div className="space-y-2 max-w-md">
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
                  Ready for Patient Triage Analysis
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Enter symptoms, click "🎲 Give Random Data", or record voice notes on the left. The AI will
                  categorize urgency into RED (Emergency), YELLOW (Priority), or GREEN (Standard), and generate
                  immediate PHC action protocols.
                </p>
              </div>

              <button
                type="button"
                onClick={handleRandomData}
                className="mt-2 px-6 py-3 rounded-2xl bg-[#3f4b3b] hover:bg-[#343e30] text-white text-xs font-semibold shadow-xs flex items-center space-x-2 transition-all"
              >
                <Dices className="w-4 h-4" />
                <span>Click to Fill Random Patient Data</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
