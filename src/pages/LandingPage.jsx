import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Sparkles,
  BookOpen,
  HeartHandshake,
  ArrowRight,
  RotateCcw,
} from "lucide-react";

function RoundLoadingScreen({ visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="amamma-round-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeOut" } }}
          className="fixed inset-0 z-50 bg-gradient-to-br from-pink-100 via-rose-50 to-pink-200 flex flex-col items-center justify-center p-6"
          aria-live="polite"
          aria-label="Loading Amamma House"
        >
          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* Outer static track */}
            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 144 144">
              <circle
                cx="72"
                cy="72"
                r="62"
                fill="none"
                stroke="#fbcfe8"
                strokeWidth="8"
              />
              {/* 2-second animated circular progress ring */}
              <motion.circle
                cx="72"
                cy="72"
                r="62"
                fill="none"
                stroke="url(#amammaRingGrad)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 62}
                initial={{ strokeDashoffset: 2 * Math.PI * 62 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 2, ease: "easeInOut" }}
              />
              <defs>
                <linearGradient id="amammaRingGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ec4899" />
                  <stop offset="100%" stopColor="#e11d48" />
                </linearGradient>
              </defs>
            </svg>

            {/* Center pregnant woman emblem */}
            <div className="absolute inset-3 rounded-full bg-white shadow-md border border-pink-200 flex items-center justify-center overflow-hidden">
              <svg viewBox="0 0 100 100" className="w-24 h-24">
                <circle cx="50" cy="50" r="46" fill="#fdf2f8" />
                {/* Hair & bun */}
                <circle cx="60" cy="25" r="7" fill="#2a1226" />
                <circle cx="48" cy="31" r="10" fill="#f3b891" />
                <path
                  d="M38 30 C38 20, 58 20, 58 30 C53 25, 43 25, 38 30 Z"
                  fill="#2a1226"
                />
                {/* Soft smile */}
                <circle cx="45" cy="31" r="1.3" fill="#2a1226" />
                <circle cx="52" cy="31" r="1.3" fill="#2a1226" />
                <path
                  d="M46 35 Q49 38 52 35"
                  stroke="#be123c"
                  strokeWidth="1.5"
                  fill="none"
                  strokeLinecap="round"
                />
                {/* Gown & pregnant bump */}
                <path
                  d="M37 42 Q34 62 42 82 L60 82 Q65 65 56 42 Z"
                  fill="#ec4899"
                />
                <circle cx="55" cy="63" r="14" fill="#f472b6" />
                <motion.circle
                  cx="55"
                  cy="63"
                  r="8"
                  fill="#ffe4e6"
                  animate={{ scale: [0.95, 1.08, 0.95] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
                {/* Gentle hand holding bump */}
                <path
                  d="M44 48 Q41 60 51 66"
                  stroke="#f3b891"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </div>
          </div>

          <div className="mt-5 text-center space-y-1">
            <p className="text-xl font-extrabold tracking-tight text-pink-950">
              Amamma
            </p>
            <p className="text-xs font-semibold text-pink-700">
              Welcome to Amamma House • Preparing warm care…
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AmammaCareLeaderIllustration() {
  const skin = "#f2b48a";

  return (
    <div className="relative rounded-3xl bg-gradient-to-b from-pink-50 via-rose-50/80 to-white border border-pink-200 p-4 sm:p-6 shadow-md overflow-hidden">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center gap-1.5 bg-pink-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-2xs">
          <Heart className="w-3.5 h-3.5 fill-white" />
          Amamma's Loving Care
        </span>
        <span className="text-xs font-semibold text-pink-700 bg-white/90 border border-pink-200 px-3 py-1 rounded-full">
          Mother & Baby Together
        </span>
      </div>

      <svg
        viewBox="0 0 420 270"
        className="w-full h-auto rounded-2xl border border-pink-100 bg-white"
        role="img"
        aria-label="Amamma lovingly caring for an expectant mother in Amamma House"
      >
        <defs>
          <linearGradient id="amammaHouseWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fdf2f8" />
            <stop offset="100%" stopColor="#ffe4e6" />
          </linearGradient>
          <radialGradient id="warmHalo">
            <stop offset="0%" stopColor="#fbcfe8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#fbcfe8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="babyGlow">
            <stop offset="0%" stopColor="#fff1f2" />
            <stop offset="100%" stopColor="#fda4af" />
          </radialGradient>
        </defs>

        {/* Warm room & arch */}
        <rect width="420" height="270" fill="url(#amammaHouseWall)" />
        <path
          d="M60 230 V105 Q60 32 210 32 Q360 32 360 105 V230 Z"
          fill="#ffffff"
          fillOpacity="0.72"
        />
        <circle cx="210" cy="135" r="115" fill="url(#warmHalo)" />

        {/* Floor & woven rug */}
        <rect y="222" width="420" height="48" fill="#fce7f3" />
        <ellipse cx="210" cy="236" rx="175" ry="20" fill="#f9a8d4" />
        <ellipse
          cx="210"
          cy="236"
          rx="145"
          ry="13"
          fill="#fbcfe8"
          stroke="#ec4899"
          strokeDasharray="4 4"
        />

        {/* ------------------ AMMAMMA (CARING ELDER) ------------------ */}
        <motion.g
          animate={{ y: [0, -2, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        >
          {/* Seated drape */}
          <ellipse cx="132" cy="226" rx="54" ry="13" fill="#9d174d" />
          <path
            d="M84 226 Q82 162 132 146 Q182 162 178 226 Z"
            fill="#db2777"
          />
          <path
            d="M132 146 Q165 165 178 216 L160 222 Q148 180 124 156 Z"
            fill="#fbcfe8"
            opacity="0.75"
          />

          {/* Amamma head, silver hair bun & warm smile */}
          <rect x="126" y="132" width="12" height="16" fill={skin} />
          <circle cx="114" cy="84" r="10" fill="#d1d5db" stroke="#9ca3af" />
          <circle cx="132" cy="114" r="22" fill={skin} />
          <path
            d="M109 112 Q109 84 132 84 Q155 84 155 112 Q144 96 132 96 Q120 96 109 112 Z"
            fill="#d1d5db"
          />
          <circle cx="132" cy="104" r="2.3" fill="#dc2626" />
          <circle cx="124" cy="114" r="2.2" fill="#31102f" />
          <circle cx="140" cy="114" r="2.2" fill="#31102f" />
          <circle cx="119" cy="121" r="3.2" fill="#fda4af" opacity="0.65" />
          <circle cx="145" cy="121" r="3.2" fill="#fda4af" opacity="0.65" />
          <path
            d="M125 124 Q132 131 139 124"
            stroke="#be123c"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />

          {/* Amamma's caring arm reaching gently toward mother & baby */}
          <motion.path
            d="M156 164 Q186 174 206 192"
            stroke={skin}
            strokeWidth="9.5"
            strokeLinecap="round"
            fill="none"
            animate={{ rotate: [-2, 3, -2] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformBox: "view-box", transformOrigin: "156px 164px" }}
          />
          <circle cx="207" cy="193" r="5.5" fill={skin} />
        </motion.g>

        {/* ------------------ EXPECTANT MOTHER ------------------ */}
        <motion.g
          animate={{ y: [0, -1.5, 0] }}
          transition={{
            duration: 3.2,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.3,
          }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        >
          <ellipse cx="268" cy="226" rx="52" ry="13" fill="#be185d" />
          <path
            d="M222 226 Q220 162 268 148 Q316 162 312 226 Z"
            fill="#f472b6"
          />

          {/* Pregnant belly & glowing baby inside */}
          <circle
            cx="262"
            cy="196"
            r="34"
            fill="#f9a8d4"
            stroke="#db2777"
            strokeWidth="1.5"
          />
          <motion.circle
            cx="262"
            cy="196"
            r="24"
            fill="url(#babyGlow)"
            stroke="#fb7185"
            strokeWidth="1.5"
            strokeDasharray="3 3"
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ duration: 2.2, repeat: Infinity }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
          {/* Tiny baby silhouette */}
          <circle cx="256" cy="191" r="8" fill="#fed7aa" />
          <ellipse cx="265" cy="202" rx="9.5" ry="7.5" fill="#fed7aa" />
          <path
            d="M253 191 q2 2 4 0"
            stroke="#7c2d12"
            strokeWidth="1.2"
            fill="none"
            strokeLinecap="round"
          />

          {/* Mother's hands cradling her bump */}
          <path
            d="M242 168 Q232 192 248 212"
            stroke={skin}
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M288 168 Q296 192 278 212"
            stroke={skin}
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />

          {/* Mother head & serene smile */}
          <rect x="262" y="132" width="12" height="16" fill={skin} />
          <path
            d="M288 114 Q302 146 292 178"
            stroke="#2a1226"
            strokeWidth="8.5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="268" cy="114" r="21" fill={skin} />
          <path
            d="M246 114 Q246 88 268 88 Q290 88 290 114 Q278 98 268 98 Q256 98 246 114 Z"
            fill="#2a1226"
          />
          <circle cx="268" cy="105" r="2.3" fill="#dc2626" />
          <circle cx="260" cy="115" r="2.1" fill="#2a1226" />
          <circle cx="276" cy="115" r="2.1" fill="#2a1226" />
          <circle cx="255" cy="122" r="3" fill="#fda4af" opacity="0.65" />
          <circle cx="281" cy="122" r="3" fill="#fda4af" opacity="0.65" />
          <path
            d="M261 124 Q268 131 275 124"
            stroke="#be123c"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </motion.g>

        {/* Floating hearts of care */}
        {[
          [188, 152, 0],
          [214, 142, 0.8],
          [242, 150, 1.5],
        ].map(([x, y, d], idx) => (
          <motion.text
            key={idx}
            x={x}
            y={y}
            fontSize="14"
            fill="#f43f5e"
            textAnchor="middle"
            animate={{ y: [y, y - 24], opacity: [0, 1, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, delay: d }}
          >
            ♥
          </motion.text>
        ))}
      </svg>

      <div className="mt-3 pt-3 border-t border-pink-100 flex flex-wrap items-center justify-between gap-2 text-xs text-pink-900">
        <span className="font-semibold">
          “You are never alone—Amamma holds you and your baby with love.”
        </span>
        <span className="font-bold text-pink-600">Telugu • Hindi • English</span>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [showLoader, setShowLoader] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLoader(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const replayLoader = () => {
    setShowLoader(true);
    setTimeout(() => {
      setShowLoader(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100/80 via-white to-rose-100/80 text-pink-950">
      <RoundLoadingScreen visible={showLoader} />

      {/* Top Welcome Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-pink-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 text-white flex items-center justify-center shadow-sm">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-pink-600">
                Welcome to Amamma House
              </p>
              <span className="text-lg sm:text-xl font-extrabold text-pink-950 tracking-tight">
                Amamma
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm font-semibold">
            <button
              type="button"
              onClick={replayLoader}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 transition cursor-pointer"
              title="Replay 2-second loading screen"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">2s Intro</span>
            </button>
            <Link
              to="/stories"
              className="px-3.5 py-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-800 border border-pink-200 transition"
            >
              Voice Stories
            </Link>
            <Link
              to="/login"
              className="px-3.5 py-2 rounded-xl text-pink-800 hover:bg-pink-50 transition"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white shadow-sm transition"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content with Center Leader */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Warm Welcome Copy */}
          <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 bg-pink-100 text-pink-800 text-xs font-bold px-3.5 py-1.5 rounded-full border border-pink-200">
              <Sparkles className="w-3.5 h-3.5 text-pink-600" />
              <span>Welcome to Amamma House</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-pink-950 leading-tight">
              Amamma's Warmth for{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-600">
                Mother & Baby
              </span>
            </h1>

            <p className="text-sm sm:text-base text-pink-900/80 leading-relaxed">
              Step into <strong>Amamma</strong>—a calm, caring space where Amamma
              gently looks after expectant mothers, shares comforting voice stories
              for you and your baby, and reminds you every day that you never walk
              alone.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white text-sm font-bold shadow-md transition"
              >
                <span>Start Your Journey</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/stories"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white hover:bg-pink-50 text-pink-800 text-sm font-bold border border-pink-200 transition"
              >
                <BookOpen className="w-4 h-4 text-pink-600" />
                <span>Listen to Amamma</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-left">
              <div className="p-3.5 rounded-2xl bg-white/90 border border-pink-200">
                <p className="text-xs font-extrabold text-pink-950 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-600 fill-rose-600" />
                  <span>Motherhood Support</span>
                </p>
                <p className="text-[11px] text-pink-800/80 mt-1">
                  Daily routines, diet & vitals care in a gentle space.
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/90 border border-pink-200">
                <p className="text-xs font-extrabold text-pink-950 flex items-center gap-1.5">
                  <HeartHandshake className="w-3.5 h-3.5 text-pink-600" />
                  <span>Bonding Stories</span>
                </p>
                <p className="text-[11px] text-pink-800/80 mt-1">
                  Interactive voice stories in Telugu, Hindi & English.
                </p>
              </div>
            </div>
          </div>

          {/* Center Leader: Beautiful Amamma Taking Care of Expectant Mother */}
          <div className="lg:col-span-7">
            <AmammaCareLeaderIllustration />
          </div>
        </div>
      </main>
    </div>
  );
}