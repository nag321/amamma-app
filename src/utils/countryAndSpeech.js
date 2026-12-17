export const COUNTRY_CODES = [
  { iso: "IN", name: "India", dial: "+91", flag: "🇮🇳", length: 10 },
  { iso: "US", name: "United States", dial: "+1", flag: "🇺🇸", length: 10 },
  { iso: "GB", name: "United Kingdom", dial: "+44", flag: "🇬🇧", length: 10 },
  { iso: "AE", name: "United Arab Emirates", dial: "+971", flag: "🇦🇪", length: 9 },
  { iso: "SA", name: "Saudi Arabia", dial: "+966", flag: "🇸🇦", length: 9 },
  { iso: "SG", name: "Singapore", dial: "+65", flag: "🇸🇬", length: 8 },
  { iso: "AU", name: "Australia", dial: "+61", flag: "🇦🇺", length: 9 },
  { iso: "CA", name: "Canada", dial: "+1", flag: "🇨🇦", length: 10 },
  { iso: "DE", name: "Germany", dial: "+49", flag: "🇩🇪", length: 10 },
  { iso: "FR", name: "France", dial: "+33", flag: "🇫🇷", length: 9 },
  { iso: "JP", name: "Japan", dial: "+81", flag: "🇯🇵", length: 10 },
  { iso: "MY", name: "Malaysia", dial: "+60", flag: "🇲🇾", length: 9 },
  { iso: "QA", name: "Qatar", dial: "+974", flag: "🇶🇦", length: 8 },
  { iso: "KW", name: "Kuwait", dial: "+965", flag: "🇰🇼", length: 8 },
  { iso: "OM", name: "Oman", dial: "+968", flag: 8 },
  { iso: "BH", name: "Bahrain", dial: "+973", flag: "🇧🇭", length: 8 },
  { iso: "NZ", name: "New Zealand", dial: "+64", flag: "🇳🇿", length: 9 },
  { iso: "IE", name: "Ireland", dial: "+353", flag: "🇮🇪", length: 9 },
  { iso: "NL", name: "Netherlands", dial: "+31", flag: "🇳🇱", length: 9 },
  { iso: "SE", name: "Sweden", dial: "+46", flag: "🇸🇪", length: 9 },
  { iso: "NO", name: "Norway", dial: "+47", flag: "🇳🇴", length: 8 },
  { iso: "DK", name: "Denmark", dial: "+45", flag: "🇩🇰", length: 8 },
  { iso: "CH", name: "Switzerland", dial: "+41", flag: "🇨🇭", length: 9 },
  { iso: "ZA", name: "South Africa", dial: "+27", flag: "🇿🇦", length: 9 },
  { iso: "NG", name: "Nigeria", dial: "+234", flag: "🇳🇬", length: 10 },
  { iso: "KE", name: "Kenya", dial: "+254", flag: "🇰🇪", length: 9 },
  { iso: "LK", name: "Sri Lanka", dial: "+94", flag: "🇱🇰", length: 9 },
  { iso: "NP", name: "Nepal", dial: "+977", flag: "🇳🇵", length: 10 },
  { iso: "BD", name: "Bangladesh", dial: "+880", flag: "🇧🇩", length: 10 },
  { iso: "ID", name: "Indonesia", dial: "+62", flag: "🇮🇩", length: 10 },
  { iso: "TH", name: "Thailand", dial: "+66", flag: "🇹🇭", length: 9 },
  { iso: "PH", name: "Philippines", dial: "+63", flag: "🇵🇭", length: 10 },
  { iso: "KR", name: "South Korea", dial: "+82", flag: "🇰🇷", length: 10 },
  { iso: "BR", name: "Brazil", dial: "+55", flag: "🇧🇷", length: 11 },
  { iso: "MX", name: "Mexico", dial: "+52", flag: "🇲🇽", length: 10 },
  { iso: "AR", name: "Argentina", dial: "+54", flag: "🇦🇷", length: 10 },
  { iso: "IT", name: "Italy", dial: "+39", flag: "🇮🇹", length: 10 },
  { iso: "ES", name: "Spain", dial: "+34", flag: "🇪🇸", length: 9 },
  { iso: "PT", name: "Portugal", dial: "+351", flag: "🇵🇹", length: 9 },
  { iso: "PL", name: "Poland", dial: "+48", flag: "🇵🇱", length: 9 },
  { iso: "TR", name: "Turkey", dial: "+90", flag: "🇹🇷", length: 10 },
  { iso: "EG", name: "Egypt", dial: "+20", flag: "🇪🇬", length: 10 },
  { iso: "IL", name: "Israel", dial: "+972", flag: "🇮🇱", length: 9 },
  { iso: "VN", name: "Vietnam", dial: "+84", flag: "🇻🇳", length: 9 },
  { iso: "PK", name: "Pakistan", dial: "+92", flag: "🇵🇰", length: 10 },
];

const SPEECH_LOCALE_MAP = {
  te: "te-IN",
  hi: "hi-IN",
  en: "en-IN",
};

const FEMALE_NAME_HINTS = [
  "female",
  "woman",
  "natural",
  "neural",
  "priya",
  "veena",
  "shruti",
  "swara",
  "lekha",
  "heera",
  "aditi",
  "kavya",
  "ananya",
  "samantha",
  "victoria",
  "zira",
  "hazel",
  "aria",
  "ava",
];

function pickFemaleFallbackVoice(voices, lang = "en") {
  if (!Array.isArray(voices) || voices.length === 0) return null;
  const prefix = String(lang || "en").toLowerCase();

  const langMatches = voices.filter((v) =>
    String(v.lang || "").toLowerCase().startsWith(prefix)
  );
  const indianMatches = voices.filter((v) =>
    String(v.lang || "").toLowerCase().endsWith("-in")
  );
  const pool =
    langMatches.length > 0
      ? langMatches
      : indianMatches.length > 0
      ? indianMatches
      : voices;

  return (
    pool.find((v) => {
      const name = String(v.name || "").toLowerCase();
      return FEMALE_NAME_HINTS.some((hint) => name.includes(hint));
    }) || pool[0]
  );
}

export function speakText(text, lang = "en", onStart, onEnd) {
  const safeStart = typeof onStart === "function" ? onStart : () => {};
  const safeEnd = typeof onEnd === "function" ? onEnd : () => {};

  if (
    !text ||
    typeof window === "undefined" ||
    !("speechSynthesis" in window) ||
    typeof SpeechSynthesisUtterance === "undefined"
  ) {
    safeEnd();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  } catch {
    // Ignore synth state errors
  }

  const normalizedLang = String(lang || "en").toLowerCase().slice(0, 2);
  const utterance = new SpeechSynthesisUtterance(String(text));
  utterance.lang = SPEECH_LOCALE_MAP[normalizedLang] || "en-IN";
  utterance.rate = 0.92;
  utterance.pitch = 1.1;

  try {
    const voices = window.speechSynthesis.getVoices();
    const matched = pickFemaleFallbackVoice(voices, normalizedLang);
    if (matched) {
      utterance.voice = matched;
      utterance.lang = matched.lang;
    }
  } catch {
    // Ignore voice query errors
  }

  let ended = false;
  const done = () => {
    if (ended) return;
    ended = true;
    safeEnd();
  };

  utterance.onstart = () => {
    safeStart();
  };
  utterance.onend = () => {
    done();
  };
  utterance.onerror = (event) => {
    if (event?.error === "interrupted" || event?.error === "canceled") return;
    done();
  };

  try {
    window.speechSynthesis.speak(utterance);
  } catch {
    done();
  }
}

export function stopSpeech() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
  }
}
