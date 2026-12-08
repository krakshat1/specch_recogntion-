// ── Text Polishing Engine ─────────────────────────────────────────────────────
// Polished mode: grammar-corrected, natural English
// Academic mode: formal, research-paper quality prose

const CONTRACTIONS = {
  "can't": "cannot", "won't": "will not", "don't": "do not",
  "doesn't": "does not", "didn't": "did not", "isn't": "is not",
  "aren't": "are not", "wasn't": "was not", "weren't": "were not",
  "haven't": "have not", "hasn't": "has not", "hadn't": "had not",
  "wouldn't": "would not", "couldn't": "could not", "shouldn't": "should not",
  "i'm": "I am", "i've": "I have", "i'll": "I will", "i'd": "I would",
  "you're": "you are", "you've": "you have", "you'll": "you will",
  "he's": "he is", "she's": "she is", "it's": "it is", "that's": "that is",
  "there's": "there is", "they're": "they are", "they've": "they have",
  "we're": "we are", "we've": "we have", "we'll": "we will",
  "let's": "let us", "who's": "who is", "what's": "what is",
};

const FORMAL_VOCAB = {
  "big": "significant", "huge": "substantial", "small": "minimal",
  "tiny": "negligible", "lot": "considerable amount", "lots of": "numerous",
  "many": "numerous", "get": "obtain", "got": "obtained",
  "give": "provide", "gave": "provided", "show": "demonstrate",
  "showed": "demonstrated", "shows": "demonstrates",
  "help": "facilitate", "helps": "facilitates", "helped": "facilitated",
  "use": "utilize", "uses": "utilizes", "used": "utilized",
  "find": "identify", "found": "identified", "think": "believe",
  "thought": "believed", "says": "states", "said": "stated",
  "look at": "examine", "looked at": "examined",
  "make": "formulate", "makes": "formulates", "made": "formulated",
  "want": "aim", "wants": "aims", "need": "require", "needs": "requires",
  "do": "conduct", "does": "conducts", "did": "conducted",
  "see": "observe", "saw": "observed", "seen": "observed",
  "try": "attempt", "tries": "attempts", "tried": "attempted",
  "good": "beneficial", "bad": "detrimental", "better": "superior",
  "best": "optimal", "worse": "inferior", "worst": "least favorable",
  "right": "appropriate", "wrong": "incorrect", "true": "accurate",
  "real": "actual", "really": "significantly", "very": "considerably",
  "so": "therefore", "but": "however", "also": "furthermore",
  "because": "owing to the fact that", "since": "given that",
  "and so": "consequently", "anyway": "nonetheless",
  "a lot of": "a substantial number of", "kind of": "somewhat",
  "sort of": "relatively", "pretty": "relatively",
  "stuff": "material", "thing": "aspect", "things": "aspects",
  "people": "individuals", "guy": "individual", "guys": "individuals",
  "kids": "children", "kids'": "children's",
};

const TRANSITION_PHRASES = [
  "Furthermore, ", "In addition, ", "Moreover, ", "Additionally, ",
  "It is noteworthy that ", "The analysis reveals that ",
  "Evidence suggests that ", "It is evident that ",
  "Consequently, ", "As a result, ", "Therefore, ",
];

function expandContractions(text) {
  return text.replace(/\b(can't|won't|don't|doesn't|didn't|isn't|aren't|wasn't|weren't|haven't|hasn't|hadn't|wouldn't|couldn't|shouldn't|i'm|i've|i'll|i'd|you're|you've|you'll|he's|she's|it's|that's|there's|they're|they've|we're|we've|we'll|let's|who's|what's)\b/gi, m => {
    return CONTRACTIONS[m.toLowerCase()] || m;
  });
}

function fixCapitalization(text) {
  // Capitalize after period, capitalize "I"
  return text
    .replace(/(?:^|[.!?]\s+)([a-z])/g, m => m.toUpperCase())
    .replace(/\b(i)\b/g, 'I');
}

function ensurePunctuation(text) {
  text = text.trim();
  if (text && !/[.!?]$/.test(text)) text += '.';
  return text;
}

function applyFormalVocab(text) {
  // Sort by length desc to match longer phrases first
  const entries = Object.entries(FORMAL_VOCAB).sort((a, b) => b[0].length - a[0].length);
  for (const [casual, formal] of entries) {
    const regex = new RegExp(`\\b${casual.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    text = text.replace(regex, formal);
  }
  return text;
}

function splitSentences(text) {
  return text.match(/[^.!?]+[.!?]+/g) || [text];
}

function addTransitions(sentences) {
  if (sentences.length <= 1) return sentences;
  return sentences.map((s, i) => {
    if (i === 0) return s;
    const hasTransition = /^(furthermore|moreover|additionally|consequently|therefore|however|in addition|it is|the analysis|evidence|as a result)/i.test(s.trim());
    if (!hasTransition && Math.random() < 0.4) {
      const phrase = TRANSITION_PHRASES[Math.floor(Math.random() * TRANSITION_PHRASES.length)];
      return phrase + s.trim().replace(/^[A-Z]/, c => c.toLowerCase());
    }
    return s;
  });
}

// ── Grammar check via LanguageTool public API ─────────────────────────────────
async function grammarCheck(text) {
  try {
    const params = new URLSearchParams({ text, language: 'en-US' });
    const res = await fetch('https://api.languagetool.org/v2/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });
    if (!res.ok) return text;
    const data = await res.json();
    // Apply corrections in reverse order to preserve indices
    const matches = (data.matches || []).sort((a, b) => b.offset - a.offset);
    let corrected = text;
    for (const match of matches) {
      if (match.replacements && match.replacements.length > 0) {
        const rep = match.replacements[0].value;
        corrected = corrected.slice(0, match.offset) + rep + corrected.slice(match.offset + match.length);
      }
    }
    return corrected;
  } catch {
    return text; // fall back silently if API unavailable
  }
}

// ── Public API ────────────────────────────────────────────────────────────────
const Polisher = {

  async polish(text) {
    if (!text.trim()) return text;
    let out = expandContractions(text);
    out = fixCapitalization(out);
    out = ensurePunctuation(out);
    out = await grammarCheck(out);
    out = fixCapitalization(out);
    return out;
  },

  async academic(text) {
    if (!text.trim()) return text;
    let out = expandContractions(text);
    out = applyFormalVocab(out);
    out = fixCapitalization(out);
    out = ensurePunctuation(out);
    out = await grammarCheck(out);
    const sentences = splitSentences(out);
    const withTransitions = addTransitions(sentences);
    out = withTransitions.join(' ');
    out = fixCapitalization(out);
    return out;
  },
};
