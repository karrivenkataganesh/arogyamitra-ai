/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Zap,
  Activity,
  Shield,
  Bot,
  RefreshCw,
  MessageSquare,
  Volume2,
  Heart,
  Dna,
  Layers,
  Sun,
  Moon
} from 'lucide-react';

interface MotionStudioModeProps {
  onOpenLiveAssistant: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

type MorphState = 'ecg' | 'shield' | 'avatar' | 'loop';
type PresetType = 'resting' | 'triage' | 'voice' | 'rapid';

export const MotionStudioMode: React.FC<MotionStudioModeProps> = ({
  onOpenLiveAssistant,
  isDarkMode,
  onToggleDarkMode
}) => {
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [morphState, setMorphState] = useState<MorphState>('avatar');
  const [activePreset, setActivePreset] = useState<PresetType>('resting');
  const [bpm, setBpm] = useState<number>(60);
  const [isLooping, setIsLooping] = useState<boolean>(false);

  const handleSelectPreset = (preset: PresetType) => {
    setActivePreset(preset);
    if (preset === 'resting') {
      setBpm(60);
      setMorphState('avatar');
      setIsLooping(false);
    } else if (preset === 'triage') {
      setBpm(78);
      setMorphState('avatar');
      setIsLooping(false);
    } else if (preset === 'voice') {
      setBpm(68);
      setMorphState('avatar');
      setIsLooping(false);
    } else if (preset === 'rapid') {
      setBpm(110);
      setMorphState('avatar');
      setIsLooping(false);
    }
  };

  useEffect(() => {
    if (!isLooping) return;
    const states: MorphState[] = ['ecg', 'shield', 'avatar'];
    let idx = 0;
    const timer = setInterval(() => {
      idx = (idx + 1) % states.length;
      setMorphState(states[idx]);
    }, 2500);
    return () => clearInterval(timer);
  }, [isLooping]);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Banner Specification Card matching Screenshot 220755 */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            {/* Outline Badges */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3.5 py-1 rounded-full text-xs font-bold tracking-wider uppercase border border-teal-600/40 bg-teal-50/50 text-[#005f69] flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                <span>UI/UX MOTION DESIGN SPECIFICATION</span>
              </span>
              <span className="px-3.5 py-1 rounded-full text-xs font-bold tracking-wider uppercase border border-emerald-500/40 bg-emerald-50/50 text-emerald-800">
                60 FPS GPU Accelerated
              </span>
            </div>

            {/* Main Title */}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#031b28] tracking-tight leading-tight">
              ArogyaMitra AI Motion System
            </h1>

            {/* Description */}
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Medical-grade minimalism engineered with warm human empathy. Features smooth SVG morphing,
              physiological 60 BPM breathing, acoustic ripples, DNA helix orbits, and generative video prompt
              storyboards.
            </p>
          </div>

          {/* Launch Dialogue Action Button */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={onOpenLiveAssistant}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-[#005f69] hover:bg-[#004f58] text-white font-semibold shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2.5 text-xs sm:text-sm group"
            >
              <MessageSquare className="w-4 h-4 text-teal-200 group-hover:scale-110 transition-transform" />
              <span>Launch Live Assistant Dialogue</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Motion Presets Row matching Screenshot 220755 & 220734 */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-2 text-xs font-bold text-slate-800 shrink-0">
          <Zap className="w-4 h-4 text-teal-600" />
          <span>Quick Motion Presets:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelectPreset('resting')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center space-x-1.5 ${
              activePreset === 'resting'
                ? 'bg-rose-50 border-rose-300 text-rose-900 shadow-2xs font-bold'
                : 'bg-rose-50/40 border-rose-200/60 text-rose-950 hover:bg-rose-50'
            }`}
          >
            <span>🫀</span>
            <span>60 BPM Resting Vitals</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectPreset('triage')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center space-x-1.5 ${
              activePreset === 'triage'
                ? 'bg-sky-50 border-sky-300 text-sky-900 shadow-2xs font-bold'
                : 'bg-sky-50/40 border-sky-200/60 text-sky-950 hover:bg-sky-50'
            }`}
          >
            <span>🧬</span>
            <span>DNA Helix Triage Processing</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectPreset('voice')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center space-x-1.5 ${
              activePreset === 'voice'
                ? 'bg-purple-50 border-purple-300 text-purple-900 shadow-2xs font-bold'
                : 'bg-purple-50/40 border-purple-200/60 text-purple-950 hover:bg-purple-50'
            }`}
          >
            <span>🗣</span>
            <span>Active Voice Equalizer</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectPreset('rapid')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center space-x-1.5 ${
              activePreset === 'rapid'
                ? 'bg-amber-50 border-amber-300 text-amber-900 shadow-2xs font-bold'
                : 'bg-amber-50/40 border-amber-200/60 text-amber-950 hover:bg-amber-50'
            }`}
          >
            <span>⚡</span>
            <span>Rapid 110 BPM Pulse</span>
          </button>
        </div>
      </div>

      {/* Dark Live Renderer Viewport matching Screenshot 220755 & 220734 */}
      <div
        className={`w-full rounded-[28px] bg-[#02181e] border border-teal-950 shadow-2xl p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden transition-all duration-300 ${
          aspectRatio === '9:16' ? 'max-w-md mx-auto min-h-[580px]' : 'min-h-[480px]'
        }`}
      >
        {/* Top bar inside Dark Renderer */}
        <div className="flex items-center justify-between text-xs font-mono z-10 select-none">
          <div className="flex items-center space-x-2 text-teal-300">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-bold tracking-wider">LIVE RENDERER • IDLE</span>
          </div>

          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 rounded-xl bg-[#042a32] border border-teal-800/80 text-teal-200 text-[11px]">
              {aspectRatio === '16:9' ? '16:9 Dashboard' : '9:16 Mobile'}
            </span>

            <button
              type="button"
              onClick={onToggleDarkMode}
              className="px-3 py-1 rounded-xl bg-[#042a32] hover:bg-[#073945] border border-teal-800/80 text-teal-200 hover:text-white flex items-center space-x-1 transition-colors text-[11px]"
            >
              {isDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-cyan-300" />}
              <span>{isDarkMode ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        {/* Central Animated Viewport */}
        <div className="relative flex-1 flex items-center justify-center my-8 select-none">
          {/* Outer Orbit Path */}
          <div className="absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full border border-teal-800/30">
            {/* Orbiting Satellite Dot */}
            <div
              className="absolute w-3 h-3 rounded-full bg-teal-400 shadow-[0_0_12px_#2dd4bf] -top-1.5 left-1/2 -ml-1.5"
              style={{
                animation: `spin ${Math.max(4, Math.round(720 / bpm))}s linear infinite`,
                transformOrigin: 'center 146px'
              }}
            />
          </div>

          {/* Secondary Dashed Ring */}
          <div className="absolute w-56 h-56 sm:w-64 sm:h-64 rounded-full border border-dashed border-teal-600/40 animate-[spin_24s_linear_infinite]" />

          {/* Breathing Aura */}
          <div
            className="absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-teal-400/15 filter blur-xl animate-breathing"
            style={{ animationDuration: `${(60 / bpm) * 3}s` }}
          />

          {/* Central Medical Avatar / Icon Disc */}
          <div className="relative z-10 w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-white shadow-[0_0_40px_rgba(45,212,191,0.35)] flex items-center justify-center border-4 border-teal-100/95 transition-transform duration-300 hover:scale-105">
            {morphState === 'avatar' && (
              <div className="flex flex-col items-center justify-center text-teal-800 animate-fadeIn">
                <svg viewBox="0 0 100 100" className="w-20 h-20">
                  {/* Top antenna */}
                  <circle cx="50" cy="18" r="4.5" fill="#26939e" />
                  <line x1="50" y1="22" x2="50" y2="30" stroke="#26939e" strokeWidth="3.5" strokeLinecap="round" />
                  {/* Robot Head */}
                  <rect x="22" y="30" width="56" height="46" rx="16" fill="#26939e" />
                  {/* Face plate */}
                  <rect x="28" y="36" width="44" height="34" rx="11" fill="#1b7882" />
                  {/* Happy curved eyes ( ˘ ˘ ) */}
                  <path d="M37 51 Q43 45 49 51" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" />
                  <path d="M51 51 Q57 45 63 51" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" />
                  {/* Smile */}
                  <path d="M43 60 Q50 67 57 60" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" />
                </svg>
              </div>
            )}

            {morphState === 'ecg' && (
              <div className="text-teal-700 animate-fadeIn">
                <Activity className="w-16 h-16 animate-pulse" />
              </div>
            )}

            {morphState === 'shield' && (
              <div className="text-teal-700 animate-fadeIn">
                <Shield className="w-16 h-16 animate-pulse" />
              </div>
            )}
          </div>
        </div>

        {/* Bottom Telemetry Bar matching Screenshot 220734 */}
        <div className="pt-4 border-t border-teal-950 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono text-teal-200 z-10 select-none">
          <div className="flex items-center space-x-2 bg-[#022129] px-3.5 py-2.5 rounded-xl border border-teal-900/60">
            <Heart className="w-4 h-4 text-rose-400 animate-pulse" />
            <div>
              <span className="text-[10px] text-teal-400 block font-normal">Rhythm:</span>
              <strong className="text-white font-bold">{bpm} BPM</strong>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-[#022129] px-3.5 py-2.5 rounded-xl border border-teal-900/60">
            <Volume2 className="w-4 h-4 text-cyan-400" />
            <div>
              <span className="text-[10px] text-teal-400 block font-normal">Audio:</span>
              <strong className="text-white font-bold">Acoustic</strong>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-[#022129] px-3.5 py-2.5 rounded-xl border border-teal-900/60">
            <Dna className="w-4 h-4 text-emerald-400" />
            <div>
              <span className="text-[10px] text-teal-400 block font-normal">Orbit:</span>
              <strong className="text-white font-bold">Dual Orbit</strong>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-[#022129] px-3.5 py-2.5 rounded-xl border border-teal-900/60">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <div>
              <span className="text-[10px] text-teal-400 block font-normal">Visualizer:</span>
              <strong className="text-white font-bold">Equalizer</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
