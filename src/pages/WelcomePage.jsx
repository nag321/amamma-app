import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, Volume2, VolumeX, DoorOpen, ArrowRight, Loader2, PhoneCall, ChevronLeft, ChevronRight } from "lucide-react";
import { fetchWelcomeJourneyDynamic } from "../services/api";
import { stopSpeech } from "../utils/countryAndSpeech";
import { speakHumanConversational } from "../utils/humanVoiceAssistant";

// from / to are minutes after midnight
const MEALS = [
  { key: "breakfast", label: "Breakfast", time: "8:00 AM", from: 360, to: 690,
    te: "అమ్మా, బ్రేక్‌ఫాస్ట్ చేశావా తల్లీ?", hi: "बेटी, क्या तुमने नाश्ता किया?", en: "Dear, have you had your breakfast?" },
  { key: "lunch", label: "Lunch", time: "1:00 PM", from: 720, to: 930,
    te: "అమ్మా, లంచ్ చేశావా తల్లీ?", hi: "बेटी, क्या तुमने दोपहर का खाना खाया?", en: "Dear, have you had your lunch?" },
  { key: "snacks", label: "Snacks", time: "5:00 PM", from: 960, to: 1140,
    te: "అమ్మా, స్నాక్స్ తిన్నావా తల్లీ?", hi: "बेटी, क्या तुमने नाश्ता-पानी किया?", en: "Dear, have you had your evening snack?" },
  { key: "dinner", label: "Dinner", time: "8:30 PM", from: 1170, to: 1380,
    te: "అమ్మా, రాత్రి భోజనం చేశావా తల్లీ?", hi: "बेटी, क्या तुमने रात का खाना खाया?", en: "Dear, have you had your dinner?" }
];

const HELLO = { te: "రా తల్లీ, స్వాగతం.", hi: "आओ बेटी, स्वागत है।", en: "Welcome home, dear." };
const MEDICINE = {
  te: "డాక్టర్ చెప్పిన మందులు ఉంటే వేసుకో.",
  hi: "डॉक्टर की बताई दवा हो तो ले लेना।",
  en: "Take any medicine your doctor advised."
};

const TRIMESTERS = {
  "First Trimester": "Your baby's heart, brain and tiny organs are forming. Rest, eat gently and drink water.",
  "Second Trimester": "Your baby is growing quickly. Eat nourishing meals and keep your checkups.",
  "Third Trimester": "Your baby is gaining weight and getting ready for birth. Rest and keep your checkups."
};

const currentMeal = () => {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  return MEALS.find((m) => minutes >= m.from && minutes <= m.to) || null;
};
const toKey = (date) => date.toLocaleDateString("en-CA");
const card = "bg-white rounded-3xl border border-pink-200 p-5 shadow-sm";

function VisitCalendar({ phone }) {
  const today = toKey(new Date());
  const [visits] = useState(() => {
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(`amma_visits_${phone}`)) || []; } catch { /* start fresh */ }
    const next = [...new Set([...saved, today])].sort();
    localStorage.setItem(`amma_visits_${phone}`, JSON.stringify(next));
    return next;
  });
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const year = month.getFullYear();
  const m = month.getMonth();
  const blanks = (month.getDay() + 6) % 7;
  const days = new Date(year, m + 1, 0).getDate();

  return (
    <section className={card}>
      <div className="flex items-center justify-between mb-3">
        <button onClick={() => setMonth(new Date(year, m - 1, 1))} aria-label="Previous month" className="p-2 bg-pink-100 rounded-xl"><ChevronLeft size={18} /></button>
        <h2 className="font-bold text-purple-950">{month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h2>
        <button onClick={() => setMonth(new Date(year, m + 1, 1))} aria-label="Next month" className="p-2 bg-pink-100 rounded-xl"><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <b key={d} className="text-purple-700">{d}</b>)}
        {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const key = toKey(new Date(year, m, i + 1));
          const visited = visits.includes(key);
          const missed = !visited && key > visits[0] && key < today;
          return (
            <div key={key} title={visited ? "Visited" : missed ? "Missed" : ""}
              className={`h-11 rounded-xl flex flex-col items-center justify-center ${
                visited ? "bg-green-500 text-white font-bold" : missed ? "bg-gray-300 text-gray-600" : "bg-pink-50"
              } ${key === today ? "ring-2 ring-pink-600" : ""}`}>
              {i + 1}
              {missed && <span className="text-[10px] leading-none">✕</span>}
            </div>
          );
        })}
      </div>
      <p className="text-xs text-gray-600 mt-3">Green: you visited. Grey ✕: missed day.</p>
    </section>
  );
}

export default function WelcomePage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState("te");
  const [open, setOpen] = useState(false);
  const [round, setRound] = useState(0);
  const [meal, setMeal] = useState(currentMeal);
  const [speaking, setSpeaking] = useState(false);
  const voice = useRef(null);
  const phone = localStorage.getItem("amma_active_phone") || localStorage.getItem("amamma_phone") || "";

  const stop = () => {
    voice.current?.();
    voice.current = null;
    stopSpeech();
    setSpeaking(false);
  };

  const script = [HELLO[language], meal ? `${meal[language]} ${MEDICINE[language]}` : ""].join(" ");

  const speak = () => {
    stop();
    voice.current = speakHumanConversational({
      text: script, lang: language,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false)
    });
  };

  useEffect(() => {
    fetchWelcomeJourneyDynamic(phone)
      .then((res) => { setData(res); setLanguage(HELLO[res.user?.language] ? res.user.language : "te"); })
      .catch((e) => setError(e.message));
    const clock = setInterval(() => setMeal(currentMeal()), 30000);
    return () => clearInterval(clock);
  }, []);

  // Knock, then open the doors
  useEffect(() => {
    if (!data) return;
    setOpen(false);
    const timer = setTimeout(() => setOpen(true), 2000);
    return () => clearTimeout(timer);
  }, [data, round]);

  // Speak only the meal that matches the time now
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(speak, 1200);
    return () => { clearTimeout(timer); stop(); };
  }, [open, language, meal?.key]);

  if (error) return (
    <p className="min-h-screen grid place-content-center text-center p-6">
      {error} <Link to="/login" className="text-pink-600 underline">Go to login</Link>
    </p>
  );
  if (!data) return <div className="min-h-screen grid place-content-center"><Loader2 className="animate-spin text-pink-600" /></div>;

  const { user, journey } = data;
  const door = "absolute inset-y-0 w-1/2 z-10 from-pink-500 via-rose-500 to-purple-600 border-4 border-amber-200 flex items-center";

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-100 via-white to-purple-100 p-4">
      <div className="max-w-5xl mx-auto space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <Link to="/home" className="flex items-center gap-2 bg-white rounded-full px-4 py-2 font-bold text-purple-800 shadow-sm"><Home size={18} /> Home</Link>
          <div className="flex gap-2">
            {[["te", "తెలుగు"], ["hi", "हिंदी"], ["en", "EN"]].map(([code, label]) => (
              <button key={code} onClick={() => setLanguage(code)}
                className={`rounded-full px-4 py-2 text-sm font-bold ${language === code ? "bg-pink-600 text-white" : "bg-white text-pink-800"}`}>{label}</button>
            ))}
          </div>
        </header>

        {/* Banner */}
        <section className="grid md:grid-cols-2 items-center gap-5 p-5 sm:p-8 rounded-[32px] bg-gradient-to-br from-purple-900 via-purple-700 to-pink-500 text-white shadow-xl">
          <div className="text-center md:text-left">
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-snug">స్వాగతం, {user.motherName} ❤️</h1>
            <p className="mt-3 text-pink-50">Month {journey.currentMonth} of 9 • Week {journey.currentWeek} • {journey.trimester}</p>
            <p className="mt-2 text-sm text-pink-100">{TRIMESTERS[journey.trimester]}</p>
            <div className="h-3 bg-white/25 rounded-full mt-4 overflow-hidden">
              <div className="h-full bg-white" style={{ width: `${journey.completionPercent}%` }} />
            </div>
            <Link to="/home" className="mt-5 inline-flex items-center gap-2 bg-white text-purple-800 rounded-full px-6 py-3 font-bold shadow-lg">
              Go To Home Page <ArrowRight size={18} />
            </Link>
          </div>
          <img src="/images/home/bonding.jpeg" alt="Grandmother caring for her pregnant granddaughter" className="w-full rounded-3xl border-4 border-white/40 shadow-2xl" />
        </section>

        <div className="grid lg:grid-cols-2 gap-5 items-start">
          {/* Door scene */}
          <section className={`${card} text-center space-y-3`}>
            <div className="relative aspect-[493/532] rounded-3xl overflow-hidden" style={{ perspective: "1100px" }}>
              <motion.img src="/images/home/welcome.jpeg" alt="Grandmother being welcomed at the door"
                className="w-full h-full object-contain"
                animate={{ scale: open ? 1 : 1.08 }} transition={{ duration: 2 }} />
              <motion.div className={`${door} left-0 justify-end bg-gradient-to-br`} style={{ transformOrigin: "left" }}
                initial={false} animate={{ rotateY: open ? -105 : 0, opacity: open ? 0 : 1 }} transition={{ duration: 2 }}>
                <span className="w-4 h-4 mr-3 rounded-full bg-amber-300" />
              </motion.div>
              <motion.div className={`${door} right-0 justify-start bg-gradient-to-bl`} style={{ transformOrigin: "right" }}
                initial={false} animate={{ rotateY: open ? 105 : 0, opacity: open ? 0 : 1 }} transition={{ duration: 2 }}>
                <span className="w-4 h-4 ml-3 rounded-full bg-amber-300" />
              </motion.div>
              {!open && (
                <motion.p animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 0.8 }}
                  className="absolute z-20 bottom-8 inset-x-16 bg-white rounded-full py-2 font-bold text-rose-600">
                  ✋ Knock, knock...
                </motion.p>
              )}
            </div>
            <button onClick={() => { stop(); setRound(round + 1); }} className="inline-flex items-center gap-2 bg-pink-100 text-pink-800 rounded-full px-5 py-2 font-bold text-sm">
              <DoorOpen size={18} /> Open again
            </button>
          </section>

          <div className="space-y-5">
            {/* Reminder for the current time only */}
            <section className={`${card} space-y-3`}>
              {meal ? (
                <>
                  <img src="/images/home/food.jpeg" alt="Grandmother feeding her granddaughter" className="w-full rounded-2xl" />
                  <p className="text-xs font-bold text-pink-600 uppercase">{meal.label} • {meal.time}</p>
                  <p className="text-lg font-bold text-purple-950">{meal[language]}</p>
                  <p className="text-sm text-gray-600">{MEDICINE[language]}</p>
                </>
              ) : (
                <p className="font-bold text-purple-950">No meal reminder right now. ❤️</p>
              )}
              <button onClick={() => (speaking ? stop() : speak())} className="inline-flex items-center gap-2 bg-pink-600 text-white rounded-full px-5 py-3 font-bold text-sm">
                {speaking ? <VolumeX size={18} /> : <Volume2 size={18} />} {speaking ? "Stop" : "అమ్మ మాట వినండి"}
              </button>
            </section>
            <VisitCalendar phone={user.fullMotherPhone || phone} />
          </div>
        </div>

        <footer className="flex justify-center">
          <a href="tel:108" className="flex items-center gap-2 bg-rose-600 text-white rounded-full px-6 py-3 font-bold"><PhoneCall size={18} /> Emergency: 108</a>
        </footer>
      </div>
    </main>
  );
}