// Put in src/components/
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { setAutoHumanVoiceEnabled } from "../utils/humanVoiceAssistant";

setAutoHumanVoiceEnabled(false); // stops the old auto voices from talking over Amma

// address -> recording name
const PAGES = {
  "/": "landing", "/login": "login", "/register": "register", "/home": "home",
  "/dashboard": "dashboard", "/diet-plan": "food", "/pregnancy-yoga": "yoga",
  "/calendar": "calendar", "/appointments": "doctor", "/baby-growth": "baby",
  "/profile": "profile", "/amma-voice-stories": "story"
};

export const LINES = {
  landing: { te: "రా అమ్మా, అమ్మమ్మ ఇంటికి స్వాగతం.", hi: "आओ बेटी, अम्मम्मा के घर में स्वागत है।", en: "Come, dear. Welcome to Amamma's house." },
  login: { te: "నీ ఫోన్ నంబర్ రాయి తల్లీ.", hi: "बेटी, अपना फ़ोन नंबर लिखो।", en: "Type your phone number, dear." },
  register: { te: "నీ వివరాలు నెమ్మదిగా చెప్పు అమ్మా.", hi: "अपनी जानकारी आराम से भरो बेटी।", en: "Fill in your details slowly, dear." },
  home: { te: "నీకు ఏం కావాలో బొమ్మను నొక్కు తల్లీ.", hi: "जो चाहिए, उस तस्वीर को दबाओ बेटी।", en: "Tap the picture for what you need." },
  dashboard: { te: "ఈరోజు పనులు చూద్దాం రా అమ్మా.", hi: "आओ, आज के काम देखें।", en: "Let us see today's tasks." },
  food: { te: "సమయానికి మంచి భోజనం చేయి తల్లీ.", hi: "समय पर अच्छा खाना खाओ बेटी।", en: "Eat good food on time, dear." },
  yoga: { te: "నెమ్మదిగా చేయి. నొప్పి ఉంటే ఆపేయి అమ్మా.", hi: "धीरे करो। दर्द हो तो रुक जाओ।", en: "Go slowly. Stop if it hurts." },
  calendar: { te: "నీ వారం, నీ పరీక్షల తేదీలు ఇక్కడ ఉన్నాయి.", hi: "तुम्हारा सप्ताह और जाँच की तारीखें यहाँ हैं।", en: "Here are your week and checkup dates." },
  doctor: { te: "డాక్టర్ దగ్గరకు వెళ్లడం మర్చిపోకు తల్లీ.", hi: "डॉक्टर के पास जाना मत भूलना।", en: "Do not forget your doctor visit." },
  baby: { te: "నీ బిడ్డ ఎలా పెరుగుతున్నాడో చూద్దాం.", hi: "देखें, तुम्हारा बच्चा कैसे बढ़ रहा है।", en: "Let us see how your baby is growing." },
  profile: { te: "ఇవి నీ వివరాలు అమ్మా.", hi: "ये तुम्हारी जानकारी है।", en: "These are your details." },
  story: { te: "రా అమ్మా, ఒక మంచి కథ చెప్తాను.", hi: "आओ, एक अच्छी कहानी सुनाती हूँ।", en: "Come, I will tell you a nice story." }
};

// Add your page text here: "English": ["Telugu", "Hindi"]
const WORDS = {
  "Home": ["హోమ్", "होम"],
  "Profile": ["ప్రొఫైల్", "प्रोफ़ाइल"],
  "Calendar": ["క్యాలెండర్", "कैलेंडर"],
  "Login": ["లాగిన్", "लॉगिन"],
  "Save": ["సేవ్ చేయండి", "सेव करें"],
  "Doctor Appointments": ["డాక్టర్ అపాయింట్‌మెంట్లు", "डॉक्टर अपॉइंटमेंट"]
};

const Lang = createContext({ lang: "en", t: (text) => text });
export const useLang = () => useContext(Lang);

export default function AmmaSite({ children }) {
  const { pathname } = useLocation();
  const [lang, setLang] = useState(() => localStorage.getItem("amma_lang") || "te");
  const [on, setOn] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const audio = useRef(null);
  const page = PAGES[pathname];

  const stop = () => {
    audio.current?.pause();
    audio.current = null;
    window.speechSynthesis?.cancel();
  };

  const play = () => {
    stop();
    if (!page) return;
    const current = new Audio(`/audio/${lang}/${page}.mp3`);
    audio.current = current;
    current.play().then(() => setBlocked(false)).catch((e) => {
      if (audio.current !== current) return;
      if (e.name === "NotAllowedError") return setBlocked(true);
      // Recording missing: use the device voice for now
      if (!window.speechSynthesis) return;
      const talk = new SpeechSynthesisUtterance(LINES[page][lang]);
      talk.lang = `${lang}-IN`;
      talk.rate = 0.85;
      window.speechSynthesis.speak(talk);
    });
  };

  useEffect(() => {
    localStorage.setItem("amma_lang", lang);
    document.documentElement.lang = lang;
    if (on) play();
    return stop;
  }, [page, lang, on]);

  const t = (text) => (lang === "en" ? text : WORDS[text]?.[lang === "te" ? 0 : 1] || text);

  return (
    <Lang.Provider value={{ lang, setLang, t }}>
      {children}
      <div className="fixed left-3 bottom-20 z-50 flex gap-1 bg-white border border-pink-300 rounded-full p-1 shadow-xl">
        {[["te", "తె"], ["hi", "हि"], ["en", "EN"]].map(([code, label]) => (
          <button key={code} onClick={() => setLang(code)}
            className={`w-10 h-10 rounded-full text-sm font-bold ${lang === code ? "bg-pink-600 text-white" : "text-pink-800"}`}>
            {label}
          </button>
        ))}
        <button onClick={() => setOn(!on)} aria-label={on ? "Turn voice off" : "Turn voice on"} className="w-10 h-10 rounded-full text-lg">
          {on ? "🔊" : "🔇"}
        </button>
      </div>
      {blocked && on && (
        <button onClick={play} className="fixed inset-x-6 bottom-36 z-50 max-w-sm mx-auto bg-pink-600 text-white rounded-full py-4 font-bold shadow-2xl">
          🔊 {lang === "te" ? "అమ్మ మాట వినడానికి నొక్కండి" : lang === "hi" ? "अम्मा की आवाज़ सुनने के लिए दबाएँ" : "Tap to hear Amma"}
        </button>
      )}
    </Lang.Provider>
  );
}