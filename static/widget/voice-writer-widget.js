/*!
 * Voice Writer Widget v1.0
 * Drop-in embeddable voice-to-text widget.
 * Usage:
 *   <script>window.VoiceWriterConfig = { position: 'right', defaultMode: 'polished' };</script>
 *   <script src="voice-writer-widget.js"></script>
 */
(function (global, factory) {
  'use strict';
  factory(global);
})(typeof window !== 'undefined' ? window : this, function (win) {
  'use strict';

  /* ── config ──────────────────────────────────────────────────────────── */
  var cfg = Object.assign({
    position:    'right',       // 'left' | 'right'
    defaultLang: 'en-US',
    defaultMode: 'polished',    // 'raw' | 'polished' | 'academic'
    accentColor: '#6366f1',
    buttonSize:  '56px',
    zIndex:      99999,
    apiBase:     '',            // base URL where the app is hosted (optional)
  }, win.VoiceWriterConfig || {});

  /* ── abort if already loaded ─────────────────────────────────────────── */
  if (win.__VoiceWriter) return;
  win.__VoiceWriter = true;

  /* ── SpeechRecognition availability ─────────────────────────────────── */
  var SR = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!SR) {
    console.warn('[VoiceWriter] Web Speech API not supported in this browser. Use Chrome or Edge.');
    return;
  }

  /* ── Translation helper (MyMemory, no key) ───────────────────────────── */
  var LANG_ISO = {
    'hi-IN':'hi','ar-SA':'ar','fr-FR':'fr','de-DE':'de','es-ES':'es',
    'pt-BR':'pt','ru-RU':'ru','zh-CN':'zh','ja-JP':'ja','ko-KR':'ko',
    'it-IT':'it','tr-TR':'tr','nl-NL':'nl','pl-PL':'pl','vi-VN':'vi',
    'th-TH':'th','id-ID':'id','ms-MY':'ms','uk-UA':'uk','el-GR':'el',
  };
  function needsTranslation(code) {
    return code && !code.startsWith('en');
  }
  function translate(text, langCode) {
    if (!needsTranslation(langCode)) return Promise.resolve(text);
    var iso = LANG_ISO[langCode] || langCode.split('-')[0];
    var url = 'https://api.mymemory.translated.net/get?q=' +
      encodeURIComponent(text) + '&langpair=' + iso + '|en';
    return fetch(url)
      .then(function(r){ return r.json(); })
      .then(function(d){
        if (d && d.responseData && d.responseData.translatedText) {
          return d.responseData.translatedText;
        }
        return text;
      })
      .catch(function(){ return text; });
  }

  /* ── Grammar check (LanguageTool) ────────────────────────────────────── */
  function grammarCheck(text) {
    return fetch('https://api.languagetool.org/v2/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'text=' + encodeURIComponent(text) + '&language=en-US'
    })
      .then(function(r){ return r.json(); })
      .then(function(d){
        if (!d.matches || !d.matches.length) return text;
        var out = text;
        var sorted = d.matches.slice().sort(function(a,b){ return b.offset - a.offset; });
        sorted.forEach(function(m){
          if (!m.replacements || !m.replacements.length) return;
          out = out.slice(0, m.offset) + m.replacements[0].value + out.slice(m.offset + m.length);
        });
        return out;
      })
      .catch(function(){ return text; });
  }

  /* ── Basic polishing ─────────────────────────────────────────────────── */
  var CONTRACTIONS = {
    "can't":"cannot","won't":"will not","don't":"do not","i'm":"I am",
    "it's":"it is","that's":"that is","they're":"they are","we're":"we are",
    "you're":"you are","i've":"I have","i'll":"I will","i'd":"I would",
    "isn't":"is not","aren't":"are not","wasn't":"was not","weren't":"were not",
  };
  var FORMAL = {
    "gonna":"going to","wanna":"want to","gotta":"have to","kinda":"somewhat",
    "sorta":"somewhat","a lot":"significantly","big":"significant",
    "get":"obtain","got":"obtained","use":"utilize","used":"utilized",
    "help":"facilitate","show":"demonstrate","find":"determine","need":"require",
    "start":"commence","end":"conclude","do":"perform","make":"create",
    "look at":"examine","talk about":"discuss","find out":"ascertain",
  };
  var TRANSITIONS = [
    'Furthermore, ','Moreover, ','In addition, ','Additionally, ',
    'Consequently, ','Therefore, ','Subsequently, ','As a result, ',
  ];
  var _ti = 0;
  function nextTransition() { return TRANSITIONS[_ti++ % TRANSITIONS.length]; }

  function polish(text) {
    // contractions
    Object.keys(CONTRACTIONS).forEach(function(k){
      text = text.replace(new RegExp('\\b' + k + '\\b', 'gi'), CONTRACTIONS[k]);
    });
    // capitalize first letter
    text = text.replace(/(^\s*|[.!?]\s+)([a-z])/g, function(m, pre, ch){ return pre + ch.toUpperCase(); });
    // ensure ends with punctuation
    if (text.trim() && !/[.!?]$/.test(text.trim())) text = text.trimEnd() + '.';
    return grammarCheck(text);
  }

  function academic(text) {
    return polish(text).then(function(t) {
      // formal vocab
      Object.keys(FORMAL).forEach(function(k){
        t = t.replace(new RegExp('\\b' + k + '\\b', 'gi'), FORMAL[k]);
      });
      // add transition to new sentences after the first
      var sentences = t.split(/(?<=[.!?])\s+/);
      if (sentences.length > 1) {
        t = sentences[0] + ' ' + sentences.slice(1).map(function(s, i){
          if (i % 2 === 0) return nextTransition() + s;
          return s;
        }).join(' ');
      }
      return t;
    });
  }

  /* ── Build widget DOM ─────────────────────────────────────────────────── */
  var style = document.createElement('style');
  style.textContent = [
    '#vw-fab{position:fixed;' + cfg.position + ':20px;bottom:20px;z-index:' + cfg.zIndex + ';',
    'width:' + cfg.buttonSize + ';height:' + cfg.buttonSize + ';border-radius:50%;',
    'background:' + cfg.accentColor + ';border:none;cursor:pointer;box-shadow:0 4px 20px rgba(0,0,0,.3);',
    'display:flex;align-items:center;justify-content:center;transition:transform .2s;}',
    '#vw-fab:hover{transform:scale(1.1);}',
    '#vw-fab svg{width:24px;height:24px;fill:#fff;}',
    '#vw-fab.recording{background:#ef4444;animation:vw-pulse 1.5s infinite;}',
    '@keyframes vw-pulse{0%,100%{box-shadow:0 4px 20px rgba(0,0,0,.3);}50%{box-shadow:0 0 0 12px rgba(239,68,68,.2);}}',
    '#vw-panel{position:fixed;' + cfg.position + ':20px;bottom:84px;z-index:' + cfg.zIndex + ';',
    'width:340px;max-height:480px;background:#fff;border-radius:16px;',
    'box-shadow:0 20px 60px rgba(0,0,0,.2);display:none;flex-direction:column;overflow:hidden;',
    'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}',
    '#vw-panel.open{display:flex;}',
    '#vw-header{background:' + cfg.accentColor + ';padding:14px 16px;color:#fff;display:flex;',
    'align-items:center;gap:10px;}',
    '#vw-header h3{margin:0;font-size:14px;font-weight:700;flex:1;}',
    '#vw-close{background:none;border:none;color:#fff;font-size:18px;cursor:pointer;padding:0;}',
    '#vw-controls{padding:12px;border-bottom:1px solid #f3f4f6;display:flex;gap:6px;flex-wrap:wrap;}',
    '#vw-lang{flex:1;min-width:0;border:1px solid #e5e7eb;border-radius:6px;padding:5px 8px;font-size:12px;}',
    '.vw-mode{border:1px solid #e5e7eb;border-radius:6px;padding:4px 8px;font-size:11px;',
    'cursor:pointer;background:#f9fafb;color:#374151;}',
    '.vw-mode.active{background:' + cfg.accentColor + ';color:#fff;border-color:' + cfg.accentColor + ';}',
    '#vw-status{padding:6px 12px;font-size:11px;color:#9ca3af;text-align:center;min-height:24px;}',
    '#vw-output{flex:1;overflow-y:auto;padding:12px;font-size:13px;color:#374151;line-height:1.6;',
    'white-space:pre-wrap;min-height:120px;max-height:200px;}',
    '#vw-interim{padding:0 12px 6px;font-size:12px;color:#9ca3af;min-height:20px;}',
    '#vw-footer{padding:10px 12px;border-top:1px solid #f3f4f6;display:flex;gap:6px;}',
    '.vw-action{flex:1;border:1px solid #e5e7eb;border-radius:6px;padding:6px;font-size:12px;',
    'cursor:pointer;background:#f9fafb;color:#374151;}',
    '.vw-action:hover{background:#f3f4f6;}',
  ].join('');
  document.head.appendChild(style);

  /* FAB button */
  var fab = document.createElement('button');
  fab.id = 'vw-fab';
  fab.title = 'Voice Writer';
  fab.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 1a4 4 0 0 1 4 4v7a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4zm7 11a1 1 0 0 1 1 1 8 8 0 0 1-16 0 1 1 0 0 1 2 0 6 6 0 0 0 12 0 1 1 0 0 1 1-1zM11 20h2v3h-2z"/></svg>';

  /* Panel */
  var panel = document.createElement('div');
  panel.id = 'vw-panel';
  panel.innerHTML = [
    '<div id="vw-header">',
    '  <svg width="16" height="16" fill="#fff" viewBox="0 0 24 24"><path d="M12 1a4 4 0 0 1 4 4v7a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4z"/></svg>',
    '  <h3>Voice Writer</h3>',
    '  <button id="vw-close">×</button>',
    '</div>',
    '<div id="vw-controls">',
    '  <select id="vw-lang">',
    '    <option value="en-US">🇺🇸 English</option>',
    '    <option value="hi-IN">🇮🇳 Hindi</option>',
    '    <option value="ar-SA">🇸🇦 Arabic</option>',
    '    <option value="fr-FR">🇫🇷 French</option>',
    '    <option value="de-DE">🇩🇪 German</option>',
    '    <option value="es-ES">🇪🇸 Spanish</option>',
    '    <option value="pt-BR">🇧🇷 Portuguese</option>',
    '    <option value="ru-RU">🇷🇺 Russian</option>',
    '    <option value="zh-CN">🇨🇳 Chinese</option>',
    '    <option value="ja-JP">🇯🇵 Japanese</option>',
    '    <option value="ko-KR">🇰🇷 Korean</option>',
    '    <option value="it-IT">🇮🇹 Italian</option>',
    '    <option value="tr-TR">🇹🇷 Turkish</option>',
    '  </select>',
    '  <button class="vw-mode" data-mode="raw">Raw</button>',
    '  <button class="vw-mode" data-mode="polished">Polish</button>',
    '  <button class="vw-mode" data-mode="academic">Academic</button>',
    '</div>',
    '<div id="vw-status">Click the mic to start speaking</div>',
    '<div id="vw-output" contenteditable="true" spellcheck="true"></div>',
    '<div id="vw-interim"></div>',
    '<div id="vw-footer">',
    '  <button class="vw-action" id="vw-copy">📋 Copy</button>',
    '  <button class="vw-action" id="vw-clear">🗑 Clear</button>',
    '</div>',
  ].join('');

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  /* ── State ────────────────────────────────────────────────────────────── */
  var isOpen      = false;
  var isRecording = false;
  var mode        = cfg.defaultMode;
  var langCode    = cfg.defaultLang;
  var outputText  = '';
  var recognition = null;
  var queue       = Promise.resolve();

  /* ── DOM refs ─────────────────────────────────────────────────────────── */
  var elOutput  = panel.querySelector('#vw-output');
  var elInterim = panel.querySelector('#vw-interim');
  var elStatus  = panel.querySelector('#vw-status');
  var elLang    = panel.querySelector('#vw-lang');
  var modeBtns  = panel.querySelectorAll('.vw-mode');

  /* ── Set initial mode ────────────────────────────────────────────────── */
  elLang.value = langCode;
  modeBtns.forEach(function(b){
    if (b.dataset.mode === mode) b.classList.add('active');
  });

  /* ── Recognition setup ───────────────────────────────────────────────── */
  function setupRecognition() {
    recognition = new SR();
    recognition.lang = langCode;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = function(e) {
      var interim = '';
      for (var i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) {
          var raw = e.results[i][0].transcript.trim();
          processSegment(raw);
        } else {
          interim += e.results[i][0].transcript;
        }
      }
      elInterim.textContent = interim ? '…' + interim : '';
    };

    recognition.onerror = function(e) {
      if (e.error !== 'no-speech') elStatus.textContent = 'Error: ' + e.error;
    };

    recognition.onend = function() {
      if (isRecording) {
        try { recognition.start(); } catch(e) {}
      } else {
        fab.classList.remove('recording');
        elStatus.textContent = 'Stopped. Click mic to continue.';
      }
    };
  }

  function processSegment(raw) {
    if (!raw) return;
    queue = queue.then(function() {
      elStatus.textContent = 'Processing…';
      return translate(raw, langCode).then(function(translated) {
        if (mode === 'raw') return translated;
        if (mode === 'academic') return academic(translated);
        return polish(translated);
      }).then(function(finished) {
        outputText += (outputText ? ' ' : '') + finished;
        elOutput.textContent = outputText;
        elInterim.textContent = '';
        elStatus.textContent = 'Recording…';
      }).catch(function(){
        outputText += (outputText ? ' ' : '') + raw;
        elOutput.textContent = outputText;
      });
    });
  }

  /* ── Toggle recording ────────────────────────────────────────────────── */
  function startRecording() {
    if (!recognition) setupRecognition();
    recognition.lang = langCode;
    isRecording = true;
    fab.classList.add('recording');
    elStatus.textContent = 'Recording…';
    try { recognition.start(); } catch(e) {}
  }

  function stopRecording() {
    isRecording = false;
    if (recognition) recognition.stop();
    fab.classList.remove('recording');
    elStatus.textContent = 'Stopped.';
  }

  /* ── Event handlers ───────────────────────────────────────────────────── */
  fab.addEventListener('click', function() {
    if (!isOpen) {
      panel.classList.add('open');
      isOpen = true;
      startRecording();
    } else {
      if (isRecording) stopRecording();
      else startRecording();
    }
  });

  panel.querySelector('#vw-close').addEventListener('click', function() {
    stopRecording();
    panel.classList.remove('open');
    isOpen = false;
  });

  elLang.addEventListener('change', function() {
    langCode = this.value;
    if (recognition) recognition.lang = langCode;
  });

  modeBtns.forEach(function(b) {
    b.addEventListener('click', function() {
      mode = this.dataset.mode;
      modeBtns.forEach(function(x){ x.classList.remove('active'); });
      this.classList.add('active');
    });
  });

  panel.querySelector('#vw-copy').addEventListener('click', function() {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText).then(function(){
      elStatus.textContent = 'Copied!';
      setTimeout(function(){ elStatus.textContent = isRecording ? 'Recording…' : 'Stopped.'; }, 1500);
    });
  });

  panel.querySelector('#vw-clear').addEventListener('click', function() {
    outputText = '';
    elOutput.textContent = '';
    elInterim.textContent = '';
    elStatus.textContent = 'Cleared. Click mic to start.';
  });
});
