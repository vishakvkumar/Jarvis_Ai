import React, { useState, useEffect } from 'react';
import { voiceEngine } from './services/VoiceIntelligenceEngine';
import { soundSynth } from './services/SoundSynth';

import JarvisOrb from './components/JarvisOrb';
import SystemMonitor from './components/SystemMonitor';
import TaskManager from './components/TaskManager';
import SmartNotes from './components/SmartNotes';
import ReminderEngine from './components/ReminderEngine';
import WeatherWidget from './components/WeatherWidget';
import WindowsAutomationSuite from './components/WindowsAutomationSuite';
import AIChatInterface from './components/AIChatInterface';
import LockScreen from './components/LockScreen';

import { Brain, Mic, MicOff, Volume2, VolumeX, Lock, Activity } from 'lucide-react';

export default function App() {
  const [voiceStatus, setVoiceStatus] = useState('Initializing JARVIS...');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSleeping, setIsSleeping] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isLocked, setIsLocked] = useState(false);

  const [aiQuery, setAiQuery] = useState('');
  const [automationTrigger, setAutomationTrigger] = useState(null);
  const [readNotesTrigger, setReadNotesTrigger] = useState(0);
  const [voiceReminderText, setVoiceReminderText] = useState('');

  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const initialized = voiceEngine.init({
      onStatusChange: (status, text) => {
        setVoiceStatus(text);
        setIsListening(status === 'listening');
        setIsSpeaking(status === 'speaking');
        setIsSleeping(status === 'sleeping');
      },
      onAiQuery: (text) => {
        setAiQuery(text);
      },
      onCommandDetected: (commandType, payload) => {
        soundSynth.playBeep(900, 0.1);

        if (commandType === 'READ_NOTES') {
          setReadNotesTrigger(prev => prev + 1);
        } else if (commandType === 'CREATE_REMINDER_VOICE') {
          setVoiceReminderText(payload);
        } else if (['SEARCH_GOOGLE', 'TAKE_SCREENSHOT', 'LAUNCH_VSCODE', 'LOCK_PC'].includes(commandType)) {
          setAutomationTrigger({ type: commandType, payload });
          if (commandType === 'LOCK_PC') {
            setIsLocked(true);
          }
        }
      },
    });

    if (initialized) {
      voiceEngine.startListening();
    }
  }, []);

  const toggleMic = () => {
    if (isListening) {
      voiceEngine.stopListening();
      soundSynth.playSleepSound();
    } else {
      voiceEngine.startListening();
      soundSynth.playWakeSound();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-violet-500 selection:text-white pb-16 font-sans">
      {/* 🔒 Sci-Fi Lock Screen Overlay */}
      {isLocked && <LockScreen onUnlock={() => setIsLocked(false)} />}

      {/* Top Header Bar */}
      <header className="hud-panel border-b border-slate-200 px-6 py-4 sticky top-0 z-40 bg-white/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-50 border border-violet-300 flex items-center justify-center shadow-md shadow-violet-100">
              <Brain className="w-6 h-6 text-violet-600 animate-pulse" />
            </div>
            <div>
              <h1 className="font-extrabold text-2xl text-slate-900 tracking-wider">
                J.A.R.V.I.S.
              </h1>
              <span className="text-[11px] font-semibold text-violet-600 tracking-widest block uppercase">
                NEURAL DESKTOP INTELLIGENCE
              </span>
            </div>
          </div>

          {/* Time & System Quick Badges */}
          <div className="hidden md:flex items-center gap-4 text-xs">
            <div className="bg-slate-100 border border-slate-200 px-3.5 py-2 rounded-lg flex items-center gap-2 text-slate-700 shadow-inner">
              <Activity className="w-4 h-4 text-violet-600 animate-spin" />
              <span className="font-bold">{currentTime}</span>
            </div>

            <div className="bg-violet-50 border border-violet-200 px-3.5 py-2 rounded-lg text-slate-700">
              WAKE WORD: <span className="text-violet-700 font-bold">"JARVIS"</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleMic}
              className={`p-2.5 rounded-lg border text-xs font-bold flex items-center gap-2 transition ${
                isListening
                  ? 'bg-violet-600 text-white border-violet-600 shadow-md shadow-violet-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
              }`}
              title={isListening ? 'Mute Speech Listener' : 'Enable Speech Listener'}
            >
              {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              <span className="hidden sm:inline">{isListening ? 'LISTENING' : 'MUTED'}</span>
            </button>

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2.5 bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200 rounded-lg transition"
              title="Toggle Sound Effects"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-violet-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>

            <button
              onClick={() => setIsLocked(true)}
              className="p-2.5 bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 rounded-lg transition"
              title="Lock PC Screen"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Top Row: System Telemetry | Dynamic Central Orb | Live Weather */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* System Telemetry */}
          <div className="md:col-span-1">
            <SystemMonitor />
          </div>

          {/* Central JARVIS Dynamic Orb Visualizer */}
          <div className="md:col-span-1 hud-panel rounded-xl p-4 border border-slate-200 flex items-center justify-center bg-white/90">
            <JarvisOrb
              statusText={voiceStatus}
              isListening={isListening}
              isSpeaking={isSpeaking}
              isSleeping={isSleeping}
            />
          </div>

          {/* Live Weather Widget */}
          <div className="md:col-span-1">
            <WeatherWidget />
          </div>
        </div>

        {/* Middle Row: Windows Automation Suite */}
        <div className="w-full">
          <WindowsAutomationSuite
            externalTrigger={automationTrigger}
            onLockPC={() => setIsLocked(true)}
          />
        </div>

        {/* Bottom Main Content Grid: AI Chat Core | Tasks, Notes & Reminders */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Continuous AI Chat & Global Reminders */}
          <div className="space-y-8">
            <AIChatInterface incomingVoiceQuery={aiQuery} />
            <ReminderEngine externalCreateReminderText={voiceReminderText} />
          </div>

          {/* Right Column: Tasks & Calendar + Smart Notes */}
          <div className="space-y-8">
            <TaskManager />
            <SmartNotes externalReadNotesTrigger={readNotesTrigger} />
          </div>
        </div>
      </main>
    </div>
  );
}
