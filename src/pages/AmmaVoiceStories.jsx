import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Sparkles,
  RefreshCw,
  Heart,
  Loader2,
  Send,
  Layers,
} from "lucide-react";
import { speakHumanConversational } from "../utils/humanVoiceAssistant";

const STORY_CATEGORIES = [
  { id: "Motivational", label: "Motivational", emoji: "🌟" },
  { id: "Freedom Fighters", label: "Freedom Fighters", emoji: "🇮🇳" },
  { id: "Mythology", label: "Mythology", emoji: "🪔" },
  { id: "Chinna Kathalu", label: "Chinna Kathalu", emoji: "🌿" },
];

const LANGUAGES = [
  { code: "en", label: "English", speechLocale: "en-IN" },
  { code: "te", label: "తెలుగు", speechLocale: "te-IN" },
  { code: "hi", label: "हिंदी", speechLocale: "hi-IN" },
];

const FALLBACK_STORIES = {
  Motivational: {
    en: {
      title: "The Gentle Sunrise",
      summary: "Every quiet step forward shapes a bright tomorrow.",
      script:
        "Dear daughter and little one, each morning begins softly without hurry. Even when a path feels slow, steady warmth brings light. Breathe gently, trust your strength, and know Amma is right here beside you.",
    },
    te: {
      title: "మెల్లని ఉదయపు వెలుగు",
      summary: "ప్రతి చిన్న అడుగు కూడా అందమైన రేపటిని తీర్చిదిద్దుతుంది.",
      script:
        "నా చిన్ని తల్లి, కడుపులో పాపాయి—ప్రతి ఉదయం హడావుడి లేకుండా ప్రశాంతంగా మొదలవుతుంది. నెమ్మదిగా వేసే ప్రతి అడుగు కూడా వెలుగును తెస్తుంది. అమ్మ ఎల్లప్పుడూ నీ తోడుగా ఉంటుంది.",
    },
    hi: {
      title: "कोमल भोर की किरण",
      summary: "हर शांत कदम एक उज्ज्वल कल की नींव रखता है।",
      script:
        "प्यारी बेटी और नन्हे शिशु, हर सुबह बिना जल्दबाज़ी के धीरे-धीरे खिलती है। धीमी लेकिन पक्की चाल भी रोशनी लाती है। माँ हर पल आपके साथ हैं।",
    },
  },
  "Freedom Fighters": {
    en: {
      title: "Rani Lakshmibai's Steadfast Heart",
      summary: "Courage, grace, and devotion to protecting loved ones.",
      script:
        "Sweet daughter and little baby, Rani Lakshmibai stood with calm determination and deep care for her people. True bravery is steady love combined with quiet strength. You carry gentle courage within you today.",
    },
    te: {
      title: "ఝాన్సీ లక్ష్మీబాయి ధైర్యం",
      summary: "ఆప్యాయత, ఆత్మవిశ్వాసం మరియు నిబ్బరమైన ధైర్య కథ.",
      script:
        "చిన్ని అమ్మాయి, పసిబిడ్డ—ఝాన్సీ లక్ష్మీబాయి ఎంతో నిబ్బరంతో, ప్రేమతో తన ప్రజలను కాపాడారు. నిజమైన ధైర్యం అంటే ప్రశాంతమైన బలం. ఆ ధైర్యం నీలో కూడా ఉంది.",
    },
    hi: {
      title: "रानी लक्ष्मीबाई का अडिग साहस",
      summary: "करुणा, आत्मविश्वास और शांत हिम्मत की प्रेरणा।",
      script:
        "प्यारी बेटी और नन्हे बच्चे, रानी लक्ष्मीबाई ने शांत संकल्प और अपार स्नेह से अपने लोगों की रक्षा की। सच्चा साहस कोमल हृदय की ताकत में होता है।",
    },
  },
  Mythology: {
    en: {
      title: "Subhadra and Little Abhimanyu",
      summary: "A little one listening to warm stories before birth.",
      script:
        "Dear mother and little one, long ago in the Mahabharata, gentle tales were spoken while little Abhimanyu listened safely inside. Babies recognize warmth and voices early. Listen softly, little one, Amma's voice loves you.",
    },
    te: {
      title: "కడుపులో విన్న అభిమన్యుడు",
      summary: "పుట్టకముందే ఆప్యాయమైన కథ విన్న చిన్ని బిడ్డ.",
      script:
        "నా చిన్ని తల్లి, కడుపులో పాపాయి—మహాభారతంలో చిన్ని అభిమన్యుడు కడుపులోనే ప్రశాంతంగా కథలు విన్నాడు. పసిబిడ్డలు ప్రేమను, స్వరాన్ని ముందే గ్రహిస్తారు. అమ్మ మాట నీకు ఎంతో ఇష్టం.",
    },
    hi: {
      title: "गर्भ में सुनता नन्हा अभिमन्यु",
      summary: "जन्म से पहले स्नेहभरी कथा सुनने वाला शिशु।",
      script:
        "प्यारी माँ और नन्हे शिशु, महाभारत में नन्हा अभिमन्यु गर्भ में ही शांत भाव से कथा सुनता था। शिशु जन्म से पहले ही प्यार और स्वर पहचानते हैं।",
    },
  },
  "Chinna Kathalu": {
    en: {
      title: "The Banyan Tree's Cool Shade",
      summary: "A short soothing story of shelter, warmth, and belonging.",
      script:
        "Sweet daughter and little baby, in a peaceful village a wide banyan tree offered cool shade to every tired traveler. Just like that shade, Amma wraps you and your baby in warm care.",
    },
    te: {
      title: "చల్లని మర్రి చెట్టు నీడ",
      summary: "ఆప్యాయత, ఓదార్పు మరియు తోడును తెలిపే చిన్న కథ.",
      script:
        "చిన్ని అమ్మాయి, పసిబిడ్డ—ఒక ప్రశాంతమైన ఊరిలో పెద్ద మర్రి చెట్టు అందరికీ చల్లని నీడనిచ్చేది. ఆ నీడలాగే అమ్మ ప్రేమ నిన్ను, నీ బిడ్డను కాపాడుతుంది.",
    },
    hi: {
      title: "बरगद की ठंडी छाँव",
      summary: "अपनापन, सुकून और साथ का एहसास कराने वाली छोटी कहानी।",
      script:
        "प्यारी बेटी और नन्हे शिशु, एक शांत गाँव का बरगद सबको ठंडी छाँव देता था। उसी स्नेह की तरह माँ हमेशा आपके साथ हैं।",
    },
  },
};

const fillBox = { transformBox: "fill-box", transformOrigin: "center" };

function splitSentences(text) {
  return (String(text || "").match(/[^.!?।]+[.!?।]*/g) || [String(text || "")])
    .map((s) => s.trim())
    .filter(Boolean);
}

function getSpeechRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

/* -------------------------------------------------------------------------- */
/*  ANIMATED SCENE 1: Amma Telling a Story to Pregnant Woman (Storyteller)   */
/* -------------------------------------------------------------------------- */

function AmmaStorytellerScene({ isSpeaking }) {
  const skin = "#f2b48a";

  return (
    <svg
      viewBox="0 0 360 210"
      className="w-full h-44 sm:h-48 rounded-2xl border border-pink-200 bg-pink-50"
      role="img"
      aria-label="Animated scene of Amma telling a story while a pregnant woman listens"
    >
      <defs>
        <linearGradient id="ammaSceneBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdf2f8" />
          <stop offset="1" stopColor="#ffe4e6" />
        </linearGradient>
        <radialGradient id="warmLamp">
          <stop offset="0" stopColor="#fde68a" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="360" height="210" fill="url(#ammaSceneBg)" />

      {/* Warm lamp */}
      <line x1="56" y1="0" x2="56" y2="32" stroke="#be185d" strokeWidth="1.5" />
      <motion.circle
        cx="56"
        cy="46"
        r="38"
        fill="url(#warmLamp)"
        animate={{ opacity: isSpeaking ? [0.75, 1, 0.75] : [0.5, 0.75, 0.5] }}
        transition={{ duration: 2.6, repeat: Infinity }}
      />
      <path d="M46 32 H66 L70 50 H42 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="1.5" />

      {/* Rug */}
      <ellipse cx="180" cy="186" rx="155" ry="18" fill="#fbcfe8" />

      {/* Amma sitting on left */}
      <ellipse cx="102" cy="176" rx="44" ry="11" fill="#9d174d" />
      <path d="M65 176 Q62 128 102 118 Q142 128 139 176 Z" fill="#db2777" />

      {/* Story book */}
      <motion.g
        animate={isSpeaking ? { rotate: [-2, 2, -2] } : { rotate: 0 }}
        transition={{ duration: 2, repeat: isSpeaking ? Infinity : 0 }}
        style={fillBox}
      >
        <rect
          x="82"
          y="146"
          width="40"
          height="24"
          rx="3"
          fill="#fff7ed"
          stroke="#9d174d"
          strokeWidth="1.5"
        />
        <line x1="102" y1="146" x2="102" y2="170" stroke="#9d174d" strokeWidth="1.5" />
      </motion.g>

      {/* Amma head & speaking mouth */}
      <motion.g
        animate={
          isSpeaking
            ? { rotate: [-2.5, 2.5, -2.5], y: [0, -1.5, 0] }
            : { rotate: 0, y: 0 }
        }
        transition={{ duration: 1.5, repeat: isSpeaking ? Infinity : 0 }}
        style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
      >
        <circle cx="102" cy="74" r="8.5" fill="#d1d5db" stroke="#9ca3af" />
        <circle cx="102" cy="102" r="19" fill={skin} />
        <path
          d="M82 100 Q82 76 102 76 Q122 76 122 100 Q112 87 102 87 Q92 87 82 100 Z"
          fill="#d1d5db"
        />
        <circle cx="102" cy="93" r="2.2" fill="#dc2626" />
        <circle cx="95" cy="102" r="2" fill="#31102f" />
        <circle cx="109" cy="102" r="2" fill="#31102f" />
        <motion.ellipse
          cx="102"
          cy="112"
          rx="4.5"
          ry="1.6"
          fill="#be123c"
          animate={isSpeaking ? { ry: [1.5, 4.2, 2, 3.6, 1.5] } : { ry: 1.6 }}
          transition={{ duration: 0.55, repeat: isSpeaking ? Infinity : 0 }}
        />
      </motion.g>

      {/* Pregnant woman sitting on right listening */}
      <ellipse cx="258" cy="176" rx="44" ry="11" fill="#0f766e" />
      <path d="M222 176 Q218 130 258 118 Q298 130 294 176 Z" fill="#14b8a6" />
      <motion.circle
        cx="246"
        cy="156"
        r="24"
        fill="#2dd4bf"
        stroke="#0f766e"
        strokeWidth="1.5"
        animate={isSpeaking ? { scale: [1, 1.05, 1] } : { scale: [1, 1.02, 1] }}
        transition={{ duration: isSpeaking ? 1.4 : 2.8, repeat: Infinity }}
        style={fillBox}
      />

      {/* Mother head tilted gently toward Amma */}
      <motion.g
        animate={isSpeaking ? { rotate: [0, -3.5, 0] } : { rotate: 0 }}
        transition={{ duration: 2.5, repeat: Infinity }}
        style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
      >
        <circle cx="258" cy="102" r="18" fill={skin} />
        <path
          d="M239 102 Q239 80 258 80 Q277 80 277 102 Q267 89 258 89 Q248 89 239 102 Z"
          fill="#1f1235"
        />
        <circle cx="258" cy="94" r="2.2" fill="#dc2626" />
        <path
          d="M249 103 Q252 99 255 103"
          stroke="#3b0a2e"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M260 103 Q263 99 266 103"
          stroke="#3b0a2e"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M252 111 Q258 117 264 111"
          stroke="#be123c"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
        />
      </motion.g>

      {/* Voice wave ripples between Amma and mother */}
      {isSpeaking &&
        [0, 0.5, 1.0].map((delay) => (
          <motion.path
            key={delay}
            d="M142 96 Q150 106 142 116"
            stroke="#ec4899"
            strokeWidth="2.8"
            fill="none"
            strokeLinecap="round"
            initial={{ opacity: 0 }}
            animate={{
              x: [0, 76],
              y: [0, 8],
              opacity: [0, 1, 0],
            }}
            transition={{ duration: 1.6, repeat: Infinity, delay }}
            style={fillBox}
          />
        ))}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  ANIMATED SCENE 2: Mother & Baby Bonding While Listening to Amma           */
/* -------------------------------------------------------------------------- */

function MotherBabyBondingScene({ isSpeaking }) {
  const skin = "#f2b48a";

  return (
    <svg
      viewBox="0 0 360 210"
      className="w-full h-44 sm:h-48 rounded-2xl border border-rose-200 bg-rose-50"
      role="img"
      aria-label="Animated scene of expectant mother and baby inside listening warmly to Amma's story"
    >
      <defs>
        <linearGradient id="bondBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1f2" />
          <stop offset="1" stopColor="#fce7f3" />
        </linearGradient>
        <radialGradient id="babyGlow">
          <stop offset="0" stopColor="#fff7f7" />
          <stop offset="1" stopColor="#fecdd3" />
        </radialGradient>
      </defs>

      <rect width="360" height="210" fill="url(#bondBg)" />
      <ellipse cx="180" cy="186" rx="150" ry="18" fill="#fbcfe8" />

      {/* Amma's warm presence on left */}
      <ellipse cx="94" cy="176" rx="40" ry="10" fill="#9d174d" />
      <path d="M60 176 Q58 132 94 122 Q130 132 128 176 Z" fill="#ec4899" />
      <motion.g
        animate={isSpeaking ? { y: [0, -2, 0] } : { y: 0 }}
        transition={{ duration: 1.7, repeat: isSpeaking ? Infinity : 0 }}
      >
        <circle cx="94" cy="104" r="17" fill={skin} />
        <path
          d="M76 102 Q76 80 94 80 Q112 80 112 102 Q103 90 94 90 Q85 90 76 102 Z"
          fill="#d1d5db"
        />
        <circle cx="88" cy="104" r="1.8" fill="#31102f" />
        <circle cx="100" cy="104" r="1.8" fill="#31102f" />
        <path
          d="M89 112 Q94 116 99 112"
          stroke="#be123c"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
        />
      </motion.g>

      {/* Pregnant woman & baby cradle on right */}
      <ellipse cx="246" cy="176" rx="52" ry="11" fill="#0f766e" />
      <path d="M204 176 Q200 128 246 118 Q292 128 288 176 Z" fill="#14b8a6" />

      {/* Glowing baby circle */}
      <motion.circle
        cx="248"
        cy="152"
        r="27"
        fill="url(#babyGlow)"
        stroke="#fb7185"
        strokeWidth="1.8"
        strokeDasharray="3 3"
        animate={isSpeaking ? { scale: [1, 1.09, 1] } : { scale: [1, 1.03, 1] }}
        transition={{ duration: isSpeaking ? 1.1 : 2.6, repeat: Infinity }}
        style={fillBox}
      />

      {/* Little baby inside */}
      <motion.g
        animate={
          isSpeaking
            ? { rotate: [-5, 5, -5], y: [0, -1.5, 0] }
            : { rotate: [-2, 2, -2] }
        }
        transition={{ duration: isSpeaking ? 1.2 : 3, repeat: Infinity }}
        style={fillBox}
      >
        <ellipse cx="252" cy="158" rx="9" ry="7" fill="#fdba9a" />
        <circle cx="244" cy="147" r="7.5" fill="#fdba9a" />
        <path
          d="M240 147 q2.2 2.2 4.4 0"
          stroke="#7c2d12"
          strokeWidth="1.2"
          fill="none"
          strokeLinecap="round"
        />
      </motion.g>

      {/* Mother head */}
      <circle cx="246" cy="100" r="17" fill={skin} />
      <path
        d="M228 100 Q228 78 246 78 Q264 78 264 100 Q255 88 246 88 Q237 88 228 100 Z"
        fill="#1f1235"
      />
      <path
        d="M238 102 Q241 98 244 102"
        stroke="#3b0a2e"
        strokeWidth="1.7"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M249 102 Q252 98 255 102"
        stroke="#3b0a2e"
        strokeWidth="1.7"
        fill="none"
        strokeLinecap="round"
      />

      {/* Floating hearts */}
      {[
        [152, 0],
        [215, 0.6],
        [285, 1.2],
      ].map(([x, delay]) => (
        <motion.text
          key={x}
          x={x}
          y="128"
          fontSize="13"
          fill="#f43f5e"
          textAnchor="middle"
          initial={{ opacity: 0 }}
          animate={{
            y: [128, 96],
            opacity: isSpeaking ? [0, 1, 0] : [0, 0.45, 0],
          }}
          transition={{ duration: isSpeaking ? 2.2 : 3.8, repeat: Infinity, delay }}
        >
          ♥
        </motion.text>
      ))}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  MAIN COMPONENT: AmmaVoiceStories                                          */
/* -------------------------------------------------------------------------- */

export default function AmmaVoiceStories({
  initialCategory = "Motivational",
  initialLang = "en",
  motherName = "",
}) {
  const [category, setCategory] = useState(
    STORY_CATEGORIES.some((c) => c.id === initialCategory)
      ? initialCategory
      : "Motivational"
  );
  const [lang, setLang] = useState(
    LANGUAGES.some((l) => l.code === initialLang) ? initialLang : "en"
  );
  const [story, setStory] = useState(() => {
    const validCat = STORY_CATEGORIES.some((c) => c.id === initialCategory)
      ? initialCategory
      : "Motivational";
    const validLang = LANGUAGES.some((l) => l.code === initialLang)
      ? initialLang
      : "en";
    return {
      category: validCat,
      langCode: validLang,
      ...FALLBACK_STORIES[validCat][validLang],
    };
  });

  const [voicePrompt, setVoicePrompt] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSentence, setActiveSentence] = useState(-1);
  const [statusMessage, setStatusMessage] = useState("");

  const stopSpeechRef = useRef(null);
  const recognitionRef = useRef(null);
  const sentenceTimerRef = useRef(null);

  const clearSentenceTimer = useCallback(() => {
    if (sentenceTimerRef.current) {
      clearTimeout(sentenceTimerRef.current);
      sentenceTimerRef.current = null;
    }
  }, []);

  const stopPlayback = useCallback(() => {
    clearSentenceTimer();
    if (typeof stopSpeechRef.current === "function") {
      stopSpeechRef.current();
      stopSpeechRef.current = null;
    }
    setIsSpeaking(false);
    setActiveSentence(-1);
  }, [clearSentenceTimer]);

  const speakCurrentStory = useCallback(
    (storyObj) => {
      if (!storyObj?.script) return;
      stopPlayback();

      const sentences = splitSentences(storyObj.script);
      const startSentencePacing = () => {
        clearSentenceTimer();
        if (!sentences.length) return;
        let idx = 0;
        setActiveSentence(0);

        const nextStep = () => {
          if (idx >= sentences.length - 1) return;
          const ms = Math.max(1800, sentences[idx].length * 65);
          sentenceTimerRef.current = setTimeout(() => {
            idx += 1;
            setActiveSentence(idx);
            nextStep();
          }, ms);
        };
        nextStep();
      };

      stopSpeechRef.current = speakHumanConversational({
        text: storyObj.script,
        lang: storyObj.langCode || lang,
        onStart: () => {
          setIsSpeaking(true);
          startSentencePacing();
        },
        onEnd: () => {
          clearSentenceTimer();
          setIsSpeaking(false);
          setActiveSentence(-1);
          stopSpeechRef.current = null;
        },
      });
    },
    [clearSentenceTimer, lang, stopPlayback]
  );

  const fetchDynamicStory = useCallback(
    async ({ targetCategory, targetLang, customRequest = "", autoPlay = true }) => {
      if (isGenerating) return;
      stopPlayback();
      setIsGenerating(true);
      setStatusMessage("");

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      try {
        const res = await fetch("/api/generate-story", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category: targetCategory,
            lang: targetLang,
            customRequest: customRequest.trim(),
            motherName: motherName.trim(),
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(`Story request failed (${res.status})`);
        }

        const data = await res.json();
        if (!data?.title || !data?.script) {
          throw new Error("Incomplete story response");
        }

        const nextStory = {
          category: data.category || targetCategory,
          langCode: targetLang,
          title: String(data.title).trim(),
          summary: String(data.summary || "").trim(),
          script: String(data.script).trim(),
        };

        setStory(nextStory);
        if (autoPlay) {
          speakCurrentStory(nextStory);
        }
      } catch {
        const fallback =
          FALLBACK_STORIES[targetCategory]?.[targetLang] ||
          FALLBACK_STORIES.Motivational.en;
        const nextStory = {
          category: targetCategory,
          langCode: targetLang,
          ...fallback,
        };
        setStory(nextStory);
        setStatusMessage("Playing a warm backup story from Amma's collection.");
        if (autoPlay) {
          speakCurrentStory(nextStory);
        }
      } finally {
        clearTimeout(timeoutId);
        setIsGenerating(false);
      }
    },
    [isGenerating, motherName, speakCurrentStory, stopPlayback]
  );

  const handleSelectCategory = (nextCat) => {
    setCategory(nextCat);
    fetchDynamicStory({
      targetCategory: nextCat,
      targetLang: lang,
      customRequest: voicePrompt,
      autoPlay: true,
    });
  };

  const handleSelectLang = (nextLang) => {
    setLang(nextLang);
    fetchDynamicStory({
      targetCategory: category,
      targetLang: nextLang,
      customRequest: voicePrompt,
      autoPlay: true,
    });
  };

  const handleVoiceRequestToggle = () => {
    const SpeechRecCtor = getSpeechRecognitionCtor();
    if (!SpeechRecCtor) {
      setStatusMessage(
        "Voice input isn't supported in this browser. Type your story request below and tap Generate."
      );
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
      setIsListening(false);
      return;
    }

    stopPlayback();

    const localeObj =
      LANGUAGES.find((item) => item.code === lang) || LANGUAGES[0];
    const recognition = new SpeechRecCtor();
    recognition.lang = localeObj.speechLocale;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setStatusMessage("Listening to what story you want...");
    };

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        transcript += event.results[i][0]?.transcript || "";
      }
      const cleaned = transcript.trim();
      setVoicePrompt(cleaned);

      const isFinal = event.results[event.results.length - 1]?.isFinal;
      if (isFinal && cleaned) {
        setIsListening(false);
        fetchDynamicStory({
          targetCategory: category,
          targetLang: lang,
          customRequest: cleaned,
          autoPlay: true,
        });
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setStatusMessage("Couldn't catch that clearly. Please try speaking or typing again.");
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setStatusMessage("Microphone couldn't start. Check browser mic permission.");
    }
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    fetchDynamicStory({
      targetCategory: category,
      targetLang: lang,
      customRequest: voicePrompt,
      autoPlay: true,
    });
  };

  const handleTogglePlay = () => {
    if (isSpeaking) {
      stopPlayback();
    } else {
      speakCurrentStory(story);
    }
  };

  useEffect(() => {
    return () => {
      stopPlayback();
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup error
      }
    };
  }, [stopPlayback]);

  const sentences = splitSentences(story.script);
  const currentCaption =
    activeSentence >= 0 && sentences[activeSentence]
      ? sentences[activeSentence]
      : story.summary;

  return (
    <section
      aria-label="Amma Animated Voice Stories"
      className="bg-white rounded-3xl border border-pink-200 shadow-sm p-4 sm:p-6 space-y-5"
    >
      {/* Header & Language Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-700 bg-pink-50 border border-pink-200 px-3 py-1 rounded-full mb-1">
            <Heart className="w-3.5 h-3.5 fill-pink-600 text-pink-600" />
            <span>Amma Voice Stories</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-pink-950">
            Stories for {motherName ? `${motherName} & Little One` : "You & Little One"}
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          {LANGUAGES.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => handleSelectLang(item.code)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                lang === item.code
                  ? "bg-pink-600 text-white border-pink-600"
                  : "bg-pink-50 text-pink-800 border-pink-200 hover:bg-pink-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-pink-700 mr-1">
          <Layers className="w-3.5 h-3.5" />
          Category:
        </span>
        {STORY_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleSelectCategory(cat.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
              category === cat.id
                ? "bg-pink-600 text-white border-pink-600"
                : "bg-white text-pink-800 border-pink-200 hover:bg-pink-50"
            }`}
          >
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>

      {/* Two Animated Scenes: Amma Telling Story + Mother & Baby Listening */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <AmmaStorytellerScene isSpeaking={isSpeaking} />
          <p className="text-xs font-medium text-pink-800 text-center">
            Amma sits and tells the story warmly
          </p>
        </div>
        <div className="space-y-1.5">
          <MotherBabyBondingScene isSpeaking={isSpeaking} />
          <p className="text-xs font-medium text-pink-800 text-center">
            Pregnant mother & little baby listen together
          </p>
        </div>
      </div>

      {/* Speak What Story You Want */}
      <form
        onSubmit={handleCustomSubmit}
        className="bg-pink-50/80 border border-pink-200 rounded-2xl p-3.5 space-y-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="custom-story-request"
            className="text-xs font-bold text-pink-900"
          >
            Speak or type the story you want to hear:
          </label>
          <button
            type="button"
            onClick={handleVoiceRequestToggle}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              isListening
                ? "bg-rose-600 text-white border-rose-600"
                : "bg-white text-pink-700 border-pink-200 hover:bg-pink-100"
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="w-3.5 h-3.5" />
                <span>Stop Mic</span>
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5" />
                <span>Speak Story Request</span>
              </>
            )}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id="custom-story-request"
            type="text"
            value={voicePrompt}
            onChange={(e) => setVoicePrompt(e.target.value)}
            placeholder="e.g., Tell a calming story about patience or freedom fighters..."
            className="flex-1 rounded-xl border border-pink-200 bg-white px-3.5 py-2 text-sm text-pink-950 placeholder:text-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-400"
          />
          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-pink-600 hover:bg-pink-700 disabled:opacity-70 text-white transition cursor-pointer shrink-0"
          >
            {isGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>{isGenerating ? "Creating..." : "Tell Story"}</span>
          </button>
        </div>
      </form>

      {statusMessage && (
        <p className="text-xs font-medium text-pink-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
          {statusMessage}
        </p>
      )}

      {/* Active Story Player & Highlighted Script */}
      <div className="bg-pink-50 border border-pink-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wide text-pink-700">
              {story.category}
            </span>
            <h3 className="text-base font-bold text-pink-950">{story.title}</h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white transition cursor-pointer ${
                isSpeaking
                  ? "bg-rose-600 hover:bg-rose-700"
                  : "bg-pink-600 hover:bg-pink-700"
              }`}
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>Listen with Baby</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                fetchDynamicStory({
                  targetCategory: category,
                  targetLang: lang,
                  customRequest: voicePrompt,
                  autoPlay: true,
                })
              }
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white hover:bg-pink-100 disabled:opacity-70 text-pink-700 border border-pink-200 transition cursor-pointer"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              <span>New Story</span>
            </button>
          </div>
        </div>

        <div className="bg-white border border-pink-200 rounded-xl px-4 py-3 text-center min-h-[64px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={`${story.title}-${activeSentence}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="text-sm font-semibold text-pink-950 leading-relaxed"
            >
              “{currentCaption}”
            </motion.p>
          </AnimatePresence>
        </div>

        <p className="text-xs sm:text-sm text-pink-900/85 leading-relaxed">
          {sentences.map((sentence, idx) => (
            <span
              key={idx}
              className={`rounded px-0.5 transition-colors ${
                idx === activeSentence
                  ? "bg-pink-200 text-pink-950 font-semibold"
                  : ""
              }`}
            >
              {sentence}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
