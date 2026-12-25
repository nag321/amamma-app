import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Sparkles, HeartHandshake, ArrowRight, RotateCcw } from "lucide-react";

const PHOTO = "/images/home/bonding.jpeg";
const primary = "bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-bold shadow-md transition";

function RoundLoadingScreen({ visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45 } }}
          className="fixed inset-0 z-50 bg-gradient-to-br from-pink-100 via-rose-50 to-pink-200 flex flex-col items-center justify-center p-6"
          role="status"
        >
          <div className="relative w-40 h-40">
            <svg className="w-40 h-40 -rotate-90" viewBox="0 0 144 144">
              <circle cx="72" cy="72" r="66" fill="none" stroke="#fbcfe8" strokeWidth="7" />
              <motion.circle
                cx="72" cy="72" r="66" fill="none" stroke="#ec4899" strokeWidth="7" strokeLinecap="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                transition={{ duration: 2, ease: "easeInOut" }}
              />
            </svg>
            <img src={PHOTO} alt="" className="absolute inset-3 w-[136px] h-[136px] rounded-full object-cover" />
          </div>
          <p className="mt-5 text-xl font-extrabold text-pink-950">Amamma</p>
          <p className="text-xs font-semibold text-pink-700">Welcome to Amamma House • Preparing warm care…</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AmammaCarePhoto() {
  return (
    <motion.figure
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      className="rounded-[36px] bg-gradient-to-b from-pink-100 via-rose-50 to-white border border-pink-200 p-4 sm:p-5 shadow-xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center gap-1.5 bg-pink-600 text-white text-xs font-bold px-3 py-1 rounded-full">
          <Heart className="w-3.5 h-3.5 fill-white" /> Amamma's Loving Care
        </span>
        <span className="text-xs font-semibold text-pink-700 bg-white border border-pink-200 px-3 py-1 rounded-full">
          Mother & Baby Together
        </span>
      </div>

      <img
        src={PHOTO}
        alt="Amamma lovingly caring for her pregnant daughter"
        className="w-full rounded-3xl border-4 border-white ring-4 ring-pink-200 shadow-lg"
      />

      <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-pink-900">
        <span className="font-semibold">“You are never alone. Amamma holds you and your baby with love.”</span>
        <span className="text-xs font-bold text-pink-600">Telugu • Hindi • English</span>
      </figcaption>
    </motion.figure>
  );
}

const features = [
  [Heart, "Motherhood Support", "Daily routines, diet & vitals care in a gentle space."],
  [HeartHandshake, "Bonding Stories", "Voice stories in Telugu, Hindi & English."]
];

export default function LandingPage() {
  const [showLoader, setShowLoader] = useState(true);

  useEffect(() => {
    if (!showLoader) return;
    const timer = setTimeout(() => setShowLoader(false), 2000);
    return () => clearTimeout(timer);
  }, [showLoader]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100/80 via-white to-rose-100/80 text-pink-950">
      <RoundLoadingScreen visible={showLoader} />

      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-pink-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 text-white flex items-center justify-center">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <span className="text-xl font-extrabold">Amamma</span>
          </div>

          <nav className="flex items-center gap-2 text-sm font-semibold">
            <button onClick={() => setShowLoader(true)} aria-label="Replay intro"
              className="p-2.5 rounded-xl bg-pink-50 text-pink-700 border border-pink-200">
              <RotateCcw className="w-4 h-4" />
            </button>
            <Link to="/login" className="px-3 py-2 rounded-xl text-pink-800 hover:bg-pink-50">Login</Link>
            <Link to="/register" className={`px-4 py-2 rounded-xl ${primary}`}>Get Started</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
          <p className="inline-flex items-center gap-1.5 bg-pink-100 text-pink-800 text-xs font-bold px-3.5 py-1.5 rounded-full border border-pink-200">
            <Sparkles className="w-3.5 h-3.5 text-pink-600" /> Welcome to Amamma House
          </p>

          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
            Amamma's Warmth for{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-600">
              Mother & Baby
            </span>
          </h1>

          <p className="text-base text-pink-900/80 leading-relaxed">
            Step into <strong>Amamma</strong>, a calm, caring space where Amamma gently
            looks after expectant mothers, shares comforting voice stories for you and
            your baby, and reminds you every day that you never walk alone.
          </p>

          <Link to="/register" className={`inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm ${primary}`}>
            Start Your Journey <ArrowRight className="w-4 h-4" />
          </Link>

          <div className="grid grid-cols-2 gap-3 text-left">
            {features.map(([Icon, title, text]) => (
              <div key={title} className="p-3.5 rounded-2xl bg-white/90 border border-pink-200">
                <p className="text-xs font-extrabold flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5 text-pink-600" /> {title}
                </p>
                <p className="text-xs text-pink-800/80 mt-1">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <AmammaCarePhoto />
        </div>
      </main>
    </div>
  );
}
