const LANGUAGES = [
  { code: 'en-US',  label: 'English (US)',        flag: '🇺🇸' },
  { code: 'en-GB',  label: 'English (UK)',         flag: '🇬🇧' },
  { code: 'hi-IN',  label: 'Hindi',                flag: '🇮🇳' },
  { code: 'es-ES',  label: 'Spanish',              flag: '🇪🇸' },
  { code: 'fr-FR',  label: 'French',               flag: '🇫🇷' },
  { code: 'de-DE',  label: 'German',               flag: '🇩🇪' },
  { code: 'zh-CN',  label: 'Chinese (Simplified)', flag: '🇨🇳' },
  { code: 'zh-TW',  label: 'Chinese (Traditional)',flag: '🇹🇼' },
  { code: 'ar-SA',  label: 'Arabic',               flag: '🇸🇦' },
  { code: 'pt-BR',  label: 'Portuguese (Brazil)',  flag: '🇧🇷' },
  { code: 'pt-PT',  label: 'Portuguese (Portugal)',flag: '🇵🇹' },
  { code: 'ja-JP',  label: 'Japanese',             flag: '🇯🇵' },
  { code: 'ko-KR',  label: 'Korean',               flag: '🇰🇷' },
  { code: 'it-IT',  label: 'Italian',              flag: '🇮🇹' },
  { code: 'ru-RU',  label: 'Russian',              flag: '🇷🇺' },
  { code: 'nl-NL',  label: 'Dutch',                flag: '🇳🇱' },
  { code: 'tr-TR',  label: 'Turkish',              flag: '🇹🇷' },
  { code: 'pl-PL',  label: 'Polish',               flag: '🇵🇱' },
  { code: 'vi-VN',  label: 'Vietnamese',           flag: '🇻🇳' },
  { code: 'th-TH',  label: 'Thai',                 flag: '🇹🇭' },
  { code: 'bn-BD',  label: 'Bengali',              flag: '🇧🇩' },
  { code: 'ur-PK',  label: 'Urdu',                 flag: '🇵🇰' },
  { code: 'fa-IR',  label: 'Persian (Farsi)',       flag: '🇮🇷' },
  { code: 'id-ID',  label: 'Indonesian',           flag: '🇮🇩' },
  { code: 'ms-MY',  label: 'Malay',                flag: '🇲🇾' },
  { code: 'ta-IN',  label: 'Tamil',                flag: '🇮🇳' },
  { code: 'te-IN',  label: 'Telugu',               flag: '🇮🇳' },
  { code: 'ml-IN',  label: 'Malayalam',            flag: '🇮🇳' },
  { code: 'kn-IN',  label: 'Kannada',              flag: '🇮🇳' },
  { code: 'gu-IN',  label: 'Gujarati',             flag: '🇮🇳' },
  { code: 'mr-IN',  label: 'Marathi',              flag: '🇮🇳' },
  { code: 'pa-IN',  label: 'Punjabi',              flag: '🇮🇳' },
  { code: 'sw-KE',  label: 'Swahili',              flag: '🇰🇪' },
  { code: 'uk-UA',  label: 'Ukrainian',            flag: '🇺🇦' },
  { code: 'cs-CZ',  label: 'Czech',                flag: '🇨🇿' },
  { code: 'sk-SK',  label: 'Slovak',               flag: '🇸🇰' },
  { code: 'ro-RO',  label: 'Romanian',             flag: '🇷🇴' },
  { code: 'hu-HU',  label: 'Hungarian',            flag: '🇭🇺' },
  { code: 'el-GR',  label: 'Greek',                flag: '🇬🇷' },
  { code: 'sv-SE',  label: 'Swedish',              flag: '🇸🇪' },
  { code: 'no-NO',  label: 'Norwegian',            flag: '🇳🇴' },
  { code: 'da-DK',  label: 'Danish',               flag: '🇩🇰' },
  { code: 'fi-FI',  label: 'Finnish',              flag: '🇫🇮' },
  { code: 'he-IL',  label: 'Hebrew',               flag: '🇮🇱' },
  { code: 'ca-ES',  label: 'Catalan',              flag: '🏴' },
  { code: 'af-ZA',  label: 'Afrikaans',            flag: '🇿🇦' },
];

// Language codes that are not English (need translation)
function needsTranslation(code) {
  return !code.startsWith('en-');
}

// Get ISO 639-1 code for MyMemory API
function getIsoCode(bcp47) {
  return bcp47.split('-')[0];
}
