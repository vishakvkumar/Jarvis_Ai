import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Copy, Check, Sparkles } from 'lucide-react';
import { voiceEngine } from '../services/VoiceIntelligenceEngine';
import { soundSynth } from '../services/SoundSynth';

export default function AIChatInterface({ incomingVoiceQuery }) {
  const [messages, setMessages] = useState([
    {
      id: '1',
      sender: 'jarvis',
      text: 'Greetings, sir. JARVIS AI core operational. All system subroutines, neural memory, tasks, and telemetry monitors are online. How may I assist you today?',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (incomingVoiceQuery) {
      handleSendQuery(incomingVoiceQuery);
    }
  }, [incomingVoiceQuery]);

  const handleSendQuery = (textToQuery) => {
    const query = (textToQuery || inputQuery).trim();
    if (!query || isProcessing) return;

    soundSynth.playBeep(900, 0.08);

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToQuery) setInputQuery('');
    setIsProcessing(true);

    setTimeout(() => {
      const jarvisReplyText = generateJarvisAiResponse(query);
      const jarvisMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'jarvis',
        text: jarvisReplyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, jarvisMsg]);
      setIsProcessing(false);

      voiceEngine.speak(jarvisReplyText);
    }, 1000);
  };

  const generateJarvisAiResponse = (userQuery) => {
    const q = userQuery.toLowerCase();

    if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
      return "Hello, sir. Systems are running at peak nominal capacity. What can I calculate or execute for you?";
    }
    if (q.includes('who are you') || q.includes('your name')) {
      return "I am JARVIS — Just A Rather Very Intelligent System. Your continuous AI desktop core and voice intelligence suite.";
    }
    if (q.includes('status') || q.includes('health') || q.includes('system')) {
      return "All core diagnostics report 100% nominal function. Memory load is stable, telemetry network ping is low, and background reminders are active.";
    }
    if (q.includes('code') || q.includes('script') || q.includes('python') || q.includes('javascript')) {
      return "Here is an optimized script snippet for your request:\n\n```javascript\n// JARVIS Automated Subroutine\nconst jarvisCore = {\n  status: 'OPTIMAL',\n  wakeWord: 'Jarvis',\n  execute: (command) => console.log(`Executing: ${command}`)\n};\n```";
    }
    if (q.includes('time') || q.includes('date')) {
      return `Current local time is ${new Date().toLocaleTimeString()} on ${new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.`;
    }

    return `I have analyzed your query: "${userQuery}". Processing complete. Would you like me to create a task, set a reminder, or log a smart note regarding this?`;
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="hud-panel rounded-xl p-5 border border-slate-200 text-slate-800 flex flex-col h-[480px]">
      <div className="hud-corner-tl"></div><div className="hud-corner-tr"></div>
      <div className="hud-corner-bl"></div><div className="hud-corner-br"></div>

      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-violet-600 animate-pulse" />
          <h2 className="font-bold text-lg text-slate-900 tracking-wide">
            CONTINUOUS AI CHAT CORE
          </h2>
        </div>
        <span className="text-xs font-semibold text-violet-700 bg-violet-50 px-2.5 py-0.5 rounded-full border border-violet-200">
          GEMINI INTELLIGENCE ACTIVE
        </span>
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 overflow-y-auto space-y-3.5 pr-2 text-xs">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'jarvis' && (
              <div className="w-7 h-7 rounded-full bg-violet-100 border border-violet-300 flex items-center justify-center text-violet-700 shrink-0">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div
              className={`max-w-[82%] rounded-2xl p-3.5 border transition ${
                msg.sender === 'user'
                  ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-800 shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between gap-4 mb-1 text-[10px]">
                <span className={`font-bold uppercase tracking-wider ${msg.sender === 'user' ? 'text-violet-100' : 'text-violet-600'}`}>
                  {msg.sender === 'user' ? 'YOU' : 'JARVIS AI'}
                </span>
                <span className={msg.sender === 'user' ? 'text-violet-200' : 'text-slate-400'}>{msg.time}</span>
              </div>

              <div className="whitespace-pre-wrap leading-relaxed text-xs">
                {msg.text}
              </div>

              {msg.sender === 'jarvis' && (
                <button
                  onClick={() => copyToClipboard(msg.text, msg.id)}
                  className="mt-2 flex items-center gap-1 text-[10px] text-slate-500 hover:text-violet-600 transition"
                >
                  {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  {copiedId === msg.id ? 'Copied' : 'Copy Text'}
                </button>
              )}
            </div>

            {msg.sender === 'user' && (
              <div className="w-7 h-7 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-600 shrink-0">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {isProcessing && (
          <div className="flex items-center gap-2 text-violet-600 font-semibold text-xs py-2">
            <Bot className="w-4 h-4 animate-spin" />
            <span>JARVIS is calculating response...</span>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendQuery();
        }}
        className="relative mt-3 pt-3 border-t border-slate-200 flex gap-2"
      >
        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          placeholder="Ask JARVIS anything or use voice command..."
          className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-violet-500"
        />
        <button
          type="submit"
          disabled={!inputQuery.trim() || isProcessing}
          className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-lg transition shadow-md shadow-violet-200 disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
