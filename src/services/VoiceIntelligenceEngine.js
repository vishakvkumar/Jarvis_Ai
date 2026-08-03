// JARVIS Voice Intelligence Engine with Contextual Command Routing & Wake Word System
import { soundSynth } from './SoundSynth';

class VoiceIntelligenceEngine {
  constructor() {
    this.recognition = null;
    this.synthesis = window.speechSynthesis;
    this.isListening = false;
    this.isActiveMode = true; // Default active state after initial wake
    this.isSpeaking = false;
    
    // Callbacks
    this.onStatusChange = null; // (status, transcript)
    this.onAiQuery = null; // (text)
    this.onCommandDetected = null; // (commandType, payload)
    
    // Global Pending Contextual Action (Solves "Yes, close it" / "No, keep it open" context leak)
    this.pendingActionContext = null; // { type, onConfirm, onCancel, options }

    this.speechVolume = 0; // Simulated or live mic volume for visualizer orb
    this.audioContext = null;
    this.analyser = null;
    this.micStream = null;
  }

  init({ onStatusChange, onAiQuery, onCommandDetected }) {
    this.onStatusChange = onStatusChange;
    this.onAiQuery = onAiQuery;
    this.onCommandDetected = onCommandDetected;

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      console.warn('SpeechRecognition API not available in this browser.');
      return false;
    }

    this.recognition = new SpeechRec();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = 'en-US';

    this.recognition.onstart = () => {
      this.isListening = true;
      this.notifyStatus('listening', 'JARVIS is listening...');
    };

    this.recognition.onend = () => {
      this.isListening = false;
      // Auto restart continuous listening if enabled
      if (this.isActiveMode) {
        try {
          this.recognition.start();
        } catch (e) {
          // ignore restart errors
        }
      } else {
        this.notifyStatus('sleeping', 'Sleeping. Say "Jarvis" to wake.');
      }
    };

    this.recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript.trim().length > 0) {
        this.processVoiceInput(finalTranscript.trim().toLowerCase(), finalTranscript.trim());
      }
    };

    this.setupAudioAnalyser();
    return true;
  }

  setupAudioAnalyser() {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
          this.micStream = stream;
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          this.audioContext = new AudioCtx();
          const source = this.audioContext.createMediaStreamSource(stream);
          this.analyser = this.audioContext.createAnalyser();
          this.analyser.fftSize = 64;
          source.connect(this.analyser);
        }).catch(() => {
          // Audio mic optional fallback
        });
      }
    } catch (e) {
      console.warn('Mic audio context setup optional');
    }
  }

  getAudioFrequencyData() {
    if (this.analyser) {
      const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i];
      }
      return sum / dataArray.length;
    }
    // Fallback volume animation generator if mic unavailable or when TTS speaking
    return this.isSpeaking ? Math.floor(Math.random() * 65 + 35) : Math.floor(Math.random() * 10);
  }

  startListening() {
    if (this.recognition && !this.isListening) {
      try {
        this.isActiveMode = true;
        this.recognition.start();
      } catch (e) {
        // Already running
      }
    }
  }

  stopListening() {
    if (this.recognition && this.isListening) {
      this.isActiveMode = false;
      this.recognition.stop();
    }
  }

  setPendingActionContext(context) {
    // context: { id: 'screenshot_confirm', prompt: 'Close screenshot preview?', onYes: fn, onNo: fn }
    this.pendingActionContext = context;
  }

  clearPendingActionContext() {
    this.pendingActionContext = null;
  }

  // Speak Text using SpeechSynthesis
  speak(text, onComplete) {
    if (!this.synthesis) {
      if (onComplete) onComplete();
      return;
    }

    this.synthesis.cancel(); // Stop ongoing speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 0.95; // JARVIS slightly deeper crisp tone

    const voices = this.synthesis.getVoices();
    // Prefer English UK or Natural Male Voice if available
    const jarvisVoice = voices.find(v => v.name.includes('Google UK English Male') || v.name.includes('David') || v.name.includes('Male') || v.lang.startsWith('en'));
    if (jarvisVoice) {
      utterance.voice = jarvisVoice;
    }

    utterance.onstart = () => {
      this.isSpeaking = true;
      this.notifyStatus('speaking', `JARVIS: "${text}"`);
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      this.notifyStatus('listening', 'JARVIS is listening...');
      if (onComplete) onComplete();
    };

    utterance.onerror = () => {
      this.isSpeaking = false;
      if (onComplete) onComplete();
    };

    this.synthesis.speak(utterance);
  }

  processVoiceInput(lowerText, rawText) {
    console.log('[JARVIS Voice Input]:', rawText);

    // 1. Wake Word Detection ("Jarvis" or "Hey Jarvis")
    if (lowerText.includes('jarvis') || lowerText.includes('hey jarvis') || lowerText.includes('wake up')) {
      soundSynth.playWakeSound();
      this.isActiveMode = true;
      this.speak('Online and ready, sir. How can I assist you?');
      return;
    }

    // 2. Sleep Command ("Okay, thanks", "Go to sleep", "Sleep mode")
    if (lowerText.includes('okay thanks') || lowerText.includes('go to sleep') || lowerText.includes('sleep mode') || lowerText.includes('thank you jarvis')) {
      soundSynth.playSleepSound();
      this.isActiveMode = false;
      this.speak('Standing by, sir.');
      return;
    }

    // CRITICAL: 3. Contextual Pending Confirmation Reply Interception!
    // E.g., "Yes, close it", "No, keep it open", "Confirm", "Cancel", "Dismiss"
    if (this.pendingActionContext) {
      const isYes = lowerText.includes('yes') || lowerText.includes('close it') || lowerText.includes('confirm') || lowerText.includes('save') || lowerText.includes('do it');
      const isNo = lowerText.includes('no') || lowerText.includes('keep it open') || lowerText.includes('cancel') || lowerText.includes('dismiss') || lowerText.includes('dont');

      if (isYes) {
        soundSynth.playBeep(900, 0.1);
        const ctx = this.pendingActionContext;
        this.clearPendingActionContext();
        if (ctx.onYes) ctx.onYes();
        this.speak('Action confirmed.');
        return; // PREVENTS SENDING TO GEMINI AI CHAT!
      } else if (isNo) {
        soundSynth.playBeep(400, 0.1);
        const ctx = this.pendingActionContext;
        this.clearPendingActionContext();
        if (ctx.onNo) ctx.onNo();
        this.speak('Action cancelled.');
        return; // PREVENTS SENDING TO GEMINI AI CHAT!
      }
    }

    // 4. Embedded Direct System Commands
    if (lowerText.includes('read note titles') || lowerText.includes('read notes') || lowerText.includes('read saved notes')) {
      if (this.onCommandDetected) this.onCommandDetected('READ_NOTES');
      return;
    }

    if (lowerText.includes('take screenshot') || lowerText.includes('capture screen') || lowerText.includes('smart screenshot')) {
      if (this.onCommandDetected) this.onCommandDetected('TAKE_SCREENSHOT');
      return;
    }

    if (lowerText.includes('launch vs code') || lowerText.includes('open vs code') || lowerText.includes('open editor')) {
      if (this.onCommandDetected) this.onCommandDetected('LAUNCH_VSCODE');
      return;
    }

    if (lowerText.includes('lock pc') || lowerText.includes('lock system') || lowerText.includes('lock screen')) {
      if (this.onCommandDetected) this.onCommandDetected('LOCK_PC');
      return;
    }

    if (lowerText.includes('search google for') || lowerText.startsWith('search ')) {
      const query = lowerText.replace('search google for', '').replace('search ', '').trim();
      if (query && this.onCommandDetected) {
        this.onCommandDetected('SEARCH_GOOGLE', query);
        return;
      }
    }

    if (lowerText.includes('set reminder') || lowerText.includes('remind me')) {
      if (this.onCommandDetected) this.onCommandDetected('CREATE_REMINDER_VOICE', rawText);
      return;
    }

    // 5. Default: Pass query to Continuous AI Chat (Gemini AI Conversation)
    if (this.onAiQuery && this.isActiveMode) {
      this.onAiQuery(rawText);
    }
  }

  notifyStatus(status, text) {
    if (this.onStatusChange) {
      this.onStatusChange(status, text);
    }
  }
}

export const voiceEngine = new VoiceIntelligenceEngine();
