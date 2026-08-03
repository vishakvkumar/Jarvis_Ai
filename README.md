# 🤖 J.A.R.V.I.S. — Advanced Desktop Intelligence & Neural Voice Assistant

![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Web Speech API](https://img.shields.io/badge/Web_Speech_API-Enabled-8B5CF6?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

An advanced, full-featured desktop AI assistant and control dashboard inspired by Iron Man's **JARVIS**. Built with a clean, high-contrast **Light Neural Brain aesthetic**, **Calibri typography**, real-time system telemetry, global reminder engine, voice intelligence, and contextual desktop automation.

---

## ✨ Key Features

### 🎙️ Voice Intelligence & Dynamic Audio Visualizer
* **Always-Listening Speech Recognition**: Continuously listens for wake commands.
* **Wake Word**: `"Jarvis"` or `"Hey Jarvis"` activates full system readiness.
* **Sleep Command**: `"Okay, thanks"` or `"Go to sleep"` puts JARVIS into passive standing-by mode.
* **Dynamic Audio-Reactive Orb**: HTML5 Canvas particle sphere with rotating synaptic rings that pulse live to microphone audio frequencies and Text-to-Speech playback.
* **Text-To-Speech (TTS)**: Built-in voice synthesizer vocalizing alerts, weather, system status, search results, and note recitations.

---

### 🧠 The Core Challenge Solved: Contextual Voice Reply Router
> *The hardest engineering challenge wasn't building individual features—it was designing the state machine so JARVIS understands contextual replies like **"Yes, close it"** or **"No, keep it open"** without accidentally sending those ambient responses to the Gemini AI conversation.*

JARVIS features a **State-Aware Intent Router**:
1. When a confirmation dialog or action is pending (e.g., Smart Screenshot preview, Alarm dismissal), voice input is intercepted by the pending modal handler.
2. Direct replies (`"Yes"`, `"Close it"`, `"Cancel"`, `"Keep it open"`) immediately trigger the modal action.
3. The utterance is **prevented from being forwarded to the main Gemini AI chat log**, eliminating conversational noise.

---

### 📅 Tasks & Calendar (Full CRUD)
* Full task management with due dates, categories, and priority tags (`High`, `Medium`, `Low`).
* Status filtering (`All`, `Pending`, `Completed`, `High Priority`).
* LocalStorage persistence.

### 📝 Smart Notes with Local Storage & Voice Reader
* Smart note cards with tag filtering, real-time search, and pin-to-top feature.
* **Voice Recitation**: Command `"Read saved note titles"` recites notes sequentially with real-time text-to-speech highlights.

### ⏰ Global Reminder Engine & Sci-Fi Alarm Modal
* Continuous 1-second background ticker evaluating scheduled reminders.
* **Multi-Channel Triggers**:
  1. 🔹 Native Web/Desktop notifications.
  2. 🔹 Fullscreen Animated Alarm Overlay Screen with warning siren Web Audio synth.
  3. 🔹 Hands-free Voice Announcement with voice dismiss (`"Yes, close it"`) or snooze (`"No, keep it open"`).

### ⚡ Windows Automation Suite
* **Auto Google Search**: Searches Google and automatically launches the top result link in a new tab.
* **Smart Screenshot Workflow**: Captures the current workspace using HTML2Canvas and requests hands-free voice confirmation.
* **Instant VS Code Launcher**: Triggers Visual Studio Code executable launch protocol.
* **Secure PC Lock**: Biometric PIN lock screen mode with voice unlock support (`"Jarvis unlock"`).

### 💻 Real-Time System Monitoring
* Live updating telemetry graphs and gauges for:
  * ⚙️ **CPU Usage** & Core load sparkline chart
  * ⚡ **RAM Allocation** & Swap memory load
  * 💾 **Disk Capacity** & Storage breakdown
  * 🔋 **Battery Level** & Live Charging State (`navigator.getBattery()`)
  * 🌐 **Network Latency Ping** (ms) & Download/Upload Speed (Mbps)

### 🌤️ Live Weather Updates
* Integrated with Open-Meteo API (no API key required).
* Search any city globally or auto-detect location with live temperature, humidity, wind speed, and weather icon telemetry.

### 🤖 Continuous AI Chat Interface
* Full conversational console powered by Gemini AI personality formatting, code snippet highlighting, clipboard copy, and voice query dictation.

---

## 🛠️ Tech Stack

* **Frontend**: React 19, Vite 8
* **Styling**: Tailwind CSS v4, Lucide Icons, Custom Light Neural Theme, Calibri Typography
* **Audio & Speech**: Web Speech API (`SpeechRecognition` & `SpeechSynthesis`), Web Audio API (`AudioContext`, `AnalyserNode`)
* **Utilities**: HTML2Canvas (Smart Screenshots), LocalStorage API

---

## 🚀 Quick Start

### Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher)
* [npm](https://www.npmjs.com/)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/jarvis-ai-assistant.git

# Navigate to project directory
cd jarvis-ai-assistant

# Install dependencies
npm install

# Start development server
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 💡 Next Goals & Roadmap

- [ ] **Advanced OS Control**: Deep Electron / Node IPC bridge for direct native Windows API automation.
- [ ] **Long-term Vector Memory**: Persistent vector store for JARVIS long-term user memory recall.
- [ ] **Custom Skill Subroutines**: Plugin architecture to write custom JavaScript automation scripts.

---

### 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
