import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  User,
  Calendar,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Users,
  Volume2,
  VolumeX,
  Loader2,
  Sparkles,
  Mic,
  MicOff,
  Save,
  Clock,
  PlayCircle,
} from "lucide-react";
import { COUNTRY_CODES, speakText, stopSpeech } from "../utils/countryAndSpeech";
import {
  isAutoHumanVoiceEnabled,
  getPageMottoAndQuestion,
  speakHumanConversational,
} from "../utils/humanVoiceAssistant";
import { registerUserDynamic } from "../services/api";

const ALPHABET_REGEX = /^[A-Za-z\s]+$/;
const VOICE_LIMIT_SECONDS = 300; // 5 minutes talk time

const FIELD_ORDER = [
  "motherName",
  "motherPhone",
  "husbandName",
  "husbandPhone",
  "relativeName",
  "relativePhone",
  "pregnancyStartDate",
];

const SLIDES = [
  {
    src: "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcQQyxhiLDrLn1buRz3n347zJ5ZbUtzJ_bg0qz_qAILQYYTiqAYw9LySgf0iZyt9RaIOKjALk2nb61R4OrY",
    alt: "Expecting mother smiling in soft pink attire",
    caption: "Step-by-step voice guidance in Telugu, Hindi & English",
  },
  {
    src: "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcQOjXyv-dm2wIbnhpX-8uDGAUq20NcMzsJxbc2cExFh0K0Erl5OLs7z9Mzj0mNyLxmM9BFMMrTB5hJfwYY",
    alt: "Fresh fruits and vegetables prepared for maternal nutrition",
    caption: "Trimester-aware nutrition & daily care reminders",
  },
];

const LANGUAGES = [
  { code: "te", native: "తెలుగు", name: "Telugu", speechLocale: "te-IN" },
  { code: "hi", native: "हिंदी", name: "Hindi", speechLocale: "hi-IN" },
  { code: "en", native: "English", name: "English", speechLocale: "en-IN" },
];

const FIELD_PROMPTS = {
  motherName: {
    en: "Please enter or say the expecting mother's name.",
    hi: "कृपया गर्भवती माँ का नाम बताइए।",
    te: "దయచేసి గర్భిణీ తల్లి పేరు చెప్పండి.",
  },
  motherPhone: {
    en: "Please enter or say the mother's mobile number.",
    hi: "कृपया माँ का मोबाइल नंबर बताइए।",
    te: "దయచేసి తల్లి మొబైల్ నంబర్ చెప్పండి.",
  },
  husbandName: {
    en: "Please enter or say the husband's name.",
    hi: "कृपया पति का नाम बताइए।",
    te: "దయచేసి భర్త పేరు చెప్పండి.",
  },
  husbandPhone: {
    en: "Please enter or say the husband's mobile number.",
    hi: "कृपया पति का मोबाइल नंबर बताइए।",
    te: "దయచేసి భర్త మొబైల్ నంబర్ చెప్పండి.",
  },
  relativeName: {
    en: "Please enter or say the emergency relative's name.",
    hi: "कृपया आपातकालीन रिश्तेदार का नाम बताइए।",
    te: "దయచేసి అత్యవసర బంధువు పేరు చెప్పండి.",
  },
  relativePhone: {
    en: "Please enter or say the emergency relative's mobile number.",
    hi: "कृपया आपातकालीन रिश्तेदार का मोबाइल नंबर बताइए।",
    te: "దయచేసి అత్యవసర బంధువు మొబైల్ నంబర్ చెప్పండి.",
  },
  pregnancyStartDate: {
    en: "Please select or say the pregnancy start date, like 15 March 2026.",
    hi: "कृपया गर्भावस्था शुरू होने की तारीख बताइए, जैसे 15 मार्च 2026।",
    te: "దయచేసి గర్భధారణ ప్రారంభ తేదీ చెప్పండి, ఉదాహరణకు 15 మార్చి 2026.",
  },
};

const TELUGU_TO_LATIN = {
  "అ": "a", "ఆ": "aa", "ఇ": "i", "ఈ": "ee", "ఉ": "u", "ఊ": "oo",
  "ఋ": "ru", "ఎ": "e", "ఏ": "ae", "ఐ": "ai", "ఒ": "o", "ఓ": "oa", "ఔ": "au",
  "క": "k", "ఖ": "kh", "గ": "g", "ఘ": "gh", "ఙ": "n",
  "చ": "ch", "ఛ": "chh", "జ": "j", "ఝ": "jh", "ఞ": "ny",
  "ట": "t", "ఠ": "th", "డ": "d", "ఢ": "dh", "ణ": "n",
  "త": "t", "థ": "th", "ద": "d", "ధ": "dh", "న": "n",
  "ప": "p", "ఫ": "ph", "బ": "b", "భ": "bh", "మ": "m",
  "య": "y", "ర": "r", "ల": "l", "ళ": "l", "వ": "v",
  "శ": "sh", "ష": "sh", "స": "s", "హ": "h",
  "ా": "a", "ి": "i", "ీ": "ee", "ు": "u", "ూ": "oo",
  "ృ": "ru", "ె": "e", "ే": "ae", "ై": "ai", "ొ": "o", "ో": "o", "ౌ": "au",
  "ం": "m", "ః": "h", "్": "",
};

const DEVANAGARI_TO_LATIN = {
  "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo",
  "ऋ": "ri", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au",
  "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "n",
  "च": "ch", "छ": "chh", "ज": "j", "झ": "jh", "ञ": "ny",
  "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n",
  "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
  "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m",
  "य": "y", "र": "r", "ल": "l", "ळ": "l", "व": "v",
  "श": "sh", "ष": "sh", "स": "s", "ह": "h",
  "ा": "a", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo",
  "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au",
  "ं": "n", "ः": "h", "्": "",
};

const SPOKEN_NAME_TRANSLATIONS = {
  "లక్ష్మి": "Lakshmi",
  "లక్ష్మీ": "Lakshmi",
  "లక్ష్మి దేవి": "Lakshmi Devi",
  "బాల్మణి": "Balmani",
  "బాలమణి": "Balamani",
  "కార్తీక్": "Karthik",
  "కార్తీక్ రావు": "Karthik Rao",
  "పద్మ": "Padma",
  "పద్మ కుమారి": "Padma Kumari",
  "రమేష్": "Ramesh",
  "సురేష్": "Suresh",
  "అనిత": "Anitha",
  "కవిత": "Kavitha",
  "लक्ष्मी": "Lakshmi",
  "लक्ष्मी देवी": "Lakshmi Devi",
  "कार्तिक": "Karthik",
  "कार्तिक राव": "Karthik Rao",
  "पद्मा": "Padma",
  "पद्मा कुमारी": "Padma Kumari",
};

const SPOKEN_DIGIT_WORDS = {
  zero: "0", oh: "0", o: "0", sunna: "0", sunya: "0", शून्य: "0", సున్నా: "0",
  one: "1", first: "1", ek: "1", okati: "1", ఒకటి: "1", एक: "1",
  two: "2", second: "2", do: "2", rendu: "2", రెండు: "2", दो: "2",
  three: "3", third: "3", teen: "3", moodu: "3", మూడు: "3", तीन: "3",
  four: "4", fourth: "4", char: "4", nalugu: "4", నాలుగు: "4", चार: "4",
  five: "5", fifth: "5", panch: "5", aidu: "5", ఐదు: "5", पांच: "5", पाँच: "5",
  six: "6", sixth: "6", chhe: "6", chhah: "6", aaru: "6", ఆరు: "6", छह: "6", छ: "6",
  seven: "7", seventh: "7", saat: "7", edu: "7", ఏడు: "7", सात: "7",
  eight: "8", eighth: "8", aath: "8", enimidi: "8", ఎనిమిది: "8", आठ: "8",
  nine: "9", ninth: "9", nau: "9", tommidi: "9", తొమ్మిది: "9", नौ: "9",
};

const MONTH_NAME_MAP = {
  jan: 1, january: 1, జనవరి: 1, जनवरी: 1,
  feb: 2, february: 2, ఫిబ్రవరి: 2, फ़रवरी: 2, फरवरी: 2,
  mar: 3, march: 3, మార్చి: 3, मार्च: 3,
  apr: 4, april: 4, ఏప్రిల్: 4, अप्रैल: 4,
  may: 5, మే: 5, मई: 5,
  jun: 6, june: 6, జూన్: 6, जून: 6,
  jul: 7, july: 7, జూలై: 7, जुलाई: 7,
  aug: 8, august: 8, ఆగస్టు: 8, अगस्त: 8,
  sep: 9, sept: 9, september: 9, సెప్టెంబర్: 9, सितंबर: 9, सितम्बर: 9,
  oct: 10, october: 10, అక్టోబర్: 10, अक्टूबर: 10, अक्तूबर: 10,
  nov: 11, november: 11, నవంబర్: 11, नवंबर: 11, नवम्बर: 11,
  dec: 12, december: 12, డిసెంబర్: 12, दिसंबर: 12, दिसम्बर: 12,
};

function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Number(totalSeconds) || 0);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function transliterateIndicToLatin(text) {
  let out = "";
  for (const ch of String(text || "")) {
    if (Object.prototype.hasOwnProperty.call(TELUGU_TO_LATIN, ch)) {
      out += TELUGU_TO_LATIN[ch];
    } else if (Object.prototype.hasOwnProperty.call(DEVANAGARI_TO_LATIN, ch)) {
      out += DEVANAGARI_TO_LATIN[ch];
    } else {
      out += ch;
    }
  }
  return out;
}

function normalizeSpokenName(rawTranscript) {
  const trimmed = String(rawTranscript || "").trim();
  if (!trimmed) return "";

  if (SPOKEN_NAME_TRANSLATIONS[trimmed]) {
    return SPOKEN_NAME_TRANSLATIONS[trimmed];
  }

  const words = trimmed.split(/\s+/);
  const translatedWords = words.map((w) => {
    const cleanWord = w.replace(/[.,!?]/g, "");
    if (SPOKEN_NAME_TRANSLATIONS[cleanWord]) {
      return SPOKEN_NAME_TRANSLATIONS[cleanWord];
    }
    if (/^[A-Za-z]+$/.test(cleanWord)) {
      return cleanWord.charAt(0).toUpperCase() + cleanWord.slice(1).toLowerCase();
    }
    const latin = transliterateIndicToLatin(cleanWord)
      .replace(/[^A-Za-z]/g, "")
      .trim();
    return latin ? latin.charAt(0).toUpperCase() + latin.slice(1).toLowerCase() : "";
  });

  return translatedWords.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

function extractDigitsFromSpeech(rawTranscript) {
  const text = String(rawTranscript || "").toLowerCase();
  const tokens = text.split(/[\s,.-]+/).filter(Boolean);
  let digits = "";

  for (const tok of tokens) {
    if (/^\d+$/.test(tok)) {
      digits += tok;
    } else if (Object.prototype.hasOwnProperty.call(SPOKEN_DIGIT_WORDS, tok)) {
      digits += SPOKEN_DIGIT_WORDS[tok];
    } else {
      const inlineDigits = tok.replace(/\D/g, "");
      if (inlineDigits) digits += inlineDigits;
    }
  }

  return digits.slice(0, 15);
}

function isValidCalendarDate(y, m, d) {
  const year = Number(y);
  const month = Number(m);
  const day = Number(d);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (year < 2020 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

function formatIso(year, month, day) {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function parseSpokenDateToIso(transcript, todayStr) {
  const raw = String(transcript || "").trim();
  if (!raw) return "";

  // 1. Direct YYYY-MM-DD or YYYY/MM/DD
  const ymd = raw.match(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/);
  if (ymd) {
    const y = Number(ymd[1]);
    const m = Number(ymd[2]);
    const d = Number(ymd[3]);
    if (isValidCalendarDate(y, m, d)) {
      const iso = formatIso(y, m, d);
      if (iso <= todayStr) return iso;
    }
  }

  // 2. DD/MM/YYYY, DD-MM-YYYY, or DD.MM.YYYY (standard in India)
  const dmy = raw.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b/);
  if (dmy) {
    const d = Number(dmy[1]);
    const m = Number(dmy[2]);
    let y = Number(dmy[3]);
    if (y < 100) y += 2000;
    if (isValidCalendarDate(y, m, d)) {
      const iso = formatIso(y, m, d);
      if (iso <= todayStr) return iso;
    }
  }

  // 3. Month name + day + optional year (English, Telugu, Hindi)
  const cleanedTokens = raw
    .toLowerCase()
    .replace(/(st|nd|rd|th)\b/g, "")
    .replace(/[,.-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  let foundMonth = null;
  const numbers = [];

  for (const tok of cleanedTokens) {
    if (Object.prototype.hasOwnProperty.call(MONTH_NAME_MAP, tok)) {
      foundMonth = MONTH_NAME_MAP[tok];
    } else if (/^\d+$/.test(tok)) {
      numbers.push(Number(tok));
    } else if (Object.prototype.hasOwnProperty.call(SPOKEN_DIGIT_WORDS, tok)) {
      numbers.push(Number(SPOKEN_DIGIT_WORDS[tok]));
    }
  }

  const todayParts = todayStr.split("-");
  const defaultYear = Number(todayParts[0]) || new Date().getFullYear();

  if (foundMonth && numbers.length >= 1) {
    const dayNum = numbers[0];
    let yearNum = numbers.find((n) => n >= 100);
    if (!yearNum && numbers.length >= 2) {
      const twoDigitYear = numbers[numbers.length - 1];
      if (twoDigitYear >= 20 && twoDigitYear <= 99) {
        yearNum = 2000 + twoDigitYear;
      }
    }
    if (!yearNum) {
      yearNum = defaultYear;
    }

    if (isValidCalendarDate(yearNum, foundMonth, dayNum)) {
      const iso = formatIso(yearNum, foundMonth, dayNum);
      if (iso <= todayStr) return iso;
    }
  }

  // 4. Fallback native Date parser for ISO/English strings
  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    const yyyy = parsed.getFullYear();
    const mm = parsed.getMonth() + 1;
    const dd = parsed.getDate();
    if (isValidCalendarDate(yyyy, mm, dd)) {
      const iso = formatIso(yyyy, mm, dd);
      if (iso <= todayStr) return iso;
    }
  }

  return "";
}

function isSaveVoiceCommand(rawText) {
  const lower = String(rawText || "").toLowerCase().trim();
  return (
    /\b(save|save form|submit|register|done)\b/.test(lower) ||
    /సేవ్|సబ్మిట్|నమోదు/.test(lower) ||
    /सेव|जमा|रजिस्टर/.test(lower)
  );
}

function extractMultiFieldPatch(rawTranscript, todayStr) {
  const text = String(rawTranscript || "").trim();
  if (!text) return null;

  const patch = {};

  const motherNameMatch = text.match(
    /(?:mother\s*name|మదర్\s*నేమ్|తల్లి\s*పేరు|माँ\s*का\s*नाम)\s+(.+?)(?=\s+(?:mother\s*mobile|మదర్\s*మొబైల్|తల్లి\s*(?:మొబైల్|ఫోన్)|माँ\s*का\s*(?:मोबाइल|फ़ोन)|husband|హస్బెండ్|భర్త|पति|relative|రేటివ్|రిలేటివ్|బంధువు|रिश्तेदार|date|తేదీ|तारीख)|$)/i
  );
  if (motherNameMatch) {
    const val = normalizeSpokenName(motherNameMatch[1]);
    if (val) patch.motherName = val;
  }

  const motherPhoneMatch = text.match(
    /(?:mother\s*mobile(?:\s*number)?|మదర్\s*మొబైల్(?:\s*నంబర్)?|తల్లి\s*(?:మొబైల్|ఫోన్)(?:\s*నంబర్)?|माँ\s*का\s*(?:मोबाइल|फ़ोन)(?:\s*नंबर)?)\s+([0-9\s]+)/i
  );
  if (motherPhoneMatch) {
    const digits = extractDigitsFromSpeech(motherPhoneMatch[1]);
    if (digits.length >= 7) patch.motherPhone = digits;
  }

  const husbandNameMatch = text.match(
    /(?:husband\s*name|హస్బెండ్\s*నేమ్|భర్త\s*పేరు|पति\s*का\s*नाम)\s+(.+?)(?=\s+(?:husband\s*mobile|హస్బెండ్\s*మొబైల్|భర్త\s*(?:మొబైల్|ఫోన్)|पति\s*का\s*(?:मोबाइल|फ़ोन)|relative|రేటివ్|రిలేటివ్|బంధువు|रिश्तेदार|date|తేదీ|तारीख)|$)/i
  );
  if (husbandNameMatch) {
    const val = normalizeSpokenName(husbandNameMatch[1]);
    if (val) patch.husbandName = val;
  }

  const husbandPhoneMatch = text.match(
    /(?:husband\s*mobile(?:\s*number)?|హస్బెండ్\s*మొబైల్(?:\s*నంబర్)?|భర్త\s*(?:మొబైల్|ఫోన్)(?:\s*నంబర్)?|पति\s*का\s*(?:मोबाइल|फ़ोन)(?:\s*नंबर)?)\s+([0-9\s]+)/i
  );
  if (husbandPhoneMatch) {
    const digits = extractDigitsFromSpeech(husbandPhoneMatch[1]);
    if (digits.length >= 7) patch.husbandPhone = digits;
  }

  const relativeNameMatch = text.match(
    /(?:(?:emergency\s*)?relative\s*name|(?:ఎమర్జెన్సీ\s*)?(?:రేటివ్|రిలేటివ్|బంధువు)\s*(?:నేమ్|పేరు)|आपातकालीन\s*रिश्तेदार\s*का\s*नाम|रिश्तेदार\s*का\s*नाम)\s+(.+?)(?=\s+(?:(?:emergency\s*)?relative\s*mobile|(?:ఎమర్జెన్సీ\s*)?(?:రేటివ్|రిలేటివ్|బంధువు)\s*(?:మొబైల్|ఫోన్|నంబర్)|रिश्तेदार\s*का\s*(?:मोबाइल|फ़ोन)|date|తేదీ|तारीख)|$)/i
  );
  if (relativeNameMatch) {
    const val = normalizeSpokenName(relativeNameMatch[1]);
    if (val) patch.relativeName = val;
  }

  const relativePhoneMatch = text.match(
    /(?:(?:emergency\s*)?relative\s*mobile(?:\s*number)?|(?:ఎమర్జెన్సీ\s*)?(?:రేటివ్|రిలేటివ్|బంధువు)\s*(?:మొబైల్|ఫోన్)?\s*(?:నంబర్)?|रिश्तेदार\s*का\s*(?:मोबाइल|फ़ोन)(?:\s*नंबर)?)\s+([0-9\s]+)/i
  );
  if (relativePhoneMatch) {
    const digits = extractDigitsFromSpeech(relativePhoneMatch[1]);
    if (digits.length >= 7) patch.relativePhone = digits;
  }

  const isoDate = parseSpokenDateToIso(text, todayStr);
  if (isoDate) {
    patch.pregnancyStartDate = isoDate;
  }

  return Object.keys(patch).length > 0 ? patch : null;
}

function validateFormValues(currentForm, todayStr) {
  const errs = {};

  if (!currentForm.motherName.trim()) {
    errs.motherName = "Expecting mother's name is required.";
  } else if (
    !ALPHABET_REGEX.test(currentForm.motherName.trim()) ||
    currentForm.motherName.trim().length < 2
  ) {
    errs.motherName = "Use alphabets only (minimum 2 letters).";
  }

  if (currentForm.motherPhone.length < 7) {
    errs.motherPhone = "Enter a valid mobile number (at least 7 digits).";
  }

  if (!currentForm.husbandName.trim()) {
    errs.husbandName = "Husband's name is required.";
  } else if (
    !ALPHABET_REGEX.test(currentForm.husbandName.trim()) ||
    currentForm.husbandName.trim().length < 2
  ) {
    errs.husbandName = "Use alphabets only (minimum 2 letters).";
  }

  if (currentForm.husbandPhone.length < 7) {
    errs.husbandPhone = "Enter a valid mobile number (at least 7 digits).";
  } else if (
    `${currentForm.husbandDial}${currentForm.husbandPhone}` ===
    `${currentForm.motherDial}${currentForm.motherPhone}`
  ) {
    errs.husbandPhone = "Husband's number must differ from Mother's number.";
  }

  if (!currentForm.relativeName.trim()) {
    errs.relativeName = "Emergency relative's name is required.";
  } else if (
    !ALPHABET_REGEX.test(currentForm.relativeName.trim()) ||
    currentForm.relativeName.trim().length < 2
  ) {
    errs.relativeName = "Use alphabets only (minimum 2 letters).";
  }

  if (currentForm.relativePhone.length < 7) {
    errs.relativePhone = "Enter a valid mobile number (at least 7 digits).";
  } else if (
    `${currentForm.relativeDial}${currentForm.relativePhone}` ===
      `${currentForm.motherDial}${currentForm.motherPhone}` ||
    `${currentForm.relativeDial}${currentForm.relativePhone}` ===
      `${currentForm.husbandDial}${currentForm.husbandPhone}`
  ) {
    errs.relativePhone = "Relative's number must be unique for SOS alerts.";
  }

  if (!currentForm.pregnancyStartDate) {
    errs.pregnancyStartDate = "Please select or speak pregnancy start date.";
  } else if (currentForm.pregnancyStartDate > todayStr) {
    errs.pregnancyStartDate = "Pregnancy start date cannot be in the future.";
  }

  return errs;
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const todayStr = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    motherName: "",
    motherDial: "+91",
    motherPhone: "",
    husbandName: "",
    husbandDial: "+91",
    husbandPhone: "",
    relativeName: "",
    relativeDial: "+91",
    relativePhone: "",
    pregnancyStartDate: "",
    language: "te",
  });

  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [voiceNotice, setVoiceNotice] = useState("");
  const [listeningField, setListeningField] = useState(null);
  const [guidedWizardOn, setGuidedWizardOn] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(VOICE_LIMIT_SECONDS);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  const formRef = useRef(form);
  formRef.current = form;

  const sessionIdRef = useRef(0);
  const activeFieldRef = useRef("motherName");
  const listeningActiveRef = useRef(false);
  const guidedWizardRef = useRef(false);
  const recognitionRef = useRef(null);
  const voiceTimerRef = useRef(null);
  const voiceCleanupRef = useRef(null);
  const submitFormFnRef = useRef(null);
  const askNextFieldFnRef = useRef(null);

  const stopVoiceCapture = useCallback(() => {
    sessionIdRef.current += 1;
    listeningActiveRef.current = false;
    guidedWizardRef.current = false;
    setGuidedWizardOn(false);
    setIsSpeaking(false);
    setListeningField(null);
    setSecondsLeft(VOICE_LIMIT_SECONDS);

    if (voiceTimerRef.current) {
      clearInterval(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
    if (voiceCleanupRef.current) {
      const cleanup = voiceCleanupRef.current;
      voiceCleanupRef.current = null;
      cleanup();
    } else {
      stopSpeech();
    }
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      rec.onstart = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.abort();
      } catch {
        // Ignore stop error
      }
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % SLIDES.length);
    }, 4500);

    return () => {
      clearInterval(interval);
      stopVoiceCapture();
    };
  }, [stopVoiceCapture]);

  useEffect(() => {
    if (!isAutoHumanVoiceEnabled()) return;
    const { script, promptText } = getPageMottoAndQuestion("register", form.language);
    setVoiceNotice(promptText);

    const cleanup = speakHumanConversational({
      text: script,
      lang: form.language,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });

    return cleanup;
  }, [form.language]);

  const handleNameChange = (field, value) => {
    const cleaned = value.replace(/[^A-Za-z\s]/g, "");
    setForm((prev) => ({ ...prev, [field]: cleaned }));
    setTouched((prev) => ({ ...prev, [field]: true }));
    setSubmitError("");
  };

  const handlePhoneChange = (field, value) => {
    const cleaned = value.replace(/\D/g, "").slice(0, 15);
    setForm((prev) => ({ ...prev, [field]: cleaned }));
    setTouched((prev) => ({ ...prev, [field]: true }));
    setSubmitError("");
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const listenOnceForField = useCallback(
    (field, langCode, sessionToken, onFinalTranscript) => {
      const SpeechRecognition =
        typeof window !== "undefined" &&
        (window.SpeechRecognition || window.webkitSpeechRecognition);

      if (
        !SpeechRecognition ||
        !listeningActiveRef.current ||
        sessionIdRef.current !== sessionToken
      ) {
        return;
      }

      const localeObj = LANGUAGES.find((l) => l.code === langCode) || LANGUAGES[2];
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = localeObj.speechLocale;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      let handled = false;

      recognition.onstart = () => {
        if (sessionIdRef.current === sessionToken && listeningActiveRef.current) {
          setListeningField(field);
        }
      };

      recognition.onresult = (event) => {
        if (sessionIdRef.current !== sessionToken || !listeningActiveRef.current) return;
        handled = true;
        const transcript = (event.results?.[0]?.[0]?.transcript || "").trim();
        onFinalTranscript(transcript);
      };

      recognition.onerror = (event) => {
        if (sessionIdRef.current !== sessionToken) return;
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          stopVoiceCapture();
          setSubmitError("Microphone permission was denied. Please allow mic access or type below.");
          return;
        }
        if (!handled && listeningActiveRef.current) {
          setTimeout(() => {
            if (listeningActiveRef.current && sessionIdRef.current === sessionToken) {
              listenOnceForField(
                field,
                formRef.current.language,
                sessionToken,
                onFinalTranscript
              );
            }
          }, 300);
        }
      };

      recognition.onend = () => {
        if (sessionIdRef.current !== sessionToken) {
          setListeningField(null);
          return;
        }
        setListeningField(null);
        if (!handled && listeningActiveRef.current) {
          setTimeout(() => {
            if (listeningActiveRef.current && sessionIdRef.current === sessionToken) {
              listenOnceForField(
                field,
                formRef.current.language,
                sessionToken,
                onFinalTranscript
              );
            }
          }, 250);
        }
      };

      try {
        recognition.start();
      } catch {
        // Ignore if already running
      }
    },
    [stopVoiceCapture]
  );

  const findNextIncompleteField = useCallback((candidateForm, startAfterField = null) => {
    const idx = startAfterField ? FIELD_ORDER.indexOf(startAfterField) : -1;
    const ordered =
      idx >= 0
        ? [...FIELD_ORDER.slice(idx + 1), ...FIELD_ORDER.slice(0, idx + 1)]
        : FIELD_ORDER;

    for (const f of ordered) {
      if (f === "motherName" && !candidateForm.motherName.trim()) return f;
      if (f === "motherPhone" && candidateForm.motherPhone.length < 7) return f;
      if (f === "husbandName" && !candidateForm.husbandName.trim()) return f;
      if (f === "husbandPhone" && candidateForm.husbandPhone.length < 7) return f;
      if (f === "relativeName" && !candidateForm.relativeName.trim()) return f;
      if (f === "relativePhone" && candidateForm.relativePhone.length < 7) return f;
      if (f === "pregnancyStartDate" && !candidateForm.pregnancyStartDate) return f;
    }
    return null;
  }, []);

  const processTranscriptForField = useCallback(
    (field, transcript, sessionToken) => {
      if (sessionIdRef.current !== sessionToken || !listeningActiveRef.current) return;
      const text = String(transcript || "").trim();
      if (!text) return;

      if (isSaveVoiceCommand(text)) {
        stopVoiceCapture();
        setVoiceNotice("Saving registration form...");
        if (submitFormFnRef.current) {
          submitFormFnRef.current();
        }
        return;
      }

      const multiPatch = extractMultiFieldPatch(text, todayStr);
      if (multiPatch && Object.keys(multiPatch).length > 1) {
        const merged = { ...formRef.current, ...multiPatch };
        formRef.current = merged;
        setForm(merged);
        setTouched((prev) => ({
          ...prev,
          ...Object.fromEntries(Object.keys(multiPatch).map((k) => [k, true])),
        }));
        setSubmitError("");
        setVoiceNotice("Filled spoken details across fields automatically.");

        const nextMissing = findNextIncompleteField(merged, field);
        if (nextMissing && guidedWizardRef.current && askNextFieldFnRef.current) {
          askNextFieldFnRef.current(nextMissing, sessionToken);
        } else if (!nextMissing && submitFormFnRef.current) {
          stopVoiceCapture();
          setTimeout(() => submitFormFnRef.current(), 400);
        }
        return;
      }

      const sourceText = multiPatch?.[field] || text;
      setTouched((prev) => ({ ...prev, [field]: true }));

      let updatedForm = formRef.current;

      if (field === "motherName" || field === "husbandName" || field === "relativeName") {
        const normalizedName = normalizeSpokenName(sourceText);
        if (normalizedName && ALPHABET_REGEX.test(normalizedName) && normalizedName.length >= 2) {
          updatedForm = { ...formRef.current, [field]: normalizedName };
          formRef.current = updatedForm;
          setForm(updatedForm);
          setSubmitError("");
          setVoiceNotice(`Filled ${field}: "${normalizedName}"`);
        } else {
          setVoiceNotice(`Heard "${text}". Please speak a clear name (at least 2 letters).`);
          if (listeningActiveRef.current && sessionIdRef.current === sessionToken) {
            listenOnceForField(field, formRef.current.language, sessionToken, (t) =>
              processTranscriptForField(field, t, sessionToken)
            );
          }
          return;
        }
      } else if (field === "motherPhone" || field === "husbandPhone" || field === "relativePhone") {
        const digits = extractDigitsFromSpeech(sourceText);
        if (digits.length >= 7) {
          updatedForm = { ...formRef.current, [field]: digits };
          formRef.current = updatedForm;
          setForm(updatedForm);
          setSubmitError("");
          setVoiceNotice(`Filled mobile: ${digits}`);
        } else {
          setVoiceNotice(`Heard "${text}". Please speak all mobile digits.`);
          if (listeningActiveRef.current && sessionIdRef.current === sessionToken) {
            listenOnceForField(field, formRef.current.language, sessionToken, (t) =>
              processTranscriptForField(field, t, sessionToken)
            );
          }
          return;
        }
      } else if (field === "pregnancyStartDate") {
        const isoDate = parseSpokenDateToIso(sourceText, todayStr);
        if (isoDate) {
          updatedForm = { ...formRef.current, pregnancyStartDate: isoDate };
          formRef.current = updatedForm;
          setForm(updatedForm);
          setSubmitError("");
          setVoiceNotice(`Filled pregnancy start date: ${isoDate}`);
        } else {
          setVoiceNotice(
            `Heard "${text}". Please say a valid past/today date like 15 March 2026 or pick on calendar.`
          );
          if (listeningActiveRef.current && sessionIdRef.current === sessionToken) {
            listenOnceForField(field, formRef.current.language, sessionToken, (t) =>
              processTranscriptForField(field, t, sessionToken)
            );
          }
          return;
        }
      }

      if (guidedWizardRef.current && listeningActiveRef.current && sessionIdRef.current === sessionToken) {
        const nextField = findNextIncompleteField(updatedForm, field);
        if (nextField && askNextFieldFnRef.current) {
          askNextFieldFnRef.current(nextField, sessionToken);
        } else {
          stopVoiceCapture();
          setVoiceNotice("All details entered. Saving form automatically...");
          if (submitFormFnRef.current) {
            setTimeout(() => submitFormFnRef.current(), 450);
          }
        }
      }
    },
    [findNextIncompleteField, listenOnceForField, stopVoiceCapture, todayStr]
  );

  const askFieldAndListen = useCallback(
    (field, sessionToken) => {
      if (!listeningActiveRef.current || sessionIdRef.current !== sessionToken) return;
      activeFieldRef.current = field;
      const currentLang = formRef.current.language || "en";
      const promptObj = FIELD_PROMPTS[field];
      const questionText = promptObj?.[currentLang] || promptObj?.en || "Please speak your entry.";
      setVoiceNotice(questionText);

      if (voiceCleanupRef.current) {
        const prevCleanup = voiceCleanupRef.current;
        voiceCleanupRef.current = null;
        prevCleanup();
      }

      voiceCleanupRef.current = speakHumanConversational({
        text: questionText,
        lang: currentLang,
        onStart: () => {
          if (sessionIdRef.current === sessionToken && listeningActiveRef.current) {
            setIsSpeaking(true);
          }
        },
        onEnd: () => {
          if (sessionIdRef.current !== sessionToken || !listeningActiveRef.current) return;
          setIsSpeaking(false);
          listenOnceForField(field, formRef.current.language, sessionToken, (t) =>
            processTranscriptForField(field, t, sessionToken)
          );
        },
      });
    },
    [listenOnceForField, processTranscriptForField]
  );

  askNextFieldFnRef.current = askFieldAndListen;

  const startVoiceSession = useCallback(
    (startField = "motherName", enableGuidedWizard = false) => {
      const SpeechRecognition =
        typeof window !== "undefined" &&
        (window.SpeechRecognition || window.webkitSpeechRecognition);

      if (!SpeechRecognition) {
        setSubmitError("Voice input is not supported in this browser. Please type directly below.");
        return;
      }

      stopVoiceCapture();
      const nextToken = sessionIdRef.current;
      listeningActiveRef.current = true;
      guidedWizardRef.current = enableGuidedWizard;
      setGuidedWizardOn(enableGuidedWizard);
      activeFieldRef.current = startField;
      setListeningField(startField);
      setSecondsLeft(VOICE_LIMIT_SECONDS);

      let remaining = VOICE_LIMIT_SECONDS;
      voiceTimerRef.current = setInterval(() => {
        if (sessionIdRef.current !== nextToken) return;
        remaining -= 1;
        setSecondsLeft(Math.max(0, remaining));
        if (remaining <= 0) {
          stopVoiceCapture();
          setVoiceNotice("5-minute voice window finished. Click Save Form when ready.");
        }
      }, 1000);

      askFieldAndListen(startField, nextToken);
    },
    [askFieldAndListen, stopVoiceCapture]
  );

  const handleVoiceFillField = (field) => {
    if (listeningActiveRef.current && activeFieldRef.current === field && !guidedWizardRef.current) {
      stopVoiceCapture();
      setVoiceNotice("Voice listening stopped.");
      return;
    }
    startVoiceSession(field, false);
  };

  const handleGuidedVoiceFill = () => {
    if (guidedWizardRef.current) {
      stopVoiceCapture();
      setVoiceNotice("Guided voice fill stopped.");
      return;
    }
    const firstMissing = findNextIncompleteField(formRef.current) || "motherName";
    startVoiceSession(firstMissing, true);
  };

  const pregnancyProgress = useMemo(() => {
    if (!form.pregnancyStartDate) return null;
    const start = new Date(`${form.pregnancyStartDate}T00:00:00`);
    const now = new Date();
    if (Number.isNaN(start.getTime()) || start > now) return null;

    const diffDays = Math.floor((now - start) / (1000 * 60 * 60 * 24));
    const weeks = Math.max(1, Math.floor(diffDays / 7));
    const month = Math.min(9, Math.max(1, Math.ceil(weeks / 4.33)));
    const trimester =
      month <= 3 ? "1st Trimester" : month <= 6 ? "2nd Trimester" : "3rd Trimester";
    return { weeks, month, trimester };
  }, [form.pregnancyStartDate]);

  const errors = useMemo(() => validateFormValues(form, todayStr), [form, todayStr]);
  const isFormValid = Object.keys(errors).length === 0;

  const handleVoiceGuide = () => {
    if (isSpeaking) {
      if (voiceCleanupRef.current) {
        const prevCleanup = voiceCleanupRef.current;
        voiceCleanupRef.current = null;
        prevCleanup();
      }
      stopSpeech();
      setIsSpeaking(false);
      return;
    }

    const { script } = getPageMottoAndQuestion("register", form.language);
    voiceCleanupRef.current = speakHumanConversational({
      text: script,
      lang: form.language,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const persistSavedFormAndMealStarter = (savedUser, currentForm) => {
    localStorage.setItem("amma_user_profile", JSON.stringify(savedUser));
    localStorage.setItem("amma_active_phone", savedUser.fullMotherPhone);
    localStorage.setItem("amma_saved_registration_form", JSON.stringify(currentForm));

    const existingMealsRaw = localStorage.getItem("amma_saved_meals");
    if (!existingMealsRaw) {
      const starterMealRecord = [
        {
          id: `meal-init-${Date.now()}`,
          motherName: savedUser.motherName,
          date: todayStr,
          slot: "Morning",
          mealSummary: "Warm water, soaked almonds, Ragi/Idli & Folic Acid",
          savedAt: new Date().toISOString(),
        },
      ];
      localStorage.setItem("amma_saved_meals", JSON.stringify(starterMealRecord));
    }
  };

  const executeSaveForm = useCallback(async () => {
    const currentForm = formRef.current;
    setTouched({
      motherName: true,
      motherPhone: true,
      husbandName: true,
      husbandPhone: true,
      relativeName: true,
      relativePhone: true,
      pregnancyStartDate: true,
    });

    const currentErrors = validateFormValues(currentForm, todayStr);
    if (Object.keys(currentErrors).length > 0) {
      const firstError = Object.values(currentErrors)[0];
      setSubmitError(firstError || "Please fill all required fields accurately before saving.");
      return;
    }

    stopVoiceCapture();
    setSubmitError("");
    setIsSubmitting(true);

    try {
      const savedUser = await registerUserDynamic({
        ...currentForm,
        motherName: currentForm.motherName.trim(),
        husbandName: currentForm.husbandName.trim(),
        relativeName: currentForm.relativeName.trim(),
      });

      persistSavedFormAndMealStarter(savedUser, currentForm);

      const savedMsg =
        currentForm.language === "te"
          ? "రిజిస్ట్రేషన్ సేవ్ అయింది. దయచేసి లాగిన్ పేజీకి వెళ్లండి."
          : currentForm.language === "hi"
          ? "पंजीकरण सेव हो गया है। कृपया लॉगिन पेज पर जाएँ।"
          : "Registration saved. Please proceed to login.";

      speakText(savedMsg, currentForm.language);

      navigate("/login", {
        state: {
          prefillPhone: savedUser.fullMotherPhone,
          language: currentForm.language,
        },
      });
    } catch (err) {
      setSubmitError(err.message || "Unable to complete registration.");
    } finally {
      setIsSubmitting(false);
    }
  }, [navigate, stopVoiceCapture, todayStr]);

  submitFormFnRef.current = executeSaveForm;

  const handleSubmit = async (e) => {
    e.preventDefault();
    await executeSaveForm();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-white to-rose-100 flex items-center justify-center p-3 sm:p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="w-full max-w-6xl bg-white rounded-3xl shadow-xl shadow-pink-200/60 overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-pink-200"
      >
        {/* Left Pink & White Showcase */}
        <div className="lg:col-span-5 bg-gradient-to-b from-pink-500 via-rose-500 to-pink-600 text-white p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-5">
              <span className="inline-flex items-center gap-2 bg-white/20 border border-white/30 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide">
                <Heart className="w-3.5 h-3.5 fill-white text-white" />
                AMMA CARE
              </span>
              <button
                type="button"
                onClick={handleVoiceGuide}
                className="inline-flex items-center gap-1.5 bg-white text-pink-600 hover:bg-pink-50 px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-sm transition cursor-pointer"
              >
                {isSpeaking ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
                <span>{isSpeaking ? "Stop" : "Voice Guide"}</span>
              </button>
            </div>

            <div className="relative h-48 sm:h-56 w-full rounded-2xl overflow-hidden border-2 border-white/40 shadow-md mb-5 bg-pink-100">
              <AnimatePresence mode="wait">
                <motion.img
                  key={SLIDES[slideIndex].src}
                  src={SLIDES[slideIndex].src}
                  alt={SLIDES[slideIndex].alt}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.55 }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-pink-950/75 via-pink-900/35 to-transparent p-3 flex items-end justify-between gap-2">
                <p className="text-[11px] font-medium text-white">
                  {SLIDES[slideIndex].caption}
                </p>
                <div className="flex gap-1.5 shrink-0">
                  {SLIDES.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Slide ${idx + 1}`}
                      onClick={() => setSlideIndex(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        slideIndex === idx ? "w-5 bg-white" : "w-2 bg-white/55"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
              Register Your Family Care Profile
            </h1>
            <p className="text-pink-50 text-xs sm:text-sm mt-2.5 leading-relaxed">
              Ask field-by-field in Telugu, Hindi, or English, fill each box automatically by voice,
              and save when ready.
            </p>

            <div className="mt-6 space-y-3 text-xs sm:text-sm">
              <div className="flex items-start gap-2.5 bg-white/10 rounded-2xl p-3 border border-white/15">
                <ShieldCheck className="w-4 h-4 text-pink-100 shrink-0 mt-0.5" />
                <span>Step-by-step voice questions in your selected language with auto-save.</span>
              </div>
              <div className="flex items-start gap-2.5 bg-white/10 rounded-2xl p-3 border border-white/15">
                <Sparkles className="w-4 h-4 text-pink-100 shrink-0 mt-0.5" />
                <span>Register first → Login next → Welcome voice plays after login.</span>
              </div>
            </div>
          </div>

          {pregnancyProgress && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 bg-white text-pink-950 rounded-2xl p-4 shadow-md"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-pink-600">
                <span>DETECTED STAGE</span>
                <span className="bg-pink-100 text-pink-700 px-2.5 py-0.5 rounded-full">
                  {pregnancyProgress.trimester}
                </span>
              </div>
              <p className="text-xl font-bold mt-1">
                Month {pregnancyProgress.month}{" "}
                <span className="text-sm font-medium text-pink-600">
                  (Week {pregnancyProgress.weeks})
                </span>
              </p>
            </motion.div>
          )}
        </div>

        {/* Right Pink & White Form */}
        <div className="lg:col-span-7 p-5 sm:p-8 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-5 mb-6 border-b border-pink-100">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-pink-950">Create Amma Profile</h2>
              <p className="text-xs text-pink-700/75 mt-0.5">
                Up to 5:00 mins voice fill • Guided field-by-field or single-field mic
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleGuidedVoiceFill}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
                  guidedWizardOn
                    ? "bg-rose-600 text-white border-rose-600"
                    : "bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200"
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>{guidedWizardOn ? "Stop Auto-Fill" : "Auto-Fill All (Voice)"}</span>
              </button>
              <Link
                to="/login"
                className="text-xs font-semibold text-pink-600 hover:text-pink-700 bg-pink-50 hover:bg-pink-100 border border-pink-200 px-3.5 py-2 rounded-full transition"
              >
                Login →
              </Link>
            </div>
          </div>

          {listeningField && (
            <div className="mb-4 flex items-center justify-between gap-2 bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold px-4 py-2.5 rounded-2xl">
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-rose-600 shrink-0" />
                Listening ({formatCountdown(secondsLeft)} left) • Field: {listeningField}
              </span>
              <button
                type="button"
                onClick={stopVoiceCapture}
                className="text-rose-700 underline text-xs cursor-pointer"
              >
                Stop Mic
              </button>
            </div>
          )}

          {voiceNotice && (
            <div className="mb-4 flex items-center justify-between gap-2 bg-pink-50 border border-pink-200 text-pink-900 text-xs font-medium px-4 py-2.5 rounded-2xl">
              <span className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-pink-600 shrink-0" />
                {voiceNotice}
              </span>
              <button
                type="button"
                onClick={() => setVoiceNotice("")}
                className="text-pink-600 font-bold text-xs cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="mb-5 flex items-center gap-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium px-4 py-3 rounded-2xl"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5" noValidate>
            {/* Language Selector */}
            <div>
              <label className="block text-xs font-semibold text-pink-900 mb-2">
                Voice & Caretaker Language
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {LANGUAGES.map((lang) => {
                  const selected = form.language === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, language: lang.code }))}
                      className={`p-2.5 sm:p-3 rounded-2xl border text-left transition cursor-pointer ${
                        selected
                          ? "border-pink-500 bg-pink-50 ring-2 ring-pink-200 shadow-xs"
                          : "border-pink-100 bg-white hover:bg-pink-50/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-pink-950">{lang.native}</span>
                        {selected && <CheckCircle2 className="w-4 h-4 text-pink-600" />}
                      </div>
                      <p className="text-[11px] text-pink-700/80 mt-0.5">{lang.name}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mother */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              <NameField
                label="Expecting Mother Name"
                icon={<User className="w-4 h-4" />}
                placeholder="e.g. Lakshmi Devi"
                value={form.motherName}
                onChange={(val) => handleNameChange("motherName", val)}
                onFocus={() => {
                  activeFieldRef.current = "motherName";
                }}
                onBlur={() => handleBlur("motherName")}
                onVoiceFill={() => handleVoiceFillField("motherName")}
                isListening={listeningField === "motherName"}
                error={touched.motherName && errors.motherName}
                valid={touched.motherName && !errors.motherName}
              />
              <CountryPhoneField
                label="Mother Mobile"
                dial={form.motherDial}
                onDialChange={(dial) => {
                  setForm((prev) => ({ ...prev, motherDial: dial }));
                  setTouched((prev) => ({ ...prev, motherPhone: true }));
                }}
                phone={form.motherPhone}
                onPhoneChange={(val) => handlePhoneChange("motherPhone", val)}
                onFocus={() => {
                  activeFieldRef.current = "motherPhone";
                }}
                onBlur={() => handleBlur("motherPhone")}
                onVoiceFill={() => handleVoiceFillField("motherPhone")}
                isListening={listeningField === "motherPhone"}
                error={touched.motherPhone && errors.motherPhone}
                valid={touched.motherPhone && !errors.motherPhone}
              />
            </div>

            {/* Husband */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              <NameField
                label="Husband Name"
                icon={<User className="w-4 h-4" />}
                placeholder="e.g. Karthik Rao"
                value={form.husbandName}
                onChange={(val) => handleNameChange("husbandName", val)}
                onFocus={() => {
                  activeFieldRef.current = "husbandName";
                }}
                onBlur={() => handleBlur("husbandName")}
                onVoiceFill={() => handleVoiceFillField("husbandName")}
                isListening={listeningField === "husbandName"}
                error={touched.husbandName && errors.husbandName}
                valid={touched.husbandName && !errors.husbandName}
              />
              <CountryPhoneField
                label="Husband Mobile"
                dial={form.husbandDial}
                onDialChange={(dial) => {
                  setForm((prev) => ({ ...prev, husbandDial: dial }));
                  setTouched((prev) => ({ ...prev, husbandPhone: true }));
                }}
                phone={form.husbandPhone}
                onPhoneChange={(val) => handlePhoneChange("husbandPhone", val)}
                onFocus={() => {
                  activeFieldRef.current = "husbandPhone";
                }}
                onBlur={() => handleBlur("husbandPhone")}
                onVoiceFill={() => handleVoiceFillField("husbandPhone")}
                isListening={listeningField === "husbandPhone"}
                error={touched.husbandPhone && errors.husbandPhone}
                valid={touched.husbandPhone && !errors.husbandPhone}
              />
            </div>

            {/* Emergency Relative */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              <NameField
                label="Emergency Relative Name"
                icon={<Users className="w-4 h-4" />}
                placeholder="e.g. Padma Kumari"
                value={form.relativeName}
                onChange={(val) => handleNameChange("relativeName", val)}
                onFocus={() => {
                  activeFieldRef.current = "relativeName";
                }}
                onBlur={() => handleBlur("relativeName")}
                onVoiceFill={() => handleVoiceFillField("relativeName")}
                isListening={listeningField === "relativeName"}
                error={touched.relativeName && errors.relativeName}
                valid={touched.relativeName && !errors.relativeName}
              />
              <CountryPhoneField
                label="Emergency Relative Mobile"
                dial={form.relativeDial}
                onDialChange={(dial) => {
                  setForm((prev) => ({ ...prev, relativeDial: dial }));
                  setTouched((prev) => ({ ...prev, relativePhone: true }));
                }}
                phone={form.relativePhone}
                onPhoneChange={(val) => handlePhoneChange("relativePhone", val)}
                onFocus={() => {
                  activeFieldRef.current = "relativePhone";
                }}
                onBlur={() => handleBlur("relativePhone")}
                onVoiceFill={() => handleVoiceFillField("relativePhone")}
                isListening={listeningField === "relativePhone"}
                error={touched.relativePhone && errors.relativePhone}
                valid={touched.relativePhone && !errors.relativePhone}
              />
            </div>

            {/* Pregnancy Start Date */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-pink-900">
                  Pregnancy Start Date
                </label>
                <VoiceFillButton
                  active={listeningField === "pregnancyStartDate"}
                  onClick={() => handleVoiceFillField("pregnancyStartDate")}
                />
              </div>
              <div className="relative">
                <Calendar className="w-4 h-4 text-pink-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="date"
                  max={todayStr}
                  value={form.pregnancyStartDate}
                  onFocus={() => {
                    activeFieldRef.current = "pregnancyStartDate";
                  }}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, pregnancyStartDate: e.target.value }));
                    setTouched((prev) => ({ ...prev, pregnancyStartDate: true }));
                    setSubmitError("");
                  }}
                  onBlur={() => handleBlur("pregnancyStartDate")}
                  className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border bg-pink-50/40 focus:bg-white focus:outline-none focus:ring-2 transition ${
                    touched.pregnancyStartDate && errors.pregnancyStartDate
                      ? "border-rose-500 focus:ring-rose-200"
                      : touched.pregnancyStartDate && !errors.pregnancyStartDate
                      ? "border-emerald-500 focus:ring-emerald-100"
                      : "border-pink-200 focus:border-pink-500 focus:ring-pink-100"
                  }`}
                />
              </div>
              {touched.pregnancyStartDate && errors.pregnancyStartDate && (
                <p className="text-[11px] text-rose-600 mt-1">{errors.pregnancyStartDate}</p>
              )}
            </div>

            <motion.button
              whileHover={{ scale: isSubmitting ? 1 : 1.01 }}
              whileTap={{ scale: isSubmitting ? 1 : 0.99 }}
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 disabled:opacity-60 text-white font-semibold py-3.5 px-6 rounded-2xl shadow-lg shadow-pink-300/50 transition flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Registration & Meal Care...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>
                    {isFormValid ? "Save Form & Proceed to Login" : "Validate & Save Form"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

function VoiceFillButton({ active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title="Start voice entry for this field"
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
        active
          ? "bg-rose-600 text-white border-rose-600"
          : "bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-100"
      }`}
    >
      {active ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
      <span>{active ? "Listening" : "Voice"}</span>
    </button>
  );
}

function NameField({
  label,
  icon,
  placeholder,
  value,
  onChange,
  onFocus,
  onBlur,
  onVoiceFill,
  isListening,
  error,
  valid,
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-xs font-semibold text-pink-900">{label}</label>
        <VoiceFillButton active={isListening} onClick={onVoiceFill} />
      </div>
      <div className="relative">
        <span className="text-pink-400 absolute left-3.5 top-3">{icon}</span>
        <input
          type="text"
          placeholder={placeholder}
          value={value}
          onFocus={onFocus}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className={`w-full pl-10 pr-9 py-2.5 text-sm rounded-xl border bg-pink-50/40 focus:bg-white focus:outline-none focus:ring-2 transition ${
            error
              ? "border-rose-500 focus:ring-rose-200"
              : valid
              ? "border-emerald-500 focus:ring-emerald-100"
              : "border-pink-200 focus:border-pink-500 focus:ring-pink-100"
          }`}
        />
        {valid && <CheckCircle2 className="w-4 h-4 text-emerald-500 absolute right-3 top-3" />}
      </div>
      {error && <p className="text-[11px] text-rose-600 mt-1">{error}</p>}
    </div>
  );
}

function CountryPhoneField({
  label,
  dial,
  onDialChange,
  phone,
  onPhoneChange,
  onFocus,
  onBlur,
  onVoiceFill,
  isListening,
  error,
  valid,
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-xs font-semibold text-pink-900">{label}</label>
        <VoiceFillButton active={isListening} onClick={onVoiceFill} />
      </div>
      <div className="relative flex items-center">
        <select
          aria-label={`${label} country code`}
          value={dial}
          onChange={(e) => onDialChange(e.target.value)}
          className="h-[42px] pl-2.5 pr-1.5 text-xs font-semibold text-pink-950 bg-pink-50 border border-r-0 border-pink-200 rounded-l-xl focus:outline-none focus:border-pink-500 max-w-[118px]"
        >
          {COUNTRY_CODES.map((c) => (
            <option key={`${c.iso}-${c.dial}`} value={c.dial}>
              {c.flag || c.iso} {c.dial} ({c.iso})
            </option>
          ))}
        </select>
        <input
          type="tel"
          inputMode="numeric"
          placeholder="9876543210"
          value={phone}
          onFocus={onFocus}
          onChange={(e) => onPhoneChange(e.target.value)}
          onBlur={onBlur}
          className={`w-full h-[42px] pl-3 pr-9 text-sm rounded-r-xl border bg-pink-50/40 focus:bg-white focus:outline-none focus:ring-2 transition ${
            error
              ? "border-rose-500 focus:ring-rose-200"
              : valid
              ? "border-emerald-500 focus:ring-emerald-100"
              : "border-pink-200 focus:border-pink-500 focus:ring-pink-100"
          }`}
        />
        {valid && <CheckCircle2 className="w-4 h-4 text-emerald-500 absolute right-3 top-3" />}
      </div>
      {error && <p className="text-[11px] text-rose-600 mt-1">{error}</p>}
    </div>
  );
}