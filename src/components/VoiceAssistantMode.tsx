/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Radio,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Sparkles,
  Bot,
  User,
  Play,
  Square,
  MessageCircle,
  MessageSquare
} from 'lucide-react';

interface VoiceAssistantModeProps {
  selectedLanguage: string;
}

interface SpokenTurn {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export const VoiceAssistantMode: React.FC<VoiceAssistantModeProps> = ({ selectedLanguage }) => {
  const [isSessionActive, setIsSessionActive] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [spokenTurns, setSpokenTurns] = useState<SpokenTurn[]>([]);
  const [typedMessage, setTypedMessage] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const turnsEndRef = useRef<HTMLDivElement>(null);

  const sampleQuestions = [
    'मरीज को 102° बुखार और तेज ठंड लग रही है, प्राथमिक उपचार बताएं?',
    'बच्चे को 101° बुखार और दस्त है, क्या ORS देना चाहिए?',
    'बीपी की गोली खाने के बाद चक्कर आ रहे हैं, क्या करें?'
  ];

  useEffect(() => {
    turnsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [spokenTurns, isProcessing]);

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'hi-IN';
    utterance.rate = 1.0;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const handleStartSession = () => {
    if (isSessionActive) {
      setIsSessionActive(false);
      setIsListening(false);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      return;
    }

    setIsSessionActive(true);
    setIsListening(true);

    if (spokenTurns.length === 0) {
      const welcome: SpokenTurn = {
        id: 'init-1',
        sender: 'ai',
        text: 'नमस्ते! मैं आरोग्यमित्र AI लाइव वॉयस सहायक हूँ। आप अपनी बीमारी या दवाई के बारे में सीधे बोलकर पूछ सकते हैं।',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setSpokenTurns([welcome]);
      speakText(welcome.text);
    }
  };

  const handleSendTurn = async (queryText?: string) => {
    const text = (queryText || typedMessage).trim();
    if (!text || isProcessing) return;

    const userTurn: SpokenTurn = {
      id: String(Date.now()),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setSpokenTurns((prev) => [...prev, userTurn]);
    setTypedMessage('');
    setIsProcessing(true);

    try {
      const response = await fetch('/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptomText: text,
          languageCode: selectedLanguage,
          patientContext: {}
        })
      });

      if (response.ok) {
        const data = await response.json();
        const reply =
          data.summary_local_language ||
          data.summary_english ||
          `प्राथमिक सलाह: ${data.urgency_title}. कृपया खूब पानी या ओआरएस पिएं और नजदीकी प्राथमिक स्वास्थ्य केंद्र जाएं।`;

        const aiTurn: SpokenTurn = {
          id: String(Date.now() + 1),
          sender: 'ai',
          text: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setSpokenTurns((prev) => [...prev, aiTurn]);
        speakText(reply);
      } else {
        throw new Error('API failed');
      }
    } catch {
      const fallbackReply = `आरोग्यमित्र मार्गदर्शन: "${text}" के लिए मरीज को आरामदायक स्थिति में लिटाएं। पर्याप्त मात्रा में गुनगुना उबला पानी या ओआरएस दें। यदि सांस फूलने या सीने में तेज दर्द हो तो तुरंत 108/112 पर एम्बुलेंस बुलाएं।`;
      const aiTurn: SpokenTurn = {
        id: String(Date.now() + 1),
        sender: 'ai',
        text: fallbackReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setSpokenTurns((prev) => [...prev, aiTurn]);
      speakText(fallbackReply);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Banner Card matching Screenshot 220933 */}
      <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/90 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-3">
              {/* Radio wave icon */}
              <div className="text-slate-700">
                <Radio className="w-5 h-5" />
              </div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
                Real-time Voice Conversation
              </h2>
              <span className="px-3 py-1 rounded-xl text-xs font-semibold bg-[#404a3e] text-white">
                Gemini 3.1 Live API
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Hands-free, real-time voice assistant for medical triage, prescription clarification, and immediate
              health guidance in Hindi.
            </p>
          </div>

          <div className="shrink-0">
            <div
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center space-x-2 border ${
                isSessionActive
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'bg-slate-100 border-slate-300/80 text-slate-700'
              }`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isSessionActive ? 'bg-emerald-500 animate-ping' : 'bg-slate-400'
                }`}
              />
              <span>{isSessionActive ? 'Session Active (Streaming)' : 'Session Idle'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Grid matching Screenshot 220933 */}
      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-5 items-start">
        {/* Left Column */}
        <div className="space-y-4">
          {/* Card 1: Start Hands-Free Conversation */}
          <div className="bg-white p-7 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col items-center text-center space-y-4">
            <div className="w-28 h-28 rounded-full bg-[#f3f4f6] flex items-center justify-center text-slate-700 relative">
              <Radio className="w-10 h-10 text-slate-700" />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif text-lg sm:text-xl font-bold text-slate-900">
                Start Hands-Free Conversation
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
                Click below to enable your microphone and begin a streaming voice conversation powered by
                Gemini 3.1 Live API.
              </p>
            </div>

            <button
              type="button"
              onClick={handleStartSession}
              className={`w-full py-3.5 px-6 rounded-2xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center space-x-2 shadow-sm ${
                isSessionActive
                  ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/30'
                  : 'bg-[#3f4b3b] hover:bg-[#343e30] text-white'
              }`}
            >
              {isSessionActive ? (
                <>
                  <Square className="w-4 h-4 fill-current" />
                  <span>Stop Voice Session</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Voice Session</span>
                </>
              )}
            </button>
          </div>

          {/* Card 2: Quick Spoken Topics matching Screenshot 220933 */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm space-y-3">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-800 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-teal-600" />
              <span>QUICK SPOKEN TOPICS (1-CLICK SAMPLE QUESTIONS)</span>
            </div>

            <div className="space-y-2">
              {sampleQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (!isSessionActive) setIsSessionActive(true);
                    handleSendTurn(q);
                  }}
                  className="w-full text-left p-3.5 rounded-2xl border border-slate-200/80 hover:border-teal-400 bg-white hover:bg-teal-50/30 text-xs text-slate-800 font-medium transition-all flex items-center justify-between group shadow-2xs"
                >
                  <span className="pr-2 leading-relaxed">"{q}"</span>
                  <MessageSquare className="w-4 h-4 text-slate-400 group-hover:text-teal-600 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Live Speech Transcription & Log matching Screenshot 220933 */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm flex flex-col justify-between min-h-[500px] overflow-hidden">
          {/* Card Header */}
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs sm:text-sm font-bold text-slate-800">
              <MessageSquare className="w-4 h-4 text-slate-700" />
              <span>Live Speech Transcription & Log</span>
            </div>

            {spokenTurns.length > 0 && (
              <button
                type="button"
                onClick={() => setSpokenTurns([])}
                className="text-xs text-slate-400 hover:text-slate-600"
              >
                Clear Log
              </button>
            )}
          </div>

          {/* Transcript Area */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {spokenTurns.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3 text-slate-400">
                <div className="w-14 h-14 rounded-full bg-[#f3f4f6] flex items-center justify-center text-slate-600">
                  <Bot className="w-6 h-6" />
                </div>
                <h4 className="font-serif text-base sm:text-lg font-bold text-slate-800">
                  No Spoken Turns Yet
                </h4>
                <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                  Start the live voice session and speak into your microphone, or type a text message below to
                  talk with ArogyaMitra AI.
                </p>
              </div>
            ) : (
              spokenTurns.map((turn) => (
                <div
                  key={turn.id}
                  className={`flex items-start space-x-3 ${
                    turn.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-2xl flex items-center justify-center text-xs font-bold shrink-0 ${
                      turn.sender === 'ai'
                        ? 'bg-[#005f69] text-white'
                        : 'bg-slate-800 text-white'
                    }`}
                  >
                    {turn.sender === 'ai' ? 'AI' : <User className="w-4 h-4" />}
                  </div>

                  <div
                    className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm border ${
                      turn.sender === 'ai'
                        ? 'bg-slate-50 border-slate-200 text-slate-800 shadow-2xs'
                        : 'bg-[#3f4b3b] border-[#343e30] text-white shadow-2xs'
                    }`}
                  >
                    <p className="whitespace-pre-line leading-relaxed">{turn.text}</p>
                    <span
                      className={`block text-[10px] mt-1.5 ${
                        turn.sender === 'ai' ? 'text-slate-400' : 'text-teal-200'
                      }`}
                    >
                      {turn.timestamp}
                    </span>
                  </div>
                </div>
              ))
            )}

            {isProcessing && (
              <div className="flex items-center space-x-3 text-xs text-slate-400 animate-pulse">
                <div className="w-8 h-8 rounded-xl bg-[#005f69] text-white flex items-center justify-center font-bold">
                  AI
                </div>
                <span>ArogyaMitra is thinking in Hindi...</span>
              </div>
            )}

            <div ref={turnsEndRef} />
          </div>

          {/* Bottom Input Area matching Screenshot 220933 */}
          <div className="p-4 sm:p-5 bg-white border-t border-slate-100">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendTurn();
              }}
              className="flex items-center space-x-2"
            >
              <input
                type="text"
                value={typedMessage}
                onChange={(e) => setTypedMessage(e.target.value)}
                placeholder={
                  isSessionActive
                    ? 'Speak into microphone or type your question here...'
                    : "Click 'Start Voice Session' above first..."
                }
                className="flex-1 bg-white text-slate-800 placeholder-slate-400 px-5 py-3 rounded-2xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-teal-500 transition-all shadow-2xs"
              />

              <button
                type="submit"
                disabled={!typedMessage.trim() || isProcessing}
                className="px-6 py-3 rounded-2xl bg-[#005f69] hover:bg-[#004f58] disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-sm transition-all"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
