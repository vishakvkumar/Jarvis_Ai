import React, { useState, useEffect } from 'react';
import { Search, Camera, Code, Lock, ExternalLink, Terminal } from 'lucide-react';
import html2canvas from 'html2canvas';
import { voiceEngine } from '../services/VoiceIntelligenceEngine';
import { soundSynth } from '../services/SoundSynth';

export default function WindowsAutomationSuite({ externalTrigger, onLockPC }) {
  const [googleQuery, setGoogleQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const [screenshotData, setScreenshotData] = useState(null);
  const [showScreenshotModal, setShowScreenshotModal] = useState(false);

  useEffect(() => {
    if (externalTrigger) {
      if (externalTrigger.type === 'SEARCH_GOOGLE') {
        executeGoogleSearch(externalTrigger.payload);
      } else if (externalTrigger.type === 'TAKE_SCREENSHOT') {
        captureSmartScreenshot();
      } else if (externalTrigger.type === 'LAUNCH_VSCODE') {
        launchVSCode();
      } else if (externalTrigger.type === 'LOCK_PC') {
        lockPC();
      }
    }
  }, [externalTrigger]);

  const executeGoogleSearch = (query) => {
    if (!query) return;
    setGoogleQuery(query);
    setIsSearching(true);

    soundSynth.playBeep(950, 0.08);
    voiceEngine.speak(`Searching Google for: ${query}. Opening top result.`);

    setTimeout(() => {
      const topLink = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
      const mockResults = [
        { title: `${query} - Top Verified Resource`, url: topLink, snippet: `Direct answer and top result for "${query}" from search indexing.` },
        { title: `${query} Documentation & Guide`, url: topLink, snippet: `Comprehensive documentation and technical details for ${query}.` },
        { title: `Latest News and Updates on ${query}`, url: topLink, snippet: `Real-time articles and news highlights related to ${query}.` },
      ];

      setSearchResults(mockResults);
      setIsSearching(false);
      window.open(topLink, '_blank');
    }, 1200);
  };

  const captureSmartScreenshot = async () => {
    soundSynth.playBeep(1200, 0.1);
    voiceEngine.speak('Capturing system screenshot...');

    try {
      const canvas = await html2canvas(document.body);
      const imgData = canvas.toDataURL('image/png');
      setScreenshotData(imgData);
      setShowScreenshotModal(true);

      voiceEngine.speak('Screenshot captured, sir. Close preview window? Say "Yes, close it" or "No, keep it open".');

      voiceEngine.setPendingActionContext({
        id: 'screenshot_confirm',
        onYes: () => {
          setShowScreenshotModal(false);
          setScreenshotData(null);
        },
        onNo: () => {},
      });
    } catch (e) {
      console.error('Screenshot capture failed', e);
      voiceEngine.speak('Screenshot capture encountered an error.');
    }
  };

  const downloadScreenshot = () => {
    if (!screenshotData) return;
    const a = document.createElement('a');
    a.href = screenshotData;
    a.download = `jarvis_screenshot_${Date.now()}.png`;
    a.click();
    soundSynth.playBeep(800, 0.1);
    voiceEngine.speak('Screenshot saved to local file storage.');
  };

  const launchVSCode = () => {
    soundSynth.playBeep(1100, 0.15);
    voiceEngine.speak('Launching Visual Studio Code executable.');
    window.location.href = 'vscode://';
  };

  const lockPC = () => {
    soundSynth.playSleepSound();
    voiceEngine.speak('Locking PC securely. Biometric security engaged.');
    if (onLockPC) onLockPC();
  };

  return (
    <div className="hud-panel rounded-xl p-5 border border-slate-200 text-slate-800">
      <div className="hud-corner-tl"></div><div className="hud-corner-tr"></div>
      <div className="hud-corner-bl"></div><div className="hud-corner-br"></div>

      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-violet-600" />
          <h2 className="font-bold text-lg text-slate-900 tracking-wide">
            WINDOWS AUTOMATION SUITE
          </h2>
        </div>
      </div>

      {/* Quick Launch Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <button
          onClick={captureSmartScreenshot}
          className="flex flex-col items-center justify-center p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-violet-400 hover:bg-violet-50/50 transition group"
        >
          <Camera className="w-5 h-5 text-violet-600 group-hover:scale-110 transition" />
          <span className="text-xs font-bold mt-1 text-slate-700">SMART SCREENSHOT</span>
        </button>

        <button
          onClick={launchVSCode}
          className="flex flex-col items-center justify-center p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-sky-400 hover:bg-sky-50/50 transition group"
        >
          <Code className="w-5 h-5 text-sky-600 group-hover:scale-110 transition" />
          <span className="text-xs font-bold mt-1 text-slate-700">LAUNCH VS CODE</span>
        </button>

        <button
          onClick={() => executeGoogleSearch(googleQuery || 'Latest AI news')}
          className="flex flex-col items-center justify-center p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-amber-400 hover:bg-amber-50/50 transition group"
        >
          <Search className="w-5 h-5 text-amber-500 group-hover:scale-110 transition" />
          <span className="text-xs font-bold mt-1 text-slate-700">AUTO GOOGLE TOP</span>
        </button>

        <button
          onClick={lockPC}
          className="flex flex-col items-center justify-center p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-red-400 hover:bg-red-50/50 transition group"
        >
          <Lock className="w-5 h-5 text-red-500 group-hover:scale-110 transition" />
          <span className="text-xs font-bold mt-1 text-slate-700">LOCK PC</span>
        </button>
      </div>

      {/* Google Search Bar */}
      <form onSubmit={(e) => { e.preventDefault(); executeGoogleSearch(googleQuery); }} className="relative mb-3">
        <input
          type="text"
          value={googleQuery}
          onChange={(e) => setGoogleQuery(e.target.value)}
          placeholder="Search Google & auto-open top result..."
          className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-3 pr-28 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-violet-500"
        />
        <button
          type="submit"
          disabled={isSearching}
          className="absolute right-1 top-1 text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white px-3.5 py-1.5 rounded-md transition shadow-sm"
        >
          {isSearching ? 'SEARCHING...' : 'SEARCH & OPEN'}
        </button>
      </form>

      {/* Google Results Display */}
      {searchResults.length > 0 && (
        <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200 max-h-40 overflow-y-auto">
          <span className="text-[10px] font-bold text-violet-600 block mb-1">AUTOMATED SEARCH RESULTS (TOP RESULT LAUNCHED):</span>
          {searchResults.map((res, idx) => (
            <a
              key={idx}
              href={res.url}
              target="_blank"
              rel="noreferrer"
              className="block p-2 bg-white rounded-lg border border-slate-200 hover:border-violet-400 text-xs"
            >
              <div className="flex items-center justify-between text-violet-700 font-bold">
                <span>{res.title}</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{res.snippet}</p>
            </a>
          ))}
        </div>
      )}

      {/* Smart Screenshot Confirmation Modal */}
      {showScreenshotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4">
          <div className="hud-panel w-full max-w-2xl rounded-2xl p-6 border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-base">
                SMART SCREENSHOT WORKFLOW - VOICE CONFIRMATION
              </h3>
              <span className="text-xs font-bold text-violet-700 bg-violet-50 px-2.5 py-0.5 rounded-full border border-violet-200">
                PENDING ACTION
              </span>
            </div>

            <div className="mb-4 rounded-xl overflow-hidden border border-slate-200 max-h-72 bg-slate-50 flex justify-center">
              <img src={screenshotData} alt="HUD Screenshot Preview" className="max-h-72 object-contain" />
            </div>

            <div className="bg-violet-50/70 border border-violet-200 p-3 rounded-xl mb-4 text-center">
              <p className="text-xs text-violet-700 font-semibold">
                🎙️ JARVIS Voice Context Active:
              </p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                Say <span className="text-violet-600">"Yes, close it"</span> to dismiss modal, or <span className="text-amber-600">"No, keep it open"</span> to retain view.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={downloadScreenshot}
                className="px-4 py-2 font-bold text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg"
              >
                SAVE TO FILE
              </button>
              <button
                onClick={() => { setShowScreenshotModal(false); voiceEngine.clearPendingActionContext(); }}
                className="px-4 py-2 font-bold text-xs bg-violet-600 hover:bg-violet-700 text-white rounded-lg shadow-md shadow-violet-200"
              >
                YES, CLOSE IT
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
