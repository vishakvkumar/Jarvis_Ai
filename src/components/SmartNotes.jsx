import React, { useState, useEffect } from 'react';
import { FileText, Volume2, Plus, Search, Trash2, Edit3, Pin } from 'lucide-react';
import { voiceEngine } from '../services/VoiceIntelligenceEngine';
import { soundSynth } from '../services/SoundSynth';

export default function SmartNotes({ externalReadNotesTrigger }) {
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem('jarvis_notes');
    return saved ? JSON.parse(saved) : [
      { id: '1', title: 'JARVIS Voice Protocols', content: 'Wake word detection active on "Jarvis". Sleep mode command "Okay, thanks". Contextual replies "Yes close it" route directly to confirmation handlers.', pinned: true, tag: 'Voice' },
      { id: '2', title: 'Neural Hardware Diagnostic', content: 'GPU memory allocations operating at optimal efficiency. Thermal sensors reporting nominal 42°C.', pinned: false, tag: 'Hardware' },
      { id: '3', title: 'Desktop Automation Rules', content: 'Google auto-open search result enabled. Smart screenshot confirms before save or close.', pinned: false, tag: 'Automation' },
    ];
  });

  const [search, setSearch] = useState('');
  const [activeReadingId, setActiveReadingId] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [editingNote, setEditingNote] = useState(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tag, setTag] = useState('General');

  useEffect(() => {
    localStorage.setItem('jarvis_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    if (externalReadNotesTrigger) {
      readNotesAloud();
    }
  }, [externalReadNotesTrigger]);

  const readNotesAloud = () => {
    if (notes.length === 0) {
      voiceEngine.speak('You have no saved notes, sir.');
      return;
    }

    soundSynth.playBeep(700, 0.1);
    const titlesList = notes.map((n, idx) => `Note ${idx + 1}: ${n.title}`).join('. ');
    voiceEngine.speak(`Reciting saved note titles: ${titlesList}`);
  };

  const handleSaveNote = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingNote) {
      setNotes(notes.map(n => n.id === editingNote.id ? { ...n, title, content, tag } : n));
    } else {
      const newNote = {
        id: Date.now().toString(),
        title,
        content,
        tag,
        pinned: false,
      };
      setNotes([newNote, ...notes]);
    }
    closeEditor();
  };

  const togglePin = (id) => {
    setNotes(notes.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n));
  };

  const deleteNote = (id) => {
    setNotes(notes.filter(n => n.id !== id));
  };

  const openEditor = (note = null) => {
    if (note) {
      setEditingNote(note);
      setTitle(note.title);
      setContent(note.content);
      setTag(note.tag || 'General');
    } else {
      setEditingNote(null);
      setTitle('');
      setContent('');
      setTag('General');
    }
    setShowEditor(true);
  };

  const closeEditor = () => {
    setShowEditor(false);
    setEditingNote(null);
    setTitle('');
    setContent('');
    setTag('General');
  };

  const filteredNotes = notes.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.content.toLowerCase().includes(search.toLowerCase()) ||
    n.tag.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="hud-panel rounded-xl p-5 border border-slate-200 text-slate-800">
      <div className="hud-corner-tl"></div><div className="hud-corner-tr"></div>
      <div className="hud-corner-bl"></div><div className="hud-corner-br"></div>

      {/* Header */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-violet-600" />
          <h2 className="font-bold text-lg text-slate-900 tracking-wide">
            SMART NOTES
          </h2>
          <span className="text-xs font-semibold bg-violet-50 text-violet-700 px-2.5 py-0.5 rounded-full border border-violet-200">
            {notes.length} SAVED
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={readNotesAloud}
            className="flex items-center gap-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg transition border border-slate-300"
            title="Read saved note titles aloud using Text-to-Speech"
          >
            <Volume2 className="w-4 h-4 text-violet-600 animate-pulse" /> READ ALOUD
          </button>
          <button
            onClick={() => openEditor()}
            className="flex items-center gap-1 text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white px-3 py-1.5 rounded-lg transition shadow-md shadow-violet-200"
          >
            <Plus className="w-4 h-4" /> NEW NOTE
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative mb-4">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notes by keyword or tag..."
          className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-violet-500"
        />
      </div>

      {/* Notes List */}
      <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
        {filteredNotes.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs">
            No smart notes found.
          </div>
        ) : (
          filteredNotes.map(note => (
            <div
              key={note.id}
              className={`p-4 rounded-xl border transition ${
                activeReadingId === note.id
                  ? 'bg-violet-50 border-violet-400 shadow-md'
                  : note.pinned
                  ? 'bg-amber-50/70 border-amber-300/80 shadow-sm'
                  : 'bg-white border-slate-200 shadow-sm hover:border-violet-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-slate-900">
                    {note.title}
                  </h3>
                  <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full border border-slate-200">
                    {note.tag}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => togglePin(note.id)}
                    className={`p-1 transition ${note.pinned ? 'text-amber-500' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => openEditor(note)}
                    className="p-1 text-slate-400 hover:text-violet-600 transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteNote(note.id)}
                    className="p-1 text-slate-400 hover:text-red-600 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                {note.content}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Editor Modal */}
      {showEditor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="hud-panel w-full max-w-lg rounded-2xl p-6 border border-slate-200 bg-white shadow-2xl">
            <h3 className="font-bold text-slate-900 text-lg mb-4">
              {editingNote ? 'EDIT NOTE' : 'NEW SMART NOTE'}
            </h3>
            <form onSubmit={handleSaveNote} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Note title..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-violet-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Tag / Category</label>
                <input
                  type="text"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  placeholder="e.g. AI, System, Voice"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Note Content</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={5}
                  placeholder="Write smart note details..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-violet-500 resize-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="px-4 py-2 text-xs font-bold bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white rounded-lg shadow-md shadow-violet-200"
                >
                  SAVE NOTE
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
