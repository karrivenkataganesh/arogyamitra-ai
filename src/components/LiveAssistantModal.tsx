/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Mic,
  MicOff,
  Send,
  Activity,
  Shield,
  Bot,
  RefreshCw,
  Sparkles,
  Volume2
} from 'lucide-react';

interface LiveAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLanguage: string;
}

type IconState = 'ecg' | 'shield' | 'avatar' | 'loop';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
}

export const LiveAssistantModal: React.FC<LiveAssistantModalProps> = ({
  isOpen,
  onClose,
  selectedLanguage
}) => {
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [iconState, setIconState] = useState<IconState>('avatar');
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [inputText, setInputText] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Namaste! I am ArogyaMitra AI, your personal healthcare assistant. You can speak or type your symptoms or prescription questions.',
      timestamp: 'Just now'
    }
  ]);
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-loop icon state
  useEffect(() => {
    if (!isLooping) return;
    const states: IconState[] = ['ecg', 'shield', 'avatar'];
    let idx = 0;
    const interval = setInterval(() => {
      idx = (idx + 1) % states.length;
      setIconState(states[idx]);
    }, 2500);
    return () => clearInterval(interval);
  }, [isLooping]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  if (!isOpen) return null;

  const samplePrompts = [
    'I have a fever of 101.5°F and a mil...',
    'How do I take this medication marke...',
    'What are the emergency signs of dengue?'
  ];

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query || isThinking) return;

    const userMsg: ChatMessage = {
      id: String(Date.now()),
      sender: 'user',
      text: query,
      timestamp: 'Just now'
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsThinking(true);

    try {
      const res = await fetch('/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptomText: query,
          languageCode: selectedLanguage,
          patientContext: {}
        })
      });

      if (res.ok) {
        const data = await res.json();
        const replyText =
          data.summary_local_language ||
          data.summary_english ||
          `Clinical Triage Assessment: ${data.urgency_title}. ${data.first_aid_and_comfort?.title || ''}`;

        setMessages((prev) => [
          ...prev,
          {
            id: String(Date.now() + 1),
            sender: 'ai',
            text: replyText,
            timestamp: 'Just now'
          }
        ]);
      } else {
        throw new Error('API request failed');
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'ai',
          text: `ArogyaMitra Guidance: For "${query}", monitor temperature closely and keep the patient hydrated with ORS or boiled lukewarm water. If warning signs like breathlessness, severe vomiting, or chest pressure develop, please call 108/112 immediately.`,
          timestamp: 'Just now'
        }
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const toggleMic = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      if (!isListening) {
        setIsListening(true);
        setTimeout(() => {
          setIsListening(false);
          handleSend('High grade fever of 102°F with headache and shivering.');
        }, 2200);
      } else {
        setIsListening(false);
      }
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'hi-IN';
      recognition.interimResults = false;
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          handleSend(transcript);
        }
      };
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-sm animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Modal Container matching Screenshot 2026-08-31 220813.png exactly */}
      <div
        className={`w-full bg-white rounded-[26px] overflow-hidden shadow-2xl border border-teal-900/30 flex flex-col transition-all duration-300 ${
          aspectRatio === '9:16' ? 'max-w-md h-[90vh]' : 'max-w-5xl h-[84vh]'
        }`}
      >
        {/* Top Header Bar: Rich Dark Teal (#00636d / #005f69) */}
        <div className="bg-[#005f69] text-white px-5 py-3.5 flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-800/80 border border-teal-500/40 flex items-center justify-center text-teal-200 shadow-xs">
              {/* Heart in stethoscope icon */}
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current stroke-2">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                <path d="M12 5 9.04 11l6 2-3.04 6" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-base tracking-tight leading-snug">
                ArogyaMitra AI Live Assistant
              </h3>
              <p className="text-[11px] text-teal-100/90 font-medium">
                Interactive real-time consultation simulator
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5">
            {/* Aspect Ratio Switcher */}
            <div className="bg-[#004d55] p-1 rounded-xl flex items-center space-x-1 text-xs font-semibold border border-teal-700/60">
              <button
                type="button"
                onClick={() => setAspectRatio('16:9')}
                className={`px-2.5 py-1 rounded-lg flex items-center space-x-1.5 transition-colors ${
                  aspectRatio === '16:9' ? 'bg-[#00383e] text-white shadow-2xs' : 'text-teal-200 hover:text-white'
                }`}
              >
                <span>🖥 16:9</span>
              </button>
              <button
                type="button"
                onClick={() => setAspectRatio('9:16')}
                className={`px-2.5 py-1 rounded-lg flex items-center space-x-1.5 transition-colors ${
                  aspectRatio === '9:16' ? 'bg-[#00383e] text-white shadow-2xs' : 'text-teal-200 hover:text-white'
                }`}
              >
                <span>📱 9:16</span>
              </button>
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-teal-800/80 hover:bg-teal-700 text-teal-100 hover:text-white flex items-center justify-center transition-colors shadow-2xs border border-teal-700/50"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body: Left dark simulation canvas, Right clean conversation panel */}
        <div
          className={`flex-1 overflow-hidden grid ${
            aspectRatio === '9:16' ? 'grid-rows-[250px_1fr]' : 'grid-cols-1 md:grid-cols-[390px_1fr]'
          }`}
        >
          {/* Left Dark Viewport (#021a20 / #011418) matching Screenshot 220813 */}
          <div className="bg-[#021a20] p-5 flex flex-col justify-between border-b md:border-b-0 md:border-r border-teal-950/80 relative overflow-hidden select-none">
            {/* Icon State controls row */}
            <div className="flex items-center justify-between z-10">
              <span className="text-xs text-teal-300/80 font-mono">Icon State:</span>
              <div className="flex items-center space-x-1 bg-[#052932] p-1 rounded-xl border border-teal-800/60 text-xs font-semibold text-teal-200">
                <button
                  type="button"
                  onClick={() => {
                    setIconState('ecg');
                    setIsLooping(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${
                    iconState === 'ecg' && !isLooping
                      ? 'bg-[#007a87] text-white font-bold shadow-2xs'
                      : 'hover:text-white'
                  }`}
                >
                  Ecg
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIconState('shield');
                    setIsLooping(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${
                    iconState === 'shield' && !isLooping
                      ? 'bg-[#007a87] text-white font-bold shadow-2xs'
                      : 'hover:text-white'
                  }`}
                >
                  Shield
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIconState('avatar');
                    setIsLooping(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${
                    iconState === 'avatar' && !isLooping
                      ? 'bg-[#007a87] text-white font-bold shadow-2xs'
                      : 'hover:text-white'
                  }`}
                >
                  Avatar
                </button>
                <button
                  type="button"
                  onClick={() => setIsLooping(!isLooping)}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${
                    isLooping ? 'bg-[#007a87] text-white font-bold shadow-2xs' : 'hover:text-white'
                  }`}
                >
                  Loop
                </button>
              </div>
            </div>

            {/* Central Animated Canvas: Orbit + Concentric Rings + Avatar */}
            <div className="relative flex-1 flex items-center justify-center my-4">
              {/* Outer Orbit Path */}
              <div className="absolute w-56 h-56 sm:w-64 sm:h-64 rounded-full border border-teal-800/40">
                {/* Orbiting Satellite Dot */}
                <div
                  className="absolute w-2.5 h-2.5 rounded-full bg-[#2dd4bf] shadow-[0_0_10px_#2dd4bf] -top-1 left-1/2 -ml-1.25"
                  style={{
                    animation: 'spin 10s linear infinite',
                    transformOrigin: 'center 114px'
                  }}
                />
                {/* Secondary counter-orbit particle */}
                <div
                  className="absolute w-2 h-2 rounded-full bg-[#5eead4] opacity-75 shadow-[0_0_8px_#5eead4] -bottom-1 left-1/2 -ml-1"
                  style={{
                    animation: 'spin 14s linear infinite reverse',
                    transformOrigin: 'center -114px'
                  }}
                />
              </div>

              {/* Inner Dashed Ring */}
              <div className="absolute w-40 h-40 sm:w-44 sm:h-44 rounded-full border border-dashed border-teal-600/50 animate-[spin_24s_linear_infinite]" />

              {/* Breathing Glow Aura */}
              <div className="absolute w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-teal-400/20 filter blur-xl animate-breathing" />

              {/* Central White Disc matching Screenshot 220813 */}
              <div className="relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-white shadow-[0_0_35px_rgba(45,212,191,0.35)] flex items-center justify-center border-4 border-teal-100/95 transition-transform duration-300 hover:scale-105">
                {iconState === 'avatar' && (
                  <div className="flex flex-col items-center justify-center text-teal-800 select-none">
                    {/* The friendly teal robot face from the screenshot */}
                    <div className="w-18 h-18 relative flex items-center justify-center">
                      <svg viewBox="0 0 100 100" className="w-18 h-18">
                        {/* Top antenna */}
                        <circle cx="50" cy="18" r="4.5" fill="#26939e" />
                        <line x1="50" y1="22" x2="50" y2="30" stroke="#26939e" strokeWidth="3.5" strokeLinecap="round" />
                        {/* Robot Head */}
                        <rect x="22" y="30" width="56" height="46" rx="16" fill="#26939e" />
                        {/* Soft face plate */}
                        <rect x="28" y="36" width="44" height="34" rx="11" fill="#1b7882" />
                        {/* Arched smiling eyes ( ˘ ˘ ) */}
                        <path d="M37 51 Q43 45 49 51" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" />
                        <path d="M51 51 Q57 45 63 51" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" />
                        {/* Warm smile */}
                        <path d="M43 60 Q50 67 57 60" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" />
                      </svg>
                    </div>
                  </div>
                )}

                {iconState === 'ecg' && (
                  <div className="text-teal-700 animate-pulse">
                    <Activity className="w-14 h-14" />
                  </div>
                )}

                {iconState === 'shield' && (
                  <div className="text-teal-700 animate-pulse">
                    <Shield className="w-14 h-14" />
                  </div>
                )}
              </div>

              {/* IDLE (60 BPM) Badge floating below center */}
              <div className="absolute bottom-2 z-10 px-3.5 py-1 rounded-full bg-[#042831]/95 border border-teal-700/80 text-[11px] font-mono text-teal-200 flex items-center space-x-2 shadow-lg">
                <span className="w-2 h-2 rounded-full bg-[#34d399] animate-ping" />
                <span className="font-bold tracking-wide">IDLE (60 BPM)</span>
              </div>
            </div>

            {/* Bottom Telemetry Bar */}
            <div className="pt-2.5 border-t border-teal-950 flex items-center justify-between text-xs font-mono text-teal-300/80 z-10">
              <div>
                <span className="text-slate-400">Phase: </span>
                <span className="text-teal-200 font-bold">{isThinking ? 'ANALYZING' : 'IDLE'}</span>
              </div>
              <div>
                <span className="text-slate-400">Rhythm: </span>
                <span className="text-teal-200 font-bold">60 BPM</span>
              </div>
            </div>
          </div>

          {/* Right White Panel matching Screenshot 220813 */}
          <div className="bg-white flex flex-col justify-between h-full overflow-hidden">
            {/* Conversation Messages Viewport */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex items-start space-x-3 ${
                    m.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                  }`}
                >
                  {/* Sender Avatar */}
                  <div
                    className={`w-9 h-9 rounded-2xl flex items-center justify-center text-xs font-bold shrink-0 border ${
                      m.sender === 'ai'
                        ? 'bg-white border-slate-200 text-[#005f69] shadow-2xs'
                        : 'bg-[#005f69] border-[#005f69] text-white shadow-2xs'
                    }`}
                  >
                    {m.sender === 'ai' ? 'AI' : 'You'}
                  </div>

                  {/* Speech Bubble */}
                  <div
                    className={`max-w-[85%] sm:max-w-[78%] rounded-2xl p-4 text-xs sm:text-sm border transition-all leading-relaxed ${
                      m.sender === 'ai'
                        ? 'bg-white border-slate-200 text-slate-800 shadow-xs'
                        : 'bg-[#005f69] border-[#004f58] text-white shadow-xs'
                    }`}
                  >
                    <p className="whitespace-pre-line">{m.text}</p>
                    <span
                      className={`block text-[10px] mt-1.5 font-medium ${
                        m.sender === 'ai' ? 'text-slate-400' : 'text-teal-200'
                      }`}
                    >
                      {m.timestamp}
                    </span>
                  </div>
                </div>
              ))}

              {isThinking && (
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-2xl bg-white border border-slate-200 text-[#005f69] flex items-center justify-center text-xs font-bold shrink-0 shadow-2xs">
                    AI
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-xs flex items-center space-x-2 text-xs text-slate-500">
                    <span className="w-2 h-2 rounded-full bg-teal-600 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-teal-600 animate-bounce [animation-delay:0.2s]" />
                    <span className="w-2 h-2 rounded-full bg-teal-600 animate-bounce [animation-delay:0.4s]" />
                    <span>ArogyaMitra AI is preparing clinical guidance...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Bottom Controls Area matching Screenshot 220813 */}
            <div className="p-4 sm:p-5 bg-white border-t border-slate-100 space-y-3">
              {/* Sample Prompts */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  TRY CLINICAL SAMPLE PROMPT:
                </span>
                <div className="flex flex-wrap gap-2">
                  {samplePrompts.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSend(p)}
                      className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-teal-400 bg-white hover:bg-teal-50/40 text-xs text-slate-700 font-medium transition-all truncate max-w-[280px] shadow-2xs"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input Row: Mint Mic Button + Rounded Pill Input + Circular Send Button */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center space-x-2.5 pt-1"
              >
                {/* Mint Microphone button matching screenshot */}
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all shrink-0 ${
                    isListening
                      ? 'bg-rose-500 text-white animate-pulse shadow-md shadow-rose-500/30'
                      : 'bg-[#e6f4f1] text-[#005f69] hover:bg-[#d5ece7] border border-[#b2e2d9]'
                  }`}
                  title={isListening ? 'Stop recording' : 'Voice input'}
                >
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>

                {/* Pill Input Field matching screenshot */}
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type symptoms or medical question..."
                    className="w-full bg-white text-slate-800 placeholder-slate-400 px-5 py-2.5 rounded-full border border-slate-200 focus:outline-none focus:border-teal-500 text-xs sm:text-sm transition-all shadow-2xs"
                  />
                </div>

                {/* Circular Teal Send button matching screenshot */}
                <button
                  type="submit"
                  disabled={!inputText.trim() || isThinking}
                  className="w-11 h-11 rounded-full bg-[#52b1b9] hover:bg-[#005f69] disabled:opacity-40 text-white flex items-center justify-center shadow-sm hover:shadow transition-all shrink-0"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4 -rotate-45 ml-0.5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
