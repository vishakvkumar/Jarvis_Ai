import React, { useState, useEffect, useRef } from 'react';
import { Bell, Clock, Plus, Trash2, ShieldAlert } from 'lucide-react';
import { voiceEngine } from '../services/VoiceIntelligenceEngine';
import { soundSynth } from '../services/SoundSynth';

export default function ReminderEngine({ externalCreateReminderText }) {
  const [reminders, setReminders] = useState(() => {
    const saved = localStorage.getItem('jarvis_reminders');
    return saved ? JSON.parse(saved) : [
      { id: '1', title: 'System Security Calibration', time: new Date(Date.now() + 180000).toISOString(), triggered: false },
      { id: '2', title: 'Neural Memory Indexing', time: new Date(Date.now() + 600000).toISOString(), triggered: false },
    ];
  });

  const [activeAlarm, setActiveAlarm] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [minutes, setMinutes] = useState('5');

  const tickerRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('jarvis_reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    if (externalCreateReminderText) {
      const matchMinutes = externalCreateReminderText.match(/(\d+)\s*(minute|min|second|sec)/i);
      let durationMs = 60000;
      if (matchMinutes) {
        const num = parseInt(matchMinutes[1], 10);
        if (matchMinutes[2].toLowerCase().startsWith('sec')) {
          durationMs = num * 1000;
        } else {
          durationMs = num * 60000;
        }
      }
      const reminderTitle = externalCreateReminderText.replace(/remind me|set reminder|to /gi, '').trim() || 'Voice Reminder';

      const newRem = {
        id: Date.now().toString(),
        title: reminderTitle,
        time: new Date(Date.now() + durationMs).toISOString(),
        triggered: false,
      };

      setReminders(prev => [newRem, ...prev]);
      voiceEngine.speak(`Reminder scheduled: ${reminderTitle}`);
    }
  }, [externalCreateReminderText]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    tickerRef.current = setInterval(() => {
      const now = new Date();
      reminders.forEach(rem => {
        if (!rem.triggered && new Date(rem.time) <= now) {
          triggerAlarm(rem);
        }
      });
    }, 1000);

    return () => {
      if (tickerRef.current) clearInterval(tickerRef.current);
    };
  }, [reminders]);

  const triggerAlarm = (reminder) => {
    setReminders(prev => prev.map(r => r.id === reminder.id ? { ...r, triggered: true } : r));

    setActiveAlarm(reminder);
    soundSynth.playAlarmSiren();

    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('🚨 JARVIS REMINDER ALERT', {
        body: reminder.title,
        icon: '/favicon.ico',
      });
    }

    voiceEngine.speak(`Attention sir! Reminder alert: ${reminder.title}`);

    voiceEngine.setPendingActionContext({
      id: 'alarm_dismiss',
      onYes: () => dismissAlarm(),
      onNo: () => snoozeAlarm(5),
    });
  };

  const dismissAlarm = () => {
    setActiveAlarm(null);
    voiceEngine.clearPendingActionContext();
    voiceEngine.speak('Alarm dismissed, sir.');
  };

  const snoozeAlarm = (extraMinutes = 5) => {
    if (!activeAlarm) return;
    const snoozedTime = new Date(Date.now() + extraMinutes * 60000).toISOString();
    const updatedTitle = `${activeAlarm.title} (Snoozed)`;

    setReminders(prev => prev.map(r => r.id === activeAlarm.id ? { ...r, time: snoozedTime, triggered: false, title: updatedTitle } : r));
    setActiveAlarm(null);
    voiceEngine.clearPendingActionContext();
    voiceEngine.speak(`Reminder snoozed for ${extraMinutes} minutes.`);
  };

  const handleAddReminder = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const ms = parseFloat(minutes) * 60000;
    const newRem = {
      id: Date.now().toString(),
      title,
      time: new Date(Date.now() + ms).toISOString(),
      triggered: false,
    };

    setReminders([newRem, ...reminders]);
    setShowAddModal(false);
    setTitle('');
    setMinutes('5');
    voiceEngine.speak(`Reminder set for ${minutes} minutes from now.`);
  };

  const deleteReminder = (id) => {
    setReminders(reminders.filter(r => r.id !== id));
  };

  return (
    <div className="hud-panel rounded-xl p-5 border border-slate-200 text-slate-800">
      <div className="hud-corner-tl"></div><div className="hud-corner-tr"></div>
      <div className="hud-corner-bl"></div><div className="hud-corner-br"></div>

      {/* Header */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-amber-500 animate-pulse" />
          <h2 className="font-bold text-lg text-slate-900 tracking-wide">
            GLOBAL REMINDERS
          </h2>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg transition shadow-md shadow-amber-200"
        >
          <Plus className="w-4 h-4" /> SET REMINDER
        </button>
      </div>

      {/* Active Reminders List */}
      <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
        {reminders.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-xs">
            No active scheduled reminders.
          </div>
        ) : (
          reminders.map(rem => {
            const timeFormatted = new Date(rem.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

            return (
              <div
                key={rem.id}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition ${
                  rem.triggered
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-white border-slate-200 shadow-sm hover:border-amber-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Clock className={`w-4 h-4 ${rem.triggered ? 'text-red-500' : 'text-amber-500'}`} />
                  <div>
                    <p className="text-xs font-bold">{rem.title}</p>
                    <span className="text-[10px] font-mono text-slate-500">
                      Target Time: {timeFormatted} {rem.triggered ? '(Triggered)' : ''}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => deleteReminder(rem.id)}
                  className="p-1 text-slate-400 hover:text-red-600 transition"
                  title="Remove reminder"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Add Reminder Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="hud-panel w-full max-w-sm rounded-2xl p-6 border border-slate-200 bg-white shadow-2xl">
            <h3 className="font-bold text-amber-600 text-lg mb-4">
              SET GLOBAL REMINDER
            </h3>
            <form onSubmit={handleAddReminder} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Reminder Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. System Security Audit..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Trigger In (Minutes)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-bold bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white rounded-lg shadow-md shadow-amber-200"
                >
                  SET ALARM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🔹 Animated Sci-Fi Alarm Screen Overlay */}
      {activeAlarm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-red-900/40 backdrop-blur-md p-4">
          <div className="hud-panel w-full max-w-lg rounded-2xl p-8 border-2 border-red-500 bg-white text-center shadow-2xl">
            <div className="flex justify-center mb-4">
              <ShieldAlert className="w-16 h-16 text-red-600 animate-bounce" />
            </div>

            <h2 className="font-bold text-2xl text-red-600 tracking-wider mb-2">
              CRITICAL REMINDER ALERT
            </h2>

            <div className="bg-red-50 border border-red-200 rounded-xl p-4 my-6">
              <p className="text-xl text-slate-900 font-bold mb-1">
                {activeAlarm.title}
              </p>
              <span className="text-xs font-mono text-red-600">
                Triggered at {new Date().toLocaleTimeString()}
              </span>
            </div>

            <p className="text-xs text-slate-600 mb-6">
              Voice Command Enabled: Say <span className="text-violet-600 font-bold">"Yes, close it"</span> to dismiss or <span className="text-amber-600 font-bold">"No, keep it open"</span> to snooze.
            </p>

            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => snoozeAlarm(5)}
                className="px-6 py-3 font-bold text-xs bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition shadow-lg shadow-amber-200"
              >
                SNOOZE 5 MINS
              </button>
              <button
                onClick={dismissAlarm}
                className="px-6 py-3 font-bold text-xs bg-red-600 hover:bg-red-700 text-white rounded-lg transition shadow-lg shadow-red-200"
              >
                DISMISS ALARM
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
