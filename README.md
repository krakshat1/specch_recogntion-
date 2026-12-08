# 🎙️ Voice Writer — Speak Any Language, Write Polished English

> **For people who cannot speak English well but need to write in English.**  
> Speak in your language → auto-translate → grammar-corrected → research-paper quality English. No typing.

[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen)]()
[![Languages](https://img.shields.io/badge/languages-46%2B-blue)]()
[![No API Key](https://img.shields.io/badge/api%20key-not%20required-green)]()
[![Embeddable](https://img.shields.io/badge/embeddable-yes-purple)]()

---

## ✨ Features

| Feature | Detail |
|---------|--------|
| 🌐 46+ Language Input | Hindi, Arabic, Spanish, Chinese, French and more |
| 🔄 Auto Translation | Non-English speech → English via MyMemory API (free, no key) |
| ✨ Polished Mode | Grammar correction via LanguageTool + contraction expansion |
| 🎓 Academic Mode | Formal vocabulary, transition phrases, research-paper style |
| 🎤 Raw Mode | Exact transcript — no changes |
| 📋 Copy / Download | Export as `.txt` file |
| ⌨️ Shortcuts | `Space` = toggle mic, `Esc` = stop |
| 🔌 Embeddable Widget | Drop 2 lines of code into any website |

---

## 🏗️ Architecture

```
Browser (Chrome / Edge)
│
├── Web Speech API  ──────────────────────────────► Raw transcript
│      ↓ (continuous, interim results)
├── Translator (translator.js)
│      └── MyMemory API  ──────────────────────► English text
│
├── Polisher (polisher.js)
│      ├── Contraction expansion
│      ├── Capitalization & punctuation
│      ├── LanguageTool API  ───────────────────► Grammar fixes
│      └── [Academic] Formal vocab + transitions
│
└── App (app.js)
       ├── Promise queue (no race conditions)
       ├── Three output modes
       └── Copy / Download / Word count
```

**100% client-side.** No backend required. The app runs entirely in the browser.

---

## 🚀 Quick Start

### Option 1 — Open directly in browser

```bash
git clone https://github.com/krakshat1/specch_recogntion-.git
cd specch_recogntion-
# Open index.html in Chrome or Edge
```

> **Requires Chrome or Edge** — the Web Speech API is not supported in Firefox or Safari.

### Option 2 — Serve locally (for CORS-free API calls)

```bash
# Python 3
python -m http.server 8080
# then open http://localhost:8080
```

---

## 🔌 Embeddable Widget

Add Voice Writer to **any website** in 2 lines:

```html
<!-- Optional config -->
<script>
  window.VoiceWriterConfig = {
    position:    'right',       // 'left' | 'right'
    defaultLang: 'hi-IN',       // pre-select Hindi
    defaultMode: 'academic',    // 'raw' | 'polished' | 'academic'
    accentColor: '#6366f1',     // button color (hex)
  };
</script>

<!-- Drop this where your </body> tag is -->
<script src="https://yoursite.com/static/widget/voice-writer-widget.js"></script>
```

**Widget features:**
- Floating mic button (bottom-right or left)
- Slide-up panel with language selector + mode switcher
- Real-time interim results while speaking
- Copy to clipboard
- Zero dependencies — pure vanilla JS, ~6 KB

---

## 📁 Project Structure

```
speech_recognition_app/
├── index.html                        # Main application page
├── static/
│   ├── css/
│   │   └── style.css                 # Full responsive UI with animations
│   ├── js/
│   │   ├── languages.js              # 46-language definitions + helpers
│   │   ├── translator.js             # MyMemory API translation module
│   │   ├── polisher.js               # Grammar correction + formal writing
│   │   └── app.js                    # Main app logic + speech recognition
│   └── widget/
│       └── voice-writer-widget.js    # Self-contained embeddable widget
└── speech_recognition.ipynb          # Original notebook (reference only)
```

---

## 🌐 Supported Languages (sample)

| Language | Code | | Language | Code |
|----------|------|-|----------|------|
| Hindi | `hi-IN` | | Arabic | `ar-SA` |
| Spanish | `es-ES` | | French | `fr-FR` |
| German | `de-DE` | | Portuguese | `pt-BR` |
| Russian | `ru-RU` | | Chinese | `zh-CN` |
| Japanese | `ja-JP` | | Korean | `ko-KR` |
| Italian | `it-IT` | | Turkish | `tr-TR` |
| Bengali | `bn-BD` | | Urdu | `ur-PK` |
| Tamil | `ta-IN` | | Telugu | `te-IN` |

[Full list of 46 languages in `static/js/languages.js`]

---

## ⚙️ Output Modes

### 🎤 Raw
Exact transcript. No changes. Useful for quick notes and quotes.

### ✨ Polished
1. Expand contractions (`can't` → `cannot`)
2. Fix capitalization and add missing punctuation
3. Grammar correction via LanguageTool API
4. Result: natural, fluent English

### 🎓 Academic
Everything in Polished, plus:
1. Formal vocabulary substitution (`gonna` → `going to`, `use` → `utilize`)
2. Academic transition phrases (`Furthermore, `, `Moreover, `, `Consequently, `)
3. Result: research-paper quality formal prose

---

## 🧠 Technical Highlights (Interview Points)

| Concept | Implementation |
|---------|---------------|
| **Browser Speech API** | `SpeechRecognition` with `continuous: true`, `interimResults: true` |
| **Race condition prevention** | Promise queue — `processingQueue = processingQueue.then(async () => {...})` |
| **Free translation** | MyMemory API — no API key, 50+ languages, BCP-47 → ISO-639 mapping |
| **Grammar correction** | LanguageTool public REST API, reverse-index replacement to preserve offsets |
| **NLP pipeline** | Contraction expand → capitalize → punctuate → grammar → formal vocab → transitions |
| **Zero-dependency widget** | IIFE pattern, no external libs, `Object.assign` polyfill-safe config |
| **CSS architecture** | Custom properties, responsive grid, keyframe animations, no framework |

---

## 🛠️ APIs Used

| API | Purpose | Cost | Key Required |
|-----|---------|------|--------------|
| [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) | Speech-to-text | Free | No |
| [MyMemory](https://mymemory.translated.net/doc/spec.php) | Translation | Free (5000 words/day) | No |
| [LanguageTool](https://languagetool.org/http-api/) | Grammar check | Free (20 req/min) | No |

---

## 🔧 Configuration

The widget accepts these config options:

```js
window.VoiceWriterConfig = {
  position:    'right',      // widget position: 'left' | 'right'
  defaultLang: 'en-US',      // BCP-47 language code
  defaultMode: 'polished',   // 'raw' | 'polished' | 'academic'
  accentColor: '#6366f1',    // hex color for button/header
  buttonSize:  '56px',       // FAB button size
  zIndex:      99999,        // CSS z-index
};
```

---

## 📌 Browser Support

| Browser | Support |
|---------|---------|
| Chrome 25+ | ✅ Full |
| Edge 79+ | ✅ Full |
| Firefox | ❌ Web Speech API not supported |
| Safari | ⚠️ Limited (iOS 14.5+ experimental) |

---

## 👨‍💻 Author

**Akshat Jha** — AI Engineer  
[GitHub: krakshat1](https://github.com/krakshat1)
