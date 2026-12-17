import { speakText, stopSpeech } from "./countryAndSpeech";

const AUTO_VOICE_PREF_KEY = "amma_auto_human_voice";

const WARM_FEMALE_HINTS = [
  "natural",
  "neural",
  "online",
  "female",
  "woman",
  "girl",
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
  "jenny",
  "sonia",
];

const NON_MATERNAL_HINTS = [
  "male",
  "man",
  "boy",
  "ravi",
  "prabhu",
  "daniel",
  "arthur",
  "david",
  "mark",
  "alex",
  "fred",
  "rishi",
  "guy",
  "ryan",
];

let activeSessionId = 0;

function getSafeVoices() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return [];
  }
  try {
    const list = window.speechSynthesis.getVoices();
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function pickWarmMotherVoice(voices, localePrefix = "en") {
  if (!Array.isArray(voices) || voices.length === 0) return null;

  const prefix = String(localePrefix || "en").toLowerCase();
  const exactLangVoices = voices.filter((v) =>
    String(v.lang || "").toLowerCase().startsWith(prefix)
  );
  const pool = exactLangVoices.length > 0 ? exactLangVoices : voices;

  const scored = pool
    .map((voice) => {
      const hay = `${voice.name || ""} ${voice.voiceURI || ""}`.toLowerCase();
      const lang = String(voice.lang || "").toLowerCase();
      let score = 0;

      if (lang.startsWith(`${prefix}-in`)) score += 16;
      else if (lang.startsWith(prefix)) score += 10;

      if (
        hay.includes("natural") ||
        hay.includes("neural") ||
        hay.includes("online") ||
        hay.includes("wavenet")
      ) {
        score += 12;
      }

      if (hay.includes("female") || hay.includes("woman")) {
        score += 15;
      }

      for (const hint of WARM_FEMALE_HINTS) {
        if (hay.includes(hint)) score += 5;
      }

      const looksMale =
        new RegExp(`\\b(${NON_MATERNAL_HINTS.join("|")})\\b`, "i").test(hay) &&
        !hay.includes("female") &&
        !hay.includes("woman");
      if (looksMale) {
        score -= 20;
      }

      if (voice.localService) {
        score += 2;
      }

      return { voice, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0]?.voice || null;
}

function splitWarmPhrases(text) {
  const cleaned = String(text || "").replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const chunks =
    cleaned.match(/[^.!?।,;:]+[.!?।,;:]+|[^.!?।,;:]+$/g) || [cleaned];
  return chunks.map((c) => c.trim()).filter(Boolean);
}

function normalizeLangCode(raw) {
  const code = String(raw || "").toLowerCase().trim();
  if (code === "te" || code.startsWith("te-")) return "te";
  if (code === "hi" || code.startsWith("hi-")) return "hi";
  if (code === "en" || code.startsWith("en-")) return "en";
  return "";
}

export function resolvePreferredVoiceLang(fallbackLang = "en", extra = {}) {
  const fromExtra = normalizeLangCode(extra?.registeredLang || extra?.language);
  if (fromExtra) return fromExtra;

  try {
    const profileRaw = localStorage.getItem("amma_user_profile");
    if (profileRaw) {
      const profile = JSON.parse(profileRaw);
      const fromProfile = normalizeLangCode(profile?.language);
      if (fromProfile) return fromProfile;
    }

    const regFormRaw = localStorage.getItem("amma_saved_registration_form");
    if (regFormRaw) {
      const regForm = JSON.parse(regFormRaw);
      const fromRegForm = normalizeLangCode(regForm?.language);
      if (fromRegForm) return fromRegForm;
    }
  } catch {
    // Ignore storage parse error
  }

  return normalizeLangCode(fallbackLang) || "en";
}

export function isAutoHumanVoiceEnabled() {
  try {
    const raw = localStorage.getItem(AUTO_VOICE_PREF_KEY);
    return raw === null ? true : raw === "true";
  } catch {
    return true;
  }
}

export function setAutoHumanVoiceEnabled(enabled) {
  try {
    localStorage.setItem(AUTO_VOICE_PREF_KEY, String(Boolean(enabled)));
  } catch {
    // Ignore storage error
  }
}

export function getPageMottoAndQuestion(
  pageKey,
  lang = "en",
  motherName = "there",
  extra = {}
) {
  const activeLang = resolvePreferredVoiceLang(lang, extra);
  const name = motherName && motherName !== "there" ? motherName : "";

  if (activeLang === "te") {
    switch (pageKey) {
      case "register":
        return {
          script:
            "నమస్కారం! అమ్మ మాతృ సంరక్షణ యాప్‌కు స్వాగతం. దయచేసి మీ పేరు, మొబైల్ నంబర్, భర్త వివరాలు మరియు గర్భధారణ ప్రారంభ తేదీని నమోదు చేసి రిజిస్టర్ చేసుకోండి. మీరు మైక్ నొక్కి మాట్లాడి కూడా సులభంగా వివరాలు నింపవచ్చు.",
          promptText: "దయచేసి రిజిస్టర్ చేసుకోండి...",
        };
      case "login":
        return {
          script:
            "నమస్కారం! అమ్మ యాప్‌లోకి లాగిన్ అవ్వడానికి దయచేసి మీ రిజిస్టర్డ్ మొబైల్ నంబర్ మరియు ఓటీపీని నమోదు చేయండి.",
          promptText: "దయచేసి మీ ఫోన్ నంబర్ మరియు OTP నమోదు చేయండి...",
        };
      case "welcome":
        return {
          script: `${name ? `${name} గారు, ` : ""}అమ్మ ఇంటికి ఎంతో ప్రేమతో హృదయపూర్వక స్వాగతం! మీ లోపల చిగురిస్తున్న తీపి ప్రాణం ప్రతి క్షణం ఎంతో అపురూపం, మీరు పంచే అమ్మతనం ఈ లోకానికే అత్యంత అందమైన వరం. మీరు ప్రస్తుతం ${extra.trimester || ""}, ${extra.currentMonth || ""}వ నెల, ${extra.currentWeek || ""}వ వారంలో ఉన్నారు. ఈరోజు మీ మధురమైన సంరక్షణ ప్రయాణాన్ని ఎంతో ఆప్యాయంగా ప్రారంభించండి.`,
          promptText: `ప్రేమతో స్వాగతం ${name || "అమ్మ"} గారు!`,
        };
      case "diet":
        return {
          script: `నమస్కారం ${name} గారు. ఇది మీ రోజువారీ ఆహార విభాగం. ఈరోజు మీరు ఏమి తిన్నారు? దయచేసి చెప్పండి.`,
          promptText: "ఈరోజు మీరు ఏమి తిన్నారు? చెప్పండి...",
        };
      case "vitals":
        return {
          script: `నమస్కారం ${name} గారు. ఇది మీ ఆరోగ్య మరియు వైటల్స్ పేజీ. మీ బరువు, రక్తపోటు లేదా స్మార్ట్ వాచ్ వివరాలను ఇక్కడ నమోదు చేయవచ్చు.`,
          promptText: "మీ ఆరోగ్య వివరాలు నమోదు చేయండి...",
        };
      case "vault-stories":
        return {
          script: `నమస్కారం ${name} గారు. ఇది మీ మెడికల్ రిపోర్ట్స్ మరియు బేబీ కథల గది. మీ స్కాన్ రిపోర్టులు భద్రపరుచుకోండి లేదా బిడ్డ కోసం మధురమైన కథ వినండి.`,
          promptText: "రిపోర్టులు భద్రపరచండి లేదా కథ వినండి...",
        };
      default:
        return {
          script: `నమస్కారం ${name} గారు. ఇది మీ రోజువారీ సంరక్షణ డాష్‌బోర్డ్. ఈరోజు మీ దినచర్యలో ఏ పని చేర్చాలి? చెప్పండి.`,
          promptText: "ఈరోజు ఏ పని చేర్చాలి? చెప్పండి...",
        };
    }
  }

  if (activeLang === "hi") {
    switch (pageKey) {
      case "register":
        return {
          script:
            "नमस्ते! अम्मा मातृ देखभाल ऐप में आपका स्वागत है। कृपया अपना नाम, मोबाइल नंबर, पति और रिश्तेदार का विवरण तथा गर्भावस्था शुरू होने की तारीख भरकर रजिस्टर करें। आप माइक दबाकर बोलकर भी फ़ॉर्म भर सकती हैं।",
          promptText: "कृपया अपना विवरण भरकर रजिस्टर करें...",
        };
      case "login":
        return {
          script:
            "नमस्ते! अम्मा ऐप में लॉगिन करने के लिए कृपया अपना रजिस्टर्ड फ़ोन नंबर और ओटीपी दर्ज करें।",
          promptText: "कृपया फ़ोन नंबर और OTP दर्ज करें...",
        };
      case "welcome":
        return {
          script: `${name ? `${name} जी, ` : ""}अम्मा घर में आपका बेहद प्यार और स्नेह भरा हार्दिक स्वागत है! आपके भीतर पल रही नन्ही सी जान हर पल बेहद अनमोल है, और आपकी ममता इस संसार की सबसे कोमल और सुंदर धरोहर है। आप अभी ${extra.trimester || ""}, महीने ${extra.currentMonth || ""} और सप्ताह ${extra.currentWeek || ""} में हैं। आइए आज की प्यारी देखभाल मुस्कुराते हुए शुरू करें।`,
          promptText: `दिल से स्वागत है ${name || "अम्मा"} जी!`,
        };
      case "diet":
        return {
          script: `नमस्ते ${name} जी। यह आपका दैनिक भोजन पेज है। आज आपने क्या खाया है? कृपया बोलकर बताइए।`,
          promptText: "आज आपने क्या खाया है? बोलिए...",
        };
      case "vitals":
        return {
          script: `नमस्ते ${name} जी। यह आपका सेहत और वाइटल्स पेज है। यहाँ आप अपना वज़न, ब्लड प्रेशर और स्मार्ट वॉच रीडिंग दर्ज कर सकती हैं।`,
          promptText: "अपनी सेहत की जानकारी दर्ज करें...",
        };
      case "vault-stories":
        return {
          script: `नमस्ते ${name} जी। यह आपका मेडिकल वॉल्ट और बेबी स्टोरीज़ पेज है। अपनी रिपोर्ट सुरक्षित रखें या शिशु के लिए प्यारी कहानी सुनें।`,
          promptText: "रिपोर्ट सहेजें या कहानी सुनें...",
        };
      default:
        return {
          script: `नमस्ते ${name} जी। यह आपका दैनिक देखभाल डैशबोर्ड है। आज की दिनचर्या में क्या जोड़ना है? बताइए।`,
          promptText: "आज क्या जोड़ना है? बोलिए...",
        };
    }
  }

  switch (pageKey) {
    case "register":
      return {
        script:
          "Welcome to Amma Maternal Care. Please register by entering your name, mobile number, family contacts, and pregnancy start date. You can also tap the microphone icon on any box to fill it by voice.",
        promptText: "Please complete your registration...",
      };
    case "login":
      return {
        script:
          "Welcome back to Amma. Please enter your registered phone number and OTP to login.",
        promptText: "Please enter your phone number and OTP to login...",
      };
    case "welcome":
      return {
        script: `${name ? `Dear ${name}, ` : ""}a warm, loving welcome home to Amma Care! Every heartbeat growing within you is a precious miracle, and the tender love you carry is the sweetest light in the world. You are in your ${extra.trimester || "pregnancy journey"}, Month ${extra.currentMonth || ""}, Week ${extra.currentWeek || ""}. Let us begin today's gentle care with love.`,
        promptText: `Warmly welcomed home, ${name || "Amma"}!`,
      };
    case "diet":
      return {
        script: `Hello ${name}. This is your daily meals page. What did you eat today? Please tell me.`,
        promptText: "What did you eat today? Speak your answer...",
      };
    case "vitals":
      return {
        script: `Hello ${name}. This is your vitals and health tracking page. You can record your blood pressure, weight, or sync your smartwatch here.`,
        promptText: "Log or sync your health vitals...",
      };
    case "vault-stories":
      return {
        script: `Hello ${name}. This is your medical vault and baby bonding stories page. Save your scan reports safely or play a soothing story for your baby.`,
        promptText: "Upload reports or play a baby story...",
      };
    default:
      return {
        script: `Hello ${name}. This is your daily care dashboard. What care routine would you like to add today? Please tell me.`,
        promptText: "What routine should we add today? Speak your answer...",
      };
  }
}

export function speakHumanConversational({
  text,
  lang = "en",
  extra = {},
  onStart,
  onEnd,
}) {
  const sessionId = ++activeSessionId;
  const activeLang = resolvePreferredVoiceLang(lang, extra);
  const phrases = splitWarmPhrases(text);

  try {
    stopSpeech();
  } catch {
    // Ignore
  }

  let cancelled = false;
  let startedOnce = false;
  let queueStarted = false;
  let pauseTimer = null;

  const isCurrent = () => !cancelled && sessionId === activeSessionId;

  const clearTimersAndListeners = () => {
    if (pauseTimer) {
      clearTimeout(pauseTimer);
      pauseTimer = null;
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("pointerdown", handleGestureUnlock);
      window.removeEventListener("keydown", handleGestureUnlock);
      if (window.speechSynthesis) {
        window.speechSynthesis.removeEventListener(
          "voiceschanged",
          handleVoicesChanged
        );
      }
    }
  };

  const finishAll = () => {
    if (!isCurrent()) return;
    cancelled = true;
    clearTimersAndListeners();
    if (typeof onEnd === "function") {
      onEnd();
    }
  };

  const notifyStarted = () => {
    if (!isCurrent() || startedOnce) return;
    startedOnce = true;
    if (typeof window !== "undefined") {
      window.removeEventListener("pointerdown", handleGestureUnlock);
      window.removeEventListener("keydown", handleGestureUnlock);
    }
    if (typeof onStart === "function") {
      onStart();
    }
  };

  const fallbackToSpeakText = () => {
    if (!isCurrent()) return;
    if (typeof speakText === "function") {
      try {
        speakText(
          text,
          activeLang,
          () => notifyStarted(),
          () => finishAll()
        );
        return;
      } catch {
        // Fall through
      }
    }
    finishAll();
  };

  const speakPhraseAt = (index) => {
    if (!isCurrent()) return;
    if (index >= phrases.length) {
      finishAll();
      return;
    }

    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      fallbackToSpeakText();
      return;
    }

    const synth = window.speechSynthesis;
    try {
      if (synth.paused) synth.resume();
    } catch {
      // Ignore
    }

    const phrase = phrases[index];
    const utterance = new SpeechSynthesisUtterance(phrase);
    const voices = getSafeVoices();
    const matchedVoice = pickWarmMotherVoice(voices, activeLang);

    if (matchedVoice) {
      utterance.voice = matchedVoice;
      utterance.lang = matchedVoice.lang;
    } else {
      utterance.lang =
        activeLang === "te" ? "te-IN" : activeLang === "hi" ? "hi-IN" : "en-IN";
    }

    const endsSentence = /[.!?।]$/.test(phrase);
    utterance.rate = activeLang === "en" ? 0.87 : 0.85;
    utterance.pitch = 1.12;
    utterance.volume = 1;

    utterance.onstart = () => {
      if (!isCurrent()) return;
      notifyStarted();
    };

    utterance.onend = () => {
      if (!isCurrent()) return;
      if (index + 1 >= phrases.length) {
        finishAll();
        return;
      }
      const breathMs = endsSentence ? 240 : 120;
      pauseTimer = setTimeout(() => {
        speakPhraseAt(index + 1);
      }, breathMs);
    };

    utterance.onerror = (event) => {
      if (!isCurrent()) return;
      if (event?.error === "interrupted" || event?.error === "canceled") {
        return;
      }
      if (!startedOnce) {
        fallbackToSpeakText();
        return;
      }
      if (index + 1 < phrases.length) {
        pauseTimer = setTimeout(() => {
          speakPhraseAt(index + 1);
        }, 120);
      } else {
        finishAll();
      }
    };

    try {
      synth.speak(utterance);
    } catch {
      fallbackToSpeakText();
    }
  };

  function beginQueue() {
    if (!isCurrent()) return;
    if (!phrases.length) {
      finishAll();
      return;
    }

    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      fallbackToSpeakText();
      return;
    }

    queueStarted = true;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
    speakPhraseAt(0);
  }

  function handleVoicesChanged() {
    if (!isCurrent()) return;
    if (!startedOnce && !queueStarted) {
      beginQueue();
    }
  }

  function handleGestureUnlock() {
    if (!isCurrent()) return;
    if (!startedOnce) {
      queueStarted = false;
      beginQueue();
    }
  }

  if (!phrases.length) {
    finishAll();
    return () => {};
  }

  beginQueue();

  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.addEventListener("voiceschanged", handleVoicesChanged, {
      once: true,
    });
    window.addEventListener("pointerdown", handleGestureUnlock, { once: true });
    window.addEventListener("keydown", handleGestureUnlock, { once: true });
  }

  return () => {
    cancelled = true;
    clearTimersAndListeners();
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // Ignore
    }
    try {
      stopSpeech();
    } catch {
      // Ignore
    }
  };
}
