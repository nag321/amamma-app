import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mic,
  MicOff,
  Volume2,
  Square,
  Sparkles,
  Heart,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";

const CATEGORIES = [
  "Mythology",
  "Pride Leaders",
  "Chinna Kathalu",
  "Moral Stories",
  "Motivational",
];

const LANGUAGES = [
  { code: "te", label: "తెలుగు (Telugu)", speechLang: "te-IN" },
  { code: "hi", label: "हिन्दी (Hindi)", speechLang: "hi-IN" },
  { code: "en", label: "English", speechLang: "en-IN" },
];

const FALLBACK_STORIES = {
  en: {
    title: "Amma's Gentle Evening Lamp",
    summary: "A calm story of warmth, hope, and togetherness for mother and baby.",
    script:
      "My dear daughter, sit softly and feel the calm around you. Even when the day feels heavy, Amma is right here beside you, and your little one inside feels every peaceful breath you take. A tiny lamp in a quiet courtyard can light up the whole evening with warmth. You are never alone on this journey, and your baby is growing wrapped in love.",
  },
  te: {
    title: "అమ్మ దీపం ప్రేమ కథ",
    summary: "తల్లికి, కడుపులోని బిడ్డకు ప్రశాంతతను ఇచ్చే మధురమైన కథ.",
    script:
      "నా బంగారు తల్లీ, ప్రశాంతంగా కూర్చుని నెమ్మదిగా శ్వాస తీసుకో. నీకు తోడుగా అమ్మ ఎప్పుడూ ఇక్కడే ఉంది, నీ లోపల ఉన్న చిట్టి ప్రాణం నీ ప్రతి చిరునవ్వును ప్రేమతో గ్రహిస్తోంది. చీకటిలో వెలిగే చిన్న దీపం ఎలా ఆశను నింపుతుందో, అలాగే అమ్మ ఆశీర్వాదం నిన్ను ఎప్పుడూ కాపాడుతుంది. నువ్వు ఎప్పటికీ ఒంటరివి కాదు.",
  },
  hi: {
    title: "अम्मा का स्नेह भरा दीपक",
    summary: "माँ और गर्भ में पल रहे शिशु के लिए शांत और स्नेहमय कहानी।",
    script:
      "मेरी प्यारी बेटी, आराम से बैठो और गहरी, शांत साँस लो। अम्मा हर पल तुम्हारे साथ हैं, और तुम्हारे भीतर का नन्हा शिशु तुम्हारी हर शांत धड़कन को महसूस कर रहा है। जैसे एक छोटा सा दीपक आँगन को उजाला देता है, वैसे ही अम्मा का प्यार तुम्हें हमेशा सहारा देता है। तुम कभी अकेली नहीं हो।",
  },
};

export default function BondingStoriesPage() {
  const [category, setCategory] = useState("Mythology");
  const [lang, setLang] = useState("te");
  const [topic, setTopic] = useState("");
  const [story, setStory] = useState(FALLBACK_STORIES.te);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [recentTitles, setRecentTitles] = useState([]);

  const recognitionRef = useRef(null);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, []);

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const speakStory = (storyObj = story, targetLang = lang) => {
    if (!storyObj?.script || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${storyObj.title}. ${storyObj.script}`);
    const langMeta = LANGUAGES.find((l) => l.code === targetLang);
    utterance.lang = langMeta?.speechLang || "en-IN";
    utterance.rate = 0.92;
    utterance.pitch = 1.05;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const handleGenerateStory = async ({ daily = false, customTopic = topic } = {}) => {
    stopSpeaking();
    setLoading(true);
    setError("");

    const dateKey = new Date().toISOString().split("T")[0];
    const cleanTopic = String(customTopic || "").trim();

    try {
      const res = await fetch("/api/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          lang,
          topic: cleanTopic,
          daily,
          dateKey,
          avoidTitles: recentTitles,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not load story from server.");
      }

      setStory(data);
      if (data.title) {
        setRecentTitles((prev) =>
          [data.title, ...prev.filter((t) => t !== data.title)].slice(0, 14)
        );
      }
    } catch (err) {
      const fallback = FALLBACK_STORIES[lang] || FALLBACK_STORIES.en;
      setStory(
        cleanTopic
          ? {
              ...fallback,
              summary: `${fallback.summary} (Topic requested: ${cleanTopic})`,
            }
          : fallback
      );
      setError(err.message || "Showing Amma's comforting story offline.");
    } finally {
      setLoading(false);
    }
  };

  const toggleVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Voice recognition is not supported in this browser. Type your story topic below.");
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    const langMeta = LANGUAGES.find((l) => l.code === lang);
    recognition.lang = langMeta?.speechLang || "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setError("");
      setListening(true);
    };

    recognition.onresult = (event) => {
      const spokenText = event.results?.[0]?.[0]?.transcript || "";
      setTopic(spokenText);
      setListening(false);
      if (spokenText.trim()) {
        handleGenerateStory({ daily: false, customTopic: spokenText.trim() });
      }
    };

    recognition.onerror = () => {
      setListening(false);
      setError("Could not hear clearly. Please try speaking again or type a topic.");
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100/80 via-white to-rose-100/80 text-pink-950 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 border border-pink-200 rounded-2xl px-4 py-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-pink-700 hover:text-pink-950 bg-pink-50 px-3 py-1.5 rounded-xl border border-pink-200"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Amamma House</span>
            </Link>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-pink-950">
                Amma Bonding Voice Stories
              </h1>
              <p className="text-xs text-pink-700">
                Tell Amma what story you want for you and your little one
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLang(item.code)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  lang === item.code
                    ? "bg-pink-600 text-white shadow-2xs"
                    : "bg-pink-50 text-pink-800 hover:bg-pink-100 border border-pink-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-pink-200 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-600 bg-pink-50 border border-pink-200 px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Amamma Asks</span>
              </span>
              <p className="text-sm sm:text-base font-bold text-pink-950 pt-1">
                “My dear daughter, which story would you like me to tell you and your baby today?”
              </p>
            </div>

            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition cursor-pointer shrink-0 ${
                listening
                  ? "bg-rose-600 text-white animate-pulse"
                  : "bg-pink-100 hover:bg-pink-200 text-pink-900 border border-pink-300"
              }`}
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{listening ? "Listening…" : "Speak to Amma"}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  category === cat
                    ? "bg-gradient-to-r from-pink-500 to-rose-600 text-white"
                    : "bg-pink-50/80 text-pink-800 hover:bg-pink-100 border border-pink-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Optional topic (e.g., Krishna, rain, courage, Savitri)..."
              className="flex-1 rounded-2xl border border-pink-200 bg-pink-50/40 px-4 py-2.5 text-sm text-pink-950 placeholder:text-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
            <button
              type="button"
              onClick={() => handleGenerateStory({ daily: false })}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 disabled:opacity-60 text-white text-sm font-bold shadow-sm transition cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              <span>{loading ? "Crafting…" : "New Story"}</span>
            </button>
            <button
              type="button"
              onClick={() => handleGenerateStory({ daily: true })}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-white hover:bg-pink-50 disabled:opacity-60 text-pink-800 text-sm font-bold border border-pink-200 transition cursor-pointer"
            >
              <span>Today's Story</span>
            </button>
          </div>

          {error && (
            <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
              {error}
            </p>
          )}
        </div>

        <motion.div
          key={story.title}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-3xl border border-pink-200 p-6 shadow-sm space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-pink-600">
                <Heart className="w-3.5 h-3.5 fill-pink-600" />
                <span>{category}</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-pink-950 mt-1">
                {story.title}
              </h2>
              {story.summary && (
                <p className="text-xs sm:text-sm text-pink-700 mt-1">{story.summary}</p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!speaking ? (
                <button
                  type="button"
                  onClick={() => speakStory()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-pink-600 hover:bg-pink-700 text-white text-xs sm:text-sm font-bold shadow-2xs transition cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Listen to Amma</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopSpeaking}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold shadow-2xs transition cursor-pointer"
                >
                  <Square className="w-4 h-4" />
                  <span>Stop Voice</span>
                </button>
              )}
            </div>
          </div>

          <p className="text-base sm:text-lg leading-relaxed text-pink-950/90 bg-pink-50/60 border border-pink-100 rounded-2xl p-4 sm:p-5">
            {story.script}
          </p>
        </motion.div>
      </div>
    </div>
  );
}