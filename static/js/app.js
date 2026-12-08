// ── Voice Writer — Main Application ──────────────────────────────────────────

const App = (() => {
  'use strict';

  // ── State ──────────────────────────────────────────────────────────────────
  let recognition = null;
  let isRecording = false;
  let currentLang = 'en-US';
  let outputMode = 'polished'; // 'raw' | 'polished' | 'academic'
  let rawBuffer = '';         // accumulated raw transcript
  let finalBuffer = '';       // committed final segments
  let processingQueue = Promise.resolve();

  // ── DOM refs (populated on init) ──────────────────────────────────────────
  let els = {};

  // ── Setup speech recognition ──────────────────────────────────────────────
  function setupRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;

    const r = new SpeechRecognition();
    r.continuous = true;
    r.interimResults = true;
    r.maxAlternatives = 1;
    r.lang = currentLang;

    r.onstart = () => {
      isRecording = true;
      setStatus('listening');
    };

    r.onend = () => {
      if (isRecording) r.start(); // auto-restart to stay continuous
    };

    r.onerror = (e) => {
      if (e.error === 'no-speech') return;
      if (e.error === 'not-allowed') {
        setStatus('error', 'Microphone permission denied. Please allow access.');
        stopRecording();
        return;
      }
      setStatus('error', e.error);
    };

    r.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalBuffer += transcript + ' ';
          processAndDisplay(transcript.trim());
        } else {
          interim += transcript;
        }
      }
      // Show live interim text
      els.interimDisplay.textContent = interim;
      updateWordCount();
    };

    return r;
  }

  // ── Core processing pipeline ───────────────────────────────────────────────
  function processAndDisplay(text) {
    if (!text) return;

    rawBuffer += text + ' ';
    updateRawDisplay();

    // Queue async processing so operations don't race
    processingQueue = processingQueue.then(async () => {
      try {
        setStatus('processing');
        let english = text;

        // Step 1: Translate if not English
        if (needsTranslation(currentLang)) {
          english = await Translator.toEnglish(text, currentLang);
        }

        // Step 2: Apply output mode
        let output;
        if (outputMode === 'raw') {
          output = english;
        } else if (outputMode === 'polished') {
          output = await Polisher.polish(english);
        } else {
          output = await Polisher.academic(english);
        }

        appendToOutput(output);
        setStatus('listening');
      } catch (err) {
        console.error(err);
        setStatus('error', 'Processing error. Continuing...');
        setTimeout(() => setStatus('listening'), 2000);
      }
    });
  }

  // ── Display helpers ────────────────────────────────────────────────────────
  function updateRawDisplay() {
    if (els.rawDisplay) {
      els.rawDisplay.value = rawBuffer;
      els.rawDisplay.scrollTop = els.rawDisplay.scrollHeight;
    }
  }

  function appendToOutput(text) {
    if (!text.trim()) return;
    const current = els.outputDisplay.value;
    const separator = current && !current.endsWith('\n') ? ' ' : '';
    els.outputDisplay.value = current + separator + text;
    els.outputDisplay.scrollTop = els.outputDisplay.scrollHeight;
    updateWordCount();
  }

  function updateWordCount() {
    const text = els.outputDisplay.value;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const readingMins = Math.ceil(words / 200);
    els.wordCount.textContent = `${words} words · ${chars} chars · ~${readingMins} min read`;
  }

  function setStatus(state, msg) {
    const statusEl = els.status;
    const micBtn = els.micBtn;
    const statusDot = els.statusDot;

    const states = {
      idle:       { dot: '#94a3b8', text: 'Ready — click the mic or press Space', btn: false },
      listening:  { dot: '#22c55e', text: 'Listening… speak now',                 btn: true  },
      processing: { dot: '#f59e0b', text: 'Processing speech…',                   btn: true  },
      error:      { dot: '#ef4444', text: msg || 'Error',                          btn: false },
    };

    const cfg = states[state] || states.idle;
    statusDot.style.background = cfg.dot;
    statusEl.textContent = cfg.text;
    micBtn.classList.toggle('active', cfg.btn);
    if (state === 'listening') {
      statusDot.style.animation = 'pulse 1.5s infinite';
    } else {
      statusDot.style.animation = 'none';
    }
  }

  // ── Recording control ──────────────────────────────────────────────────────
  function startRecording() {
    if (!recognition) {
      recognition = setupRecognition();
      if (!recognition) {
        setStatus('error', 'Speech recognition is not supported. Use Chrome or Edge.');
        return;
      }
    }
    recognition.lang = currentLang;
    isRecording = true;
    recognition.start();
    els.micBtn.classList.add('active');
    els.micBtn.setAttribute('aria-label', 'Stop recording');
    els.stopBtn.disabled = false;
  }

  function stopRecording() {
    isRecording = false;
    if (recognition) {
      recognition.stop();
      recognition = null;
    }
    els.micBtn.classList.remove('active');
    els.interimDisplay.textContent = '';
    els.stopBtn.disabled = true;
    setStatus('idle');
  }

  function toggleRecording() {
    if (isRecording) stopRecording();
    else startRecording();
  }

  // ── UI actions ─────────────────────────────────────────────────────────────
  function copyOutput() {
    const text = els.outputDisplay.value;
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      els.copyBtn.textContent = '✓ Copied!';
      setTimeout(() => els.copyBtn.textContent = '📋 Copy', 1500);
    });
  }

  function downloadOutput() {
    const text = els.outputDisplay.value;
    if (!text) return;
    const blob = new Blob([text], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `voice-writer-${Date.now()}.txt`;
    a.click();
  }

  function clearAll() {
    rawBuffer = '';
    finalBuffer = '';
    els.outputDisplay.value = '';
    if (els.rawDisplay) els.rawDisplay.value = '';
    els.interimDisplay.textContent = '';
    updateWordCount();
  }

  function setMode(mode) {
    outputMode = mode;
    document.querySelectorAll('.mode-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
    // Show re-process hint
    if (rawBuffer.trim()) {
      els.hint.textContent = '💡 Clear and re-speak to apply the new mode to fresh input.';
      els.hint.style.display = 'block';
      setTimeout(() => els.hint.style.display = 'none', 4000);
    }
  }

  function populateLanguages() {
    LANGUAGES.forEach(lang => {
      const opt = document.createElement('option');
      opt.value = lang.code;
      opt.textContent = `${lang.flag} ${lang.label}`;
      els.langSelect.appendChild(opt);
    });
    els.langSelect.value = 'en-US';
  }

  // ── Init ───────────────────────────────────────────────────────────────────
  function init(config = {}) {
    els = {
      micBtn:         document.getElementById('mic-btn'),
      stopBtn:        document.getElementById('stop-btn'),
      clearBtn:       document.getElementById('clear-btn'),
      copyBtn:        document.getElementById('copy-btn'),
      downloadBtn:    document.getElementById('download-btn'),
      langSelect:     document.getElementById('lang-select'),
      outputDisplay:  document.getElementById('output-display'),
      rawDisplay:     document.getElementById('raw-display'),
      interimDisplay: document.getElementById('interim-display'),
      wordCount:      document.getElementById('word-count'),
      status:         document.getElementById('status-text'),
      statusDot:      document.getElementById('status-dot'),
      hint:           document.getElementById('hint-bar'),
    };

    populateLanguages();

    // Events
    els.micBtn.addEventListener('click', toggleRecording);
    els.stopBtn.addEventListener('click', stopRecording);
    els.clearBtn.addEventListener('click', clearAll);
    els.copyBtn.addEventListener('click', copyOutput);
    els.downloadBtn.addEventListener('click', downloadOutput);

    els.langSelect.addEventListener('change', (e) => {
      currentLang = e.target.value;
      if (recognition) recognition.lang = currentLang;
    });

    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => setMode(btn.dataset.mode));
    });

    // Spacebar to toggle recording
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        toggleRecording();
      }
      if (e.code === 'Escape') stopRecording();
    });

    setStatus('idle');
    setMode('polished');

    // Apply config overrides
    if (config.defaultLang) {
      els.langSelect.value = config.defaultLang;
      currentLang = config.defaultLang;
    }
    if (config.defaultMode) setMode(config.defaultMode);
  }

  return { init };
})();
