// ── Translation via MyMemory API (free, no key required for basic use) ────────

const Translator = {

  async toEnglish(text, sourceLangCode) {
    if (!text.trim()) return text;
    const iso = getIsoCode(sourceLangCode); // e.g. "hi" from "hi-IN"
    if (iso === 'en') return text;

    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${iso}|en`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      const translated = data?.responseData?.translatedText;
      if (translated && data.responseStatus === 200) return translated;
      // Try matches if primary fails
      if (data.matches && data.matches.length > 0) return data.matches[0].translation;
      return text;
    } catch {
      return text; // fall back to original on network error
    }
  },

  async detectLanguage(text) {
    // Simple heuristic: check char sets
    if (/[ऀ-ॿ]/.test(text)) return 'hi';   // Devanagari (Hindi/Marathi)
    if (/[؀-ۿ]/.test(text)) return 'ar';   // Arabic/Urdu
    if (/[一-鿿]/.test(text)) return 'zh';   // Chinese
    if (/[぀-ヿ]/.test(text)) return 'ja';   // Japanese
    if (/[가-힯]/.test(text)) return 'ko';   // Korean
    if (/[Ѐ-ӿ]/.test(text)) return 'ru';   // Cyrillic
    return 'en';
  },
};
