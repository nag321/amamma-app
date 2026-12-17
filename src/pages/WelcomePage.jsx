import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart,
  Volume2,
  VolumeX,
  Calendar,
  Sparkles,
  ArrowRight,
  Utensils,
  Activity,
  FolderHeart,
  LayoutDashboard,
  ShieldCheck,
  PhoneCall,
  Loader2,
  Bell,
  BellRing,
  Sun,
  Sunset,
  Moon,
  Coffee,
  Play,
  Pause,
  RotateCcw,
  BookOpenCheck,
  CheckCircle2,
  Hand,
  DoorOpen,
  Gauge,
  Send,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { fetchWelcomeJourneyDynamic } from "../services/api";
import { speakText, stopSpeech } from "../utils/countryAndSpeech";
import {
  getPageMottoAndQuestion,
  speakHumanConversational,
} from "../utils/humanVoiceAssistant";

const TRIMESTER_MEANINGS = {
  "First Trimester": {
    badge: "Months 1 – 3 (Weeks 1 – 12)",
    meaning:
      "A trimester is one of the 3 stages of pregnancy (about 3 months each). In the 1st Trimester, your baby's heart, brain, and tiny organs begin forming—rest, gentle meals, and calm hydration matter most.",
  },
  "Second Trimester": {
    badge: "Months 4 – 6 (Weeks 13 – 27)",
    meaning:
      "A trimester is one of the 3 stages of pregnancy (about 3 months each). In the 2nd Trimester, nausea usually eases, energy returns, and your baby grows rapidly—nourishing meals, medicine on time, and light walks help you thrive.",
  },
  "Third Trimester": {
    badge: "Months 7 – 9 (Weeks 28 – 40)",
    meaning:
      "A trimester is one of the 3 stages of pregnancy (about 3 months each). In the 3rd Trimester, your baby gains healthy weight and prepares for birth—regular meals, rest, and checkups keep you both ready.",
  },
};

const SIMPLE_MEAL_REMINDERS = [
  {
    key: "breakfast",
    label: "Breakfast",
    clockLabel: "8:00 o'clock",
    time: "08:00 AM",
    hour: 8,
    minute: 0,
    reminderText: "At 8:00 o'clock, did you have your breakfast? Please have your breakfast and take medicine.",
    accent: "from-amber-400 to-orange-500",
    bgSoft: "bg-amber-50/70 border-amber-200",
    icon: Coffee,
  },
  {
    key: "lunch",
    label: "Lunch",
    clockLabel: "1:00 o'clock",
    time: "01:00 PM",
    hour: 13,
    minute: 0,
    reminderText: "At 1:00 o'clock, did you have your lunch? Please have your lunch and take medicine.",
    accent: "from-pink-500 to-rose-500",
    bgSoft: "bg-pink-50/70 border-pink-200",
    icon: Sun,
  },
  {
    key: "snacks",
    label: "Snacks",
    clockLabel: "5:00 o'clock",
    time: "05:00 PM",
    hour: 17,
    minute: 0,
    reminderText: "At 5:00 o'clock, did you have your snacks? Please have your snacks and take medicine if needed.",
    accent: "from-rose-400 to-pink-600",
    bgSoft: "bg-rose-50/70 border-rose-200",
    icon: Sunset,
  },
  {
    key: "dinner",
    label: "Dinner",
    clockLabel: "8:30 o'clock",
    time: "08:30 PM",
    hour: 20,
    minute: 30,
    reminderText: "At 8:30 o'clock, did you have your dinner? Please have your dinner and take medicine.",
    accent: "from-purple-500 to-pink-600",
    bgSoft: "bg-purple-50/60 border-pink-200",
    icon: Moon,
  },
];

const SURYA_POSES = [
  {
    step: 1,
    name: "Pranamasana (Prayer Pose)",
    breath: "Exhale gently",
    instruction:
      "Stand tall with feet hip-width apart for balance. Join palms at your heart and relax shoulders.",
    arms: "prayer",
    torsoAngle: 0,
  },
  {
    step: 2,
    name: "Hasta Uttanasana (Gentle Overhead Reach)",
    breath: "Inhale slowly",
    instruction:
      "Raise both arms softly upward without arching your lower back. Feel your ribs expand.",
    arms: "up",
    torsoAngle: -4,
  },
  {
    step: 3,
    name: "Ardha Uttanasana (Supported Half-Fold)",
    breath: "Exhale slowly",
    instruction:
      "Keep knees slightly bent, place hands on thighs or a chair, and keep your spine long—never compress the belly.",
    arms: "forward",
    torsoAngle: 28,
  },
  {
    step: 4,
    name: "Tadasana & Belly Breathing (Rest)",
    breath: "Inhale & Exhale deeply",
    instruction:
      "Return upright, place one hand on your heart and one on your baby bump, and take 3 slow breaths.",
    arms: "heartBelly",
    torsoAngle: 0,
  },
];

function ReminderCharacterAnimation({ reminderKey, speedFactor, isActive }) {
  const bobDur = 1.6 / speedFactor;

  return (
    <motion.svg
      viewBox="0 0 120 110"
      className="w-24 h-22 shrink-0"
      animate={isActive ? { y: [0, -4, 0], scale: [1, 1.03, 1] } : { y: [0, -2.5, 0] }}
      transition={{ duration: bobDur, repeat: Infinity, ease: "easeInOut" }}
    >
      {/* Soft halo */}
      <circle cx="60" cy="56" r="42" fill="#fce7f3" opacity="0.85" />

      {/* Caring mom head */}
      <circle cx="52" cy="40" r="15" fill="#fed7aa" />
      <path d="M38 37 C38 22, 66 22, 66 37 C61 30, 43 30, 38 37 Z" fill="#4a1d1f" />
      <circle cx="47" cy="40" r="1.8" fill="#31102f" />
      <circle cx="57" cy="40" r="1.8" fill="#31102f" />
      <path d="M48 46 Q52 50 56 46" stroke="#be123c" strokeWidth="1.8" fill="none" strokeLinecap="round" />

      {/* Dress & gentle baby bump */}
      <path d="M40 56 L64 56 L70 92 L34 92 Z" fill="#ec4899" />
      <ellipse cx="61" cy="76" rx="12" ry="14" fill="#f472b6" />

      {/* Animated item by meal type */}
      {reminderKey === "breakfast" && (
        <motion.g
          animate={{ rotate: [-5, 5, -5] }}
          transition={{ duration: 1.8 / speedFactor, repeat: Infinity }}
          style={{ transformOrigin: "84px 72px" }}
        >
          <path d="M73 68 L95 68 L91 82 L77 82 Z" fill="#ffffff" stroke="#f59e0b" strokeWidth="2.5" />
          <path d="M95 71 Q101 71 101 76 Q101 80 95 80" stroke="#f59e0b" strokeWidth="2.2" fill="none" />
          <path d="M80 62 Q82 57 80 53" stroke="#fb923c" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M88 62 Q90 57 88 53" stroke="#fb923c" strokeWidth="2" fill="none" strokeLinecap="round" />
        </motion.g>
      )}

      {reminderKey === "lunch" && (
        <motion.g
          animate={{ scale: [0.96, 1.05, 0.96] }}
          transition={{ duration: 1.7 / speedFactor, repeat: Infinity }}
          style={{ transformOrigin: "85px 75px" }}
        >
          <path d="M70 72 L100 72 C100 84, 70 84, 70 72 Z" fill="#fde047" stroke="#ec4899" strokeWidth="2" />
          <circle cx="80" cy="68" r="4" fill="#22c55e" />
          <circle cx="90" cy="68" r="4" fill="#f43f5e" />
        </motion.g>
      )}

      {reminderKey === "snacks" && (
        <motion.g
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 1.5 / speedFactor, repeat: Infinity }}
        >
          <circle cx="83" cy="72" r="10" fill="#fb7185" />
          <path d="M83 62 Q86 55 91 57" stroke="#16a34a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <circle cx="80" cy="69" r="2" fill="#fff" opacity="0.7" />
        </motion.g>
      )}

      {reminderKey === "dinner" && (
        <motion.g
          animate={{ rotate: [-6, 6, -6] }}
          transition={{ duration: 2 / speedFactor, repeat: Infinity }}
          style={{ transformOrigin: "86px 70px" }}
        >
          <circle cx="86" cy="72" r="11" fill="#fef08a" stroke="#a855f7" strokeWidth="2" />
          <path d="M82 72 L90 72 M86 68 L86 76" stroke="#9333ea" strokeWidth="2" strokeLinecap="round" />
        </motion.g>
      )}
    </motion.svg>
  );
}

function PregnantKnockingCharacter({ isKnocking, speedFactor }) {
  const knockCycle = 1.45 / speedFactor;
  return (
    <motion.svg
      viewBox="0 0 180 220"
      className="w-40 h-48 drop-shadow-md"
      animate={isKnocking ? { x: [0, 5, 0, 5, 0] } : { x: 0 }}
      transition={{ duration: knockCycle, repeat: isKnocking ? Infinity : 0, repeatDelay: 0.6 }}
    >
      <circle cx="82" cy="48" r="22" fill="#fed7aa" />
      <path d="M60 44 C60 22, 104 22, 104 44 C98 35, 68 35, 60 44 Z" fill="#4a1d1f" />
      <circle cx="75" cy="48" r="2.5" fill="#31102f" />
      <circle cx="89" cy="48" r="2.5" fill="#31102f" />
      <circle cx="71" cy="54" r="3" fill="#fda4af" opacity="0.7" />
      <circle cx="93" cy="54" r="3" fill="#fda4af" opacity="0.7" />
      <path d="M77 56 Q82 61 87 56" stroke="#be123c" strokeWidth="2.2" fill="none" strokeLinecap="round" />

      <path d="M64 74 L100 74 L108 152 L56 152 Z" fill="#ec4899" />
      <ellipse cx="96" cy="126" rx="22" ry="25" fill="#f472b6" />
      <path d="M88 124 Q96 131 104 124" stroke="#fbcfe8" strokeWidth="2" fill="none" strokeLinecap="round" />

      <motion.g
        style={{ transformOrigin: "96px 86px" }}
        animate={isKnocking ? { rotate: [-12, 14, -12, 14, 0] } : { rotate: 0 }}
        transition={{ duration: knockCycle * 0.85, repeat: isKnocking ? Infinity : 0, repeatDelay: 0.5 }}
      >
        <path d="M96 86 L128 84" stroke="#fed7aa" strokeWidth="9" strokeLinecap="round" />
        <circle cx="132" cy="84" r="6" fill="#fed7aa" />
      </motion.g>

      <path d="M68 86 L58 118" stroke="#fed7aa" strokeWidth="8" strokeLinecap="round" />

      <line x1="72" y1="152" x2="70" y2="205" stroke="#9d174d" strokeWidth="9" strokeLinecap="round" />
      <line x1="92" y1="152" x2="96" y2="205" stroke="#9d174d" strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="68" cy="208" rx="9" ry="5" fill="#be123c" />
      <ellipse cx="98" cy="208" rx="10" ry="5" fill="#be123c" />
    </motion.svg>
  );
}

function DoorHostCharacter({ isSpeaking, speedFactor }) {
  const mouthDur = 0.7 / speedFactor;
  const armDur = 1.9 / speedFactor;
  return (
    <svg viewBox="0 0 180 210" className="w-40 h-48 drop-shadow-md">
      <circle cx="90" cy="46" r="23" fill="#fde68a" />
      <path d="M66 42 C66 18, 114 18, 114 42 C106 32, 74 32, 66 42 Z" fill="#3b0764" />
      <circle cx="82" cy="46" r="2.6" fill="#31102f" />
      <circle cx="98" cy="46" r="2.6" fill="#31102f" />
      <circle cx="77" cy="52" r="3" fill="#fb7185" opacity="0.65" />
      <circle cx="103" cy="52" r="3" fill="#fb7185" opacity="0.65" />

      <motion.ellipse
        cx="90"
        cy="56"
        rx="5"
        ry={isSpeaking ? 4 : 2}
        fill="#be123c"
        animate={isSpeaking ? { ry: [1.8, 4.4, 2.2, 3.8, 1.8] } : { ry: 2 }}
        transition={{ duration: mouthDur, repeat: isSpeaking ? Infinity : 0 }}
      />

      <path d="M66 74 L114 74 L124 162 L56 162 Z" fill="#db2777" />
      <path d="M66 74 L120 148" stroke="#f9a8d4" strokeWidth="7" strokeLinecap="round" opacity="0.65" />

      <motion.path
        d="M66 84 L38 104"
        stroke="#fde68a"
        strokeWidth="8"
        strokeLinecap="round"
        animate={isSpeaking ? { rotate: [-3, 4, -3] } : { rotate: 0 }}
        transition={{ duration: armDur, repeat: isSpeaking ? Infinity : 0 }}
        style={{ transformOrigin: "66px 84px" }}
      />
      <motion.path
        d="M114 84 L142 104"
        stroke="#fde68a"
        strokeWidth="8"
        strokeLinecap="round"
        animate={isSpeaking ? { rotate: [3, -4, 3] } : { rotate: 0 }}
        transition={{ duration: armDur, repeat: isSpeaking ? Infinity : 0 }}
        style={{ transformOrigin: "114px 84px" }}
      />

      <line x1="76" y1="162" x2="76" y2="202" stroke="#831843" strokeWidth="9" strokeLinecap="round" />
      <line x1="104" y1="162" x2="104" y2="202" stroke="#831843" strokeWidth="9" strokeLinecap="round" />
    </svg>
  );
}

function SuryaNamaskarAnimator({ pose, speedFactor }) {
  return (
    <motion.svg
      key={pose.step}
      viewBox="0 0 200 210"
      className="w-44 h-48"
      initial={{ opacity: 0.45, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8 / speedFactor }}
    >
      <ellipse cx="100" cy="198" rx="46" ry="6" fill="#fbcfe8" />
      <g
        style={{
          transform: `translate(100px, 110px) rotate(${pose.torsoAngle}deg) translate(-100px, -110px)`,
          transition: `transform ${0.85 / speedFactor}s ease-in-out`,
        }}
      >
        <circle cx="100" cy="46" r="18" fill="#fed7aa" />
        <path d="M83 42 C83 24, 117 24, 117 42 Z" fill="#4a1d1f" />
        <rect x="85" y="66" width="30" height="58" rx="14" fill="#ec4899" />
        <ellipse cx="108" cy="104" rx="13" ry="15" fill="#f472b6" />

        {pose.arms === "prayer" && (
          <path d="M88 76 L100 88 L112 76" stroke="#fed7aa" strokeWidth="7" strokeLinecap="round" fill="none" />
        )}
        {pose.arms === "up" && (
          <>
            <line x1="88" y1="74" x2="78" y2="22" stroke="#fed7aa" strokeWidth="7" strokeLinecap="round" />
            <line x1="112" y1="74" x2="122" y2="22" stroke="#fed7aa" strokeWidth="7" strokeLinecap="round" />
          </>
        )}
        {pose.arms === "forward" && (
          <>
            <line x1="88" y1="76" x2="84" y2="128" stroke="#fed7aa" strokeWidth="7" strokeLinecap="round" />
            <line x1="112" y1="76" x2="116" y2="128" stroke="#fed7aa" strokeWidth="7" strokeLinecap="round" />
          </>
        )}
        {pose.arms === "heartBelly" && (
          <>
            <path d="M88 76 L98 84" stroke="#fed7aa" strokeWidth="7" strokeLinecap="round" />
            <path d="M112 76 L108 104" stroke="#fed7aa" strokeWidth="7" strokeLinecap="round" />
          </>
        )}
      </g>

      <line x1="90" y1="124" x2="86" y2="194" stroke="#9d174d" strokeWidth="8" strokeLinecap="round" />
      <line x1="110" y1="124" x2="114" y2="194" stroke="#9d174d" strokeWidth="8" strokeLinecap="round" />
    </motion.svg>
  );
}

export default function WelcomePage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [language, setLanguage] = useState("te");

  const [speedFactor, setSpeedFactor] = useState(0.75);

  const [knockStage, setKnockStage] = useState(true);
  const [doorsOpen, setDoorsOpen] = useState(false);
  const voiceCleanupRef = useRef(null);
  const testTimerRef = useRef(null);

  const [notifStatus, setNotifStatus] = useState(
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );
  const [notifBanner, setNotifBanner] = useState("");
  const [activeReminderKey, setActiveReminderKey] = useState(null);
  const [poseIdx, setPoseIdx] = useState(0);
  const [posePlaying, setPosePlaying] = useState(true);

  const buildLocalizedReminderMessage = useCallback((slot, langCode) => {
    if (langCode === "te") {
      if (slot.key === "breakfast") {
        return "8 గంటలయింది, బ్రేక్‌ఫాస్ట్ చేశారా? దయచేసి బ్రేక్‌ఫాస్ట్ చేసి మెడిసిన్ వేసుకోండి.";
      }
      if (slot.key === "lunch") {
        return "మధ్యాహ్నం 1 గంటయింది, లంచ్ చేశారా? దయచేసి లంచ్ చేసి మెడిసిన్ వేసుకోండి.";
      }
      if (slot.key === "snacks") {
        return "సాయంత్రం 5 గంటలయింది, స్నాక్స్ తీసుకున్నారా? అవసరం ఉంటే మెడిసిన్ వేసుకోండి.";
      }
      return "రాత్రి 8:30 అయింది, డిన్నర్ చేశారా? దయచేసి డిన్నర్ చేసి మెడిసిన్ వేసుకోండి.";
    }

    if (langCode === "hi") {
      if (slot.key === "breakfast") {
        return "सुबह के 8 बजे हैं, क्या आपने नाश्ता किया? कृपया नाश्ता करके दवा ले लीजिए।";
      }
      if (slot.key === "lunch") {
        return "दोपहर के 1 बजे हैं, क्या आपने लंच किया? कृपया लंच करके दवा ले लीजिए।";
      }
      if (slot.key === "snacks") {
        return "शाम के 5 बजे हैं, क्या आपने स्नैक्स लिया? ज़रूरत हो तो दवा ले लीजिए।";
      }
      return "रात के 8:30 बजे हैं, क्या आपने डिनर किया? कृपया डिनर करके दवा ले लीजिए।";
    }

    return slot.reminderText;
  }, []);

  const deliverReminder = useCallback(
    (slot, isTest = false) => {
      const spokenOrBannerText = buildLocalizedReminderMessage(slot, language);
      const displayText = isTest
        ? `[Test ${slot.time}] ${spokenOrBannerText}`
        : `${slot.time} — ${spokenOrBannerText}`;

      setActiveReminderKey(slot.key);
      setNotifBanner(displayText);

      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        try {
          new Notification(`Amma • ${slot.label} (${slot.time})`, {
            body: spokenOrBannerText,
          });
        } catch {
          // Ignore if browser blocks background notification
        }
      }

      speakHumanConversational({
        text: spokenOrBannerText,
        lang: language,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    },
    [buildLocalizedReminderMessage, language]
  );

  const handleTestAllReminders = () => {
    const combined = SIMPLE_MEAL_REMINDERS.map((s) => s.reminderText).join(" ");
    setActiveReminderKey("breakfast");
    setNotifBanner(
      "Testing all 4 reminders (Breakfast 8:00 AM, Lunch 1:00 PM, Snacks 5:00 PM, Dinner 8:30 PM)..."
    );
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      try {
        new Notification("Amma Reminders Test", {
          body: "Breakfast (8:00 AM), Lunch (1:00 PM), Snacks (5:00 PM), and Dinner (8:30 PM) reminders are working!",
        });
      } catch {
        // Ignore
      }
    }
    speakHumanConversational({
      text: combined,
      lang: language,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleDelayedTestNotification = () => {
    if (testTimerRef.current) clearTimeout(testTimerRef.current);
    setNotifBanner("Test scheduled in 5 seconds... Watch for banner, voice & browser alert.");
    testTimerRef.current = setTimeout(() => {
      deliverReminder(SIMPLE_MEAL_REMINDERS[0], true);
    }, 5000);
  };

  const buildGreetingScript = useCallback((lang, user, journey) => {
    const pageInfo = getPageMottoAndQuestion("welcome", lang, user.motherName, {
      trimester: journey.trimester,
      currentMonth: journey.currentMonth,
      currentWeek: journey.currentWeek,
      registeredLang: user.language,
    });
    return pageInfo.script;
  }, []);

  const startKnockAndOpenSequence = useCallback(
    (payload, langCode, currentSpeed = 0.75) => {
      if (voiceCleanupRef.current) {
        voiceCleanupRef.current();
        voiceCleanupRef.current = null;
      }
      stopSpeech();
      setIsSpeaking(false);
      setKnockStage(true);
      setDoorsOpen(false);

      const knockWaitMs = Math.round(2500 / currentSpeed);
      const voiceDelayMs = Math.round(700 / currentSpeed);
      let openVoiceTimer = null;

      const knockTimer = setTimeout(() => {
        setKnockStage(false);
        setDoorsOpen(true);

        openVoiceTimer = setTimeout(() => {
          const script = buildGreetingScript(langCode, payload.user, payload.journey);
          voiceCleanupRef.current = speakHumanConversational({
            text: script,
            lang: langCode,
            extra: { registeredLang: payload.user?.language },
            onStart: () => setIsSpeaking(true),
            onEnd: () => setIsSpeaking(false),
          });
        }, voiceDelayMs);
      }, knockWaitMs);

      return () => {
        clearTimeout(knockTimer);
        if (openVoiceTimer) clearTimeout(openVoiceTimer);
      };
    },
    [buildGreetingScript]
  );

  useEffect(() => {
    const activePhone = localStorage.getItem("amma_active_phone") || "";
    let cancelSequence = null;

    fetchWelcomeJourneyDynamic(activePhone)
      .then((res) => {
        setData(res);
        const initialLang = res.user?.language || "te";
        setLanguage(initialLang);
        cancelSequence = startKnockAndOpenSequence(res, initialLang, speedFactor);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

    return () => {
      if (cancelSequence) cancelSequence();
      if (testTimerRef.current) clearTimeout(testTimerRef.current);
      if (voiceCleanupRef.current) voiceCleanupRef.current();
      stopSpeech();
    };
  }, [startKnockAndOpenSequence]);

  useEffect(() => {
    if (!posePlaying) return;
    const stepIntervalMs = Math.round(4600 / speedFactor);
    const timer = setInterval(() => {
      setPoseIdx((prev) => (prev + 1) % SURYA_POSES.length);
    }, stepIntervalMs);
    return () => clearInterval(timer);
  }, [posePlaying, speedFactor]);

  // Automatic clock check for Breakfast, Lunch, Snacks, and Dinner reminders
  useEffect(() => {
    const checkClock = () => {
      const now = new Date();
      const todayKey = now.toISOString().split("T")[0];
      const storageKey = `amma_simple_reminders_${todayKey}`;
      let sentKeys = [];
      try {
        sentKeys = JSON.parse(localStorage.getItem(storageKey) || "[]");
      } catch {
        sentKeys = [];
      }

      for (const slot of SIMPLE_MEAL_REMINDERS) {
        if (
          now.getHours() === slot.hour &&
          now.getMinutes() === slot.minute &&
          !sentKeys.includes(slot.key)
        ) {
          deliverReminder(slot, false);
          sentKeys.push(slot.key);
          localStorage.setItem(storageKey, JSON.stringify(sentKeys));
        }
      }
    };

    checkClock();
    const interval = setInterval(checkClock, 30000);
    return () => clearInterval(interval);
  }, [deliverReminder]);

  const handleCycleSpeed = () => {
    const nextSpeed = speedFactor === 0.75 ? 0.55 : speedFactor === 0.55 ? 1.0 : 0.75;
    setSpeedFactor(nextSpeed);
    if (data) {
      startKnockAndOpenSequence(data, language, nextSpeed);
    }
  };

  const handleSpeakWelcome = () => {
    if (!data) return;
    if (isSpeaking) {
      if (voiceCleanupRef.current) voiceCleanupRef.current();
      stopSpeech();
      setIsSpeaking(false);
      return;
    }

    const script = buildGreetingScript(language, data.user, data.journey);
    voiceCleanupRef.current = speakHumanConversational({
      text: script,
      lang: language,
      extra: { registeredLang: data.user?.language },
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleEnableNotifications = async () => {
    if (typeof Notification === "undefined") {
      setNotifBanner("Browser notifications are not supported on this device. In-app & voice reminders still work!");
      return;
    }

    let permission = Notification.permission;
    if (permission !== "granted") {
      permission = await Notification.requestPermission();
    }
    setNotifStatus(permission);

    if (permission === "granted") {
      new Notification("Amma Reminders Active", {
        body: "Breakfast (8:00 AM), Lunch (1:00 PM), Snacks (5:00 PM) & Dinner (8:30 PM) reminders are enabled.",
      });
      setNotifBanner(
        "Browser notifications enabled! Tap 'Test All 4 Now' or any card below to verify right away."
      );
    } else {
      setNotifBanner(
        "Browser popup permission is not granted yet—in-app alerts and voice reminders will still play."
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-pink-600 animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-100 flex items-center justify-center p-4">
        <div className="bg-white border border-pink-200 rounded-3xl p-8 max-w-md text-center shadow-lg">
          <p className="text-pink-950 font-semibold mb-4">{error || "Profile not found."}</p>
          <Link
            to="/register"
            className="inline-block bg-pink-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold"
          >
            Go to Registration
          </Link>
        </div>
      </div>
    );
  }

  const { user, journey } = data;
  const trimesterInfo =
    TRIMESTER_MEANINGS[journey.trimester] || TRIMESTER_MEANINGS["First Trimester"];
  const activePose = SURYA_POSES[poseIdx];
  const doorDuration = 1.9 / speedFactor;
  const speedLabel =
    speedFactor === 0.55 ? "Extra Slow (0.55x)" : speedFactor === 0.75 ? "Slow & Clear (0.75x)" : "Normal (1.0x)";

  const nextSteps = [
    {
      step: "Step 1",
      title: "Check Daily Care Dashboard",
      desc: `Tick off Week ${journey.currentWeek} tasks & routines`,
      to: "/dashboard",
      icon: <LayoutDashboard className="w-5 h-5 text-pink-600" />,
    },
    {
      step: "Step 2",
      title: "Log Meals & Hydration",
      desc: `Follow Month ${journey.currentMonth} meal care`,
      to: "/diet-plan",
      icon: <Utensils className="w-5 h-5 text-rose-600" />,
    },
    {
      step: "Step 3",
      title: "Sync Watch & Log Vitals",
      desc: "Connect watch & track BP/weight",
      to: "/vitals",
      icon: <Activity className="w-5 h-5 text-pink-600" />,
    },
    {
      step: "Step 4",
      title: " Stories",
      desc: "Save scans & play baby bedtime stories",
      to: "/AmmaVoiceStories",
      icon: <FolderHeart className="w-5 h-5 text-rose-600" />,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100/80 via-white to-rose-100/80 p-3 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="bg-white/95 backdrop-blur border border-pink-200 rounded-2xl px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-white">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <div>
              <span className="font-bold text-pink-950 text-base block leading-none">AMMA</span>
              <span className="text-[11px] text-pink-600 font-medium">{journey.trimester}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { code: "te", label: "తెలుగు" },
              { code: "hi", label: "हिंदी" },
              { code: "en", label: "EN" },
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  setLanguage(item.code);
                  startKnockAndOpenSequence(data, item.code, speedFactor);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  language === item.code
                    ? "bg-pink-600 text-white"
                    : "bg-pink-50 text-pink-800 hover:bg-pink-100"
                }`}
              >
                {item.label}
              </button>
            ))}

            <button
              type="button"
              onClick={handleCycleSpeed}
              className="inline-flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
            >
              <Gauge className="w-3.5 h-3.5 text-amber-700" />
              <span>{speedLabel}</span>
            </button>

            <button
              type="button"
              onClick={handleEnableNotifications}
              className="inline-flex items-center gap-1.5 bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
            >
              <BellRing className="w-3.5 h-3.5 text-pink-600" />
              <span>{notifStatus === "granted" ? "Alerts On" : "Enable Alerts"}</span>
            </button>

            <button
              type="button"
              onClick={handleSpeakWelcome}
              className="inline-flex items-center gap-1.5 bg-pink-600 hover:bg-pink-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer"
            >
              {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isSpeaking ? "Stop Voice" : "Replay Voice"}</span>
            </button>
          </div>
        </header>

        {notifBanner && (
          <div className="bg-pink-50 border border-pink-300 text-pink-950 px-4 py-3 rounded-2xl text-xs font-semibold flex items-center justify-between gap-2 shadow-xs">
            <span className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-pink-600 shrink-0" />
              {notifBanner}
            </span>
            <button
              type="button"
              onClick={() => setNotifBanner("")}
              className="text-pink-600 font-bold text-xs cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Two-Stage Animation: 1) Pregnant Woman Knocking -> 2) Door Opens & Auto Female Voice */}
        <section className="bg-white border border-pink-200 rounded-3xl p-5 sm:p-8 shadow-xl shadow-pink-200/40 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5">
            <div
              className="relative h-80 sm:h-88 rounded-3xl overflow-hidden border-4 border-pink-200 bg-gradient-to-b from-pink-100 via-rose-50 to-pink-100 shadow-inner flex items-end justify-center"
              style={{ perspective: "1100px" }}
            >
              <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
                <div className="absolute top-3 bg-white/95 border border-pink-200 px-3 py-1 rounded-full text-[11px] font-bold text-pink-700 shadow-xs flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-pink-500" />
                  <span>
                    {knockStage
                      ? "Knock, knock... Mom is arriving gently"
                      : isSpeaking
                      ? "Door opened • Amma speaking softly..."
                      : "Welcome home to Amma Care!"}
                  </span>
                </div>

                <DoorHostCharacter isSpeaking={isSpeaking} speedFactor={speedFactor} />
              </div>

              <motion.div
                initial={{ rotateY: 0 }}
                animate={{ rotateY: doorsOpen ? -108 : 0 }}
                transition={{ duration: doorDuration, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "left center", backfaceVisibility: "hidden" }}
                className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-br from-pink-500 via-rose-500 to-pink-600 border-r-2 border-amber-200/80 shadow-2xl flex items-center justify-end pr-3 z-20"
              >
                <div className="w-full h-5/6 border-2 border-pink-200/40 rounded-xl m-2 flex items-center justify-end pr-2">
                  <div className="w-3 h-3 rounded-full bg-amber-300 shadow" />
                </div>
              </motion.div>

              <motion.div
                initial={{ rotateY: 0 }}
                animate={{ rotateY: doorsOpen ? 108 : 0 }}
                transition={{ duration: doorDuration, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "right center", backfaceVisibility: "hidden" }}
                className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-bl from-pink-500 via-rose-500 to-pink-600 border-l-2 border-amber-200/80 shadow-2xl flex items-center justify-start pl-3 z-20"
              >
                <div className="w-full h-5/6 border-2 border-pink-200/40 rounded-xl m-2 flex items-center justify-start pl-2">
                  <div className="w-3 h-3 rounded-full bg-amber-300 shadow" />
                </div>
              </motion.div>

              {!doorsOpen && (
                <motion.div
                  initial={{ x: -35, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 0.7 / speedFactor }}
                  className="absolute bottom-11 left-2 z-30 flex flex-col items-center pointer-events-none"
                >
                  <span className="inline-flex items-center gap-1 bg-white/95 text-rose-600 border border-pink-200 px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-xs mb-1">
                    <Hand className="w-3 h-3" /> Knocking...
                  </span>
                  <PregnantKnockingCharacter isKnocking={knockStage} speedFactor={speedFactor} />
                </motion.div>
              )}

              <div className="absolute bottom-3 inset-x-3 z-30 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => startKnockAndOpenSequence(data, language, speedFactor)}
                  className="bg-white/95 hover:bg-white text-pink-800 border border-pink-200 px-3 py-1.5 rounded-full text-[11px] font-semibold shadow-sm inline-flex items-center gap-1 transition cursor-pointer"
                >
                  <DoorOpen className="w-3.5 h-3.5 text-pink-600" />
                  <span>Replay Slowly</span>
                </button>
                <button
                  type="button"
                  onClick={handleSpeakWelcome}
                  className="bg-pink-600 hover:bg-pink-700 text-white px-3.5 py-1.5 rounded-full text-[11px] font-semibold shadow-sm flex items-center gap-1.5 transition cursor-pointer"
                >
                  {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isSpeaking ? "Stop Voice" : "Speak Again"}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-pink-50 border border-pink-200 text-pink-700 text-xs font-semibold px-3.5 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-pink-500" />
                {journey.completionPercent}% Journey Progress
              </span>
              <span className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-3 py-1 rounded-full">
                {trimesterInfo.badge}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold text-pink-950 leading-tight">
              Welcome Home, <span className="text-pink-600">{user.motherName}</span>
            </h1>

            <div className="bg-pink-50/90 border border-pink-200 rounded-2xl p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-pink-800">
                <BookOpenCheck className="w-4 h-4 text-pink-600" />
                <span>What {journey.trimester} Means</span>
              </div>
              <p className="text-xs sm:text-sm text-pink-950/85 leading-relaxed">
                {trimesterInfo.meaning}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-pink-50/70 border border-pink-100 rounded-2xl p-3.5 text-center">
                <span className="text-[11px] uppercase tracking-wider text-pink-600 font-semibold">
                  Month
                </span>
                <p className="text-xl sm:text-2xl font-bold text-pink-950 mt-0.5">
                  {journey.currentMonth} <span className="text-xs font-normal text-pink-700">/ 9</span>
                </p>
              </div>
              <div className="bg-pink-50/70 border border-pink-100 rounded-2xl p-3.5 text-center">
                <span className="text-[11px] uppercase tracking-wider text-pink-600 font-semibold">
                  Week
                </span>
                <p className="text-xl sm:text-2xl font-bold text-pink-950 mt-0.5">
                  {journey.currentWeek} <span className="text-xs font-normal text-pink-700">wks</span>
                </p>
              </div>
              <div className="bg-pink-50/70 border border-pink-100 rounded-2xl p-3.5 text-center">
                <span className="text-[11px] uppercase tracking-wider text-pink-600 font-semibold">
                  Stage
                </span>
                <p className="text-sm sm:text-base font-bold text-pink-950 mt-1.5">
                  {journey.trimester.replace(" Trimester", "")}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-semibold px-6 py-3 rounded-2xl shadow-md shadow-pink-300/50 inline-flex items-center gap-2 text-sm transition cursor-pointer"
              >
                <span>Open Daily Care Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-xs text-pink-800/80 inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-pink-500" />
                Started: {journey.pregnancyStartDate}
              </span>
            </div>
          </div>
        </section>

        {/* Simple Breakfast, Lunch, Snacks & Dinner Reminders with Animation + Live Test Controls */}
        <section className="bg-white border border-pink-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-pink-950 flex items-center gap-2">
                <BellRing className="w-5 h-5 text-pink-600" />
                <span>Simple Daily Reminders (Breakfast, Lunch, Snacks & Dinner)</span>
              </h2>
              <p className="text-xs text-pink-800/80 mt-0.5">
                Gentle reminders at meal times to eat and take your medicine—tap any card or button to test right now.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleTestAllReminders}
                className="inline-flex items-center gap-1.5 bg-pink-600 hover:bg-pink-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Test All 4 Now</span>
              </button>
              <button
                type="button"
                onClick={handleDelayedTestNotification}
                className="inline-flex items-center gap-1.5 bg-pink-50 hover:bg-pink-100 text-pink-800 border border-pink-200 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5 text-pink-600" />
                <span>Test in 5s</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SIMPLE_MEAL_REMINDERS.map((slot) => {
              const IconComp = slot.icon;
              const isSelected = activeReminderKey === slot.key;
              return (
                <div
                  key={slot.key}
                  className={`rounded-2xl border p-4 transition flex items-center justify-between gap-3 ${
                    isSelected
                      ? "bg-pink-100/80 border-pink-400 ring-2 ring-pink-200"
                      : slot.bgSoft
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ReminderCharacterAnimation
                      reminderKey={slot.key}
                      speedFactor={speedFactor}
                      isActive={isSelected}
                    />
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-pink-950 bg-white px-2.5 py-0.5 rounded-full border border-pink-200">
                          <IconComp className="w-3.5 h-3.5 text-pink-600" />
                          {slot.label} • {slot.time}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-medium text-pink-950 leading-snug">
                        “{slot.reminderText}”
                      </p>
                      <button
                        type="button"
                        onClick={() => deliverReminder(slot, true)}
                        className="inline-flex items-center gap-1.5 bg-white hover:bg-pink-50 text-pink-700 border border-pink-300 px-3 py-1 rounded-xl text-xs font-semibold transition cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-pink-600" />
                        <span>Test {slot.label} Notification</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Animated Surya Namaskar Guide */}
        <section className="bg-white border border-pink-200 rounded-3xl p-5 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-pink-950">
                Gentle Morning Surya Namaskar Guide
              </h2>
              <p className="text-xs text-pink-800/80">
                Slow, comfort-first movements—always move gently and stop if you feel dizzy.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPosePlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 bg-pink-600 hover:bg-pink-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                {posePlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{posePlaying ? "Pause" : "Play"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPoseIdx(0);
                  setPosePlaying(true);
                }}
                className="inline-flex items-center gap-1 bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center bg-pink-50/60 border border-pink-100 rounded-2xl p-4 sm:p-5">
            <div className="lg:col-span-4 flex flex-col items-center justify-center bg-white rounded-2xl p-4 border border-pink-100">
              <SuryaNamaskarAnimator pose={activePose} speedFactor={speedFactor} />
              <span className="text-xs font-bold text-pink-700 mt-1">
                Pose {activePose.step} of {SURYA_POSES.length} • {activePose.breath}
              </span>
            </div>

            <div className="lg:col-span-8 space-y-3">
              <h3 className="text-base sm:text-lg font-bold text-pink-950">{activePose.name}</h3>
              <p className="text-xs sm:text-sm text-pink-900/90 leading-relaxed">
                {activePose.instruction}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {SURYA_POSES.map((p, idx) => (
                  <button
                    key={p.step}
                    type="button"
                    onClick={() => {
                      setPoseIdx(idx);
                      setPosePlaying(false);
                    }}
                    className={`px-2.5 py-2 rounded-xl text-xs font-semibold border text-left transition cursor-pointer ${
                      idx === poseIdx
                        ? "bg-pink-600 text-white border-pink-600"
                        : "bg-white text-pink-900 border-pink-200 hover:bg-pink-50"
                    }`}
                  >
                    {p.step}. {p.name.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Step-by-Step Navigation Cards */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold text-pink-950">
              Where Would You Like to Go Next?
            </h2>
            <span className="text-xs text-pink-700 font-medium hidden sm:inline">
              Tap any card to open
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {nextSteps.map((card) => (
              <Link
                key={card.to}
                to={card.to}
                className="group bg-white hover:bg-pink-50/60 border border-pink-200 rounded-2xl p-4 shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-pink-600 bg-pink-50 px-2.5 py-0.5 rounded-full">
                      {card.step}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-pink-50 group-hover:bg-pink-100 flex items-center justify-center transition">
                      {card.icon}
                    </div>
                  </div>
                  <h3 className="font-bold text-pink-950 text-sm sm:text-base">{card.title}</h3>
                  <p className="text-xs text-pink-800/75 mt-1">{card.desc}</p>
                </div>
                <div className="mt-4 text-xs font-semibold text-pink-600 inline-flex items-center gap-1">
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Journey Progress Chart & Care Circle */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-pink-200 rounded-3xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-pink-950">
                  9-Month Care Milestone Curve
                </h2>
                <p className="text-xs text-pink-700/75">
                  Highlighted marker shows your current month ({journey.currentMonth})
                </p>
              </div>
              <span className="text-xs font-semibold bg-pink-50 text-pink-700 px-3 py-1 rounded-full">
                {journey.weeksRemaining} weeks left
              </span>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={journey.milestones}>
                  <defs>
                    <linearGradient id="ammaPinkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ec4899" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#ec4899" stopOpacity={0.03} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#fbcfe8" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#831843" }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#831843" }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "14px",
                      borderColor: "#f9a8d4",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="progress"
                    stroke="#db2777"
                    strokeWidth={2.5}
                    fill="url(#ammaPinkGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-pink-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-pink-950 font-bold text-base sm:text-lg">
                <ShieldCheck className="w-5 h-5 text-pink-600" />
                <span>Registered Care Circle</span>
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm">
                <div className="flex items-center justify-between bg-pink-50/70 p-3 rounded-2xl border border-pink-100">
                  <div>
                    <p className="font-semibold text-pink-950">{user.motherName} (Mother)</p>
                    <p className="text-xs text-pink-700">{user.fullMotherPhone}</p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>

                <div className="flex items-center justify-between bg-pink-50/70 p-3 rounded-2xl border border-pink-100">
                  <div>
                    <p className="font-semibold text-pink-950">{user.husbandName} (Husband)</p>
                    <p className="text-xs text-pink-700">{user.fullHusbandPhone}</p>
                  </div>
                  <a
                    href={`tel:${user.fullHusbandPhone}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-pink-600 hover:text-pink-700 bg-white px-2.5 py-1 rounded-lg border border-pink-200"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> Call
                  </a>
                </div>

                <div className="flex items-center justify-between bg-pink-50/70 p-3 rounded-2xl border border-pink-100">
                  <div>
                    <p className="font-semibold text-pink-950">{user.relativeName} (Emergency)</p>
                    <p className="text-xs text-pink-700">{user.fullRelativePhone}</p>
                  </div>
                  <a
                    href={`tel:${user.fullRelativePhone}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-pink-600 hover:text-pink-700 bg-white px-2.5 py-1 rounded-lg border border-pink-200"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> Call
                  </a>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="mt-5 w-full bg-pink-50 hover:bg-pink-100 text-pink-800 border border-pink-200 font-semibold py-2.5 rounded-xl text-xs transition cursor-pointer"
            >
              Manage Routines & SOS Alerts →
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}