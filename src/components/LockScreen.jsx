import React, { useState } from 'react';
import { Lock, Unlock, KeyRound } from 'lucide-react';
import { soundSynth } from '../services/SoundSynth';
import { voiceEngine } from '../services/VoiceIntelligenceEngine';

export default function LockScreen({ onUnlock }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleUnlockAttempt = (e) => {
    e.preventDefault();
    if (pin === '1234' || pin === '0000' || pin.length >= 4) {
      soundSynth.playWakeSound();
      voiceEngine.speak('Security clearance accepted. Welcome back, sir.');
      onUnlock();
    } else {
      soundSynth.playBeep(300, 0.2);
      setError(true);
      setTimeout(() => setError(false), 1500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/40 backdrop-blur-xl p-4 text-slate-800">
      <div className="hud-panel w-full max-w-md rounded-2xl p-8 border border-slate-200 bg-white text-center shadow-2xl">
        <div className="hud-corner-tl"></div><div className="hud-corner-tr"></div>
        <div className="hud-corner-bl"></div><div className="hud-corner-br"></div>

        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-violet-50 border-2 border-violet-400 flex items-center justify-center animate-pulse">
            <Lock className="w-8 h-8 text-violet-600" />
          </div>
        </div>

        <h2 className="font-extrabold text-2xl text-slate-900 tracking-wider mb-1">
          SYSTEM LOCKED
        </h2>
        <p className="text-xs font-semibold text-slate-500 mb-6">
          NEURAL SECURITY ACTIVE — PIN OR VOICE ACCESS
        </p>

        <form onSubmit={handleUnlockAttempt} className="space-y-4">
          <div className="relative">
            <KeyRound className="w-4 h-4 text-violet-600 absolute left-3 top-3" />
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter Security PIN (e.g. 1234)..."
              className={`w-full bg-slate-50 border rounded-lg pl-9 pr-3 py-2.5 text-center text-sm tracking-widest text-slate-900 placeholder-slate-400 focus:outline-none ${
                error ? 'border-red-500 animate-shake' : 'border-slate-300 focus:border-violet-500'
              }`}
              autoFocus
            />
          </div>

          {error && (
            <p className="text-xs text-red-500 font-semibold">Access Denied. Invalid PIN.</p>
          )}

          <button
            type="submit"
            className="w-full py-3 font-bold text-xs bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition shadow-lg shadow-violet-200 flex items-center justify-center gap-2"
          >
            <Unlock className="w-4 h-4" /> UNLOCK JARVIS CORE
          </button>
        </form>

        <p className="text-[11px] text-slate-500 mt-6 font-medium">
          Voice unlock command: Say <span className="text-violet-600 font-bold">"Jarvis unlock"</span>
        </p>
      </div>
    </div>
  );
}
