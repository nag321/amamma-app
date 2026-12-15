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
  PlusCircle,
  Mic,
  MicOff,
  Trash2,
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
import { stopSpeech } from "../utils/countryAndSpeech";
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

const SCHEDULED_REMINDERS = [
  {
    key: "breakfast",
    label: "Breakfast",
    clockPhraseEn: "eight o'clock",
    time: "08:00 AM",
    hour: 8,
    minute: 0,
    icon: Coffee,
  },
  {
    key: "lunch",
    label: "Lunch",
    clockPhraseEn: "one o'clock",
    time: "01:00 PM",
    hour: 13,
    minute: 0,
    icon: Sun,
  },
  {
    key: "snacks",
    label: "Snacks",
    clockPhraseEn: "five o'clock",
    time: "05:00 PM",
    hour: 17,
    minute: 0,
    icon: Sunset,
  },
  {
    key: "dinner",
    label: "Dinner",
    clockPhraseEn: "eight thirty",
    time: "08:30 PM",
    hour: 20,
    minute: 30,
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

const AFTER_SURYA_STORAGE_KEY = "amma_after_suryanamaskar_notes";

function AnimatedSpeakingReminder({ isSpeaking, speedFactor }) {
  const mouthDur = 0.55 / speedFactor;
  const waveDur = 1.4 / speedFactor;

  return (
    <motion.svg
      viewBox="0 0 140 130"
      className="w-28 h-26 shrink-0"
      animate={isSpeaking ? { y: [0, -3, 0] } : { y: 0 }}
      transition={{ duration: 1.2 / speedFactor, repeat: isSpeaking ? Infinity : 0 }}
    >
      <circle cx="70" cy="66" r="50" fill="#fce7f3" />
      {isSpeaking && (
        <>
          <motion.path
            d="M108 46 Q118 62 108 78"
            stroke="#ec4899"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            animate={{ opacity: [0.2, 1, 0.2] }}
            transition={{ duration: waveDur, repeat: Infinity }}
          />
          <motion.path
            d="M116 38 Q130 62 116 86"
            stroke="#f43f5e"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            animate={{ opacity: [0.15, 0.9, 0.15] }}
            transition={{ duration: waveDur, repeat: Infinity, delay: 0.2 }}
          />
        </>
      )}

      <circle cx="64" cy="46" r="19" fill="#fed7aa" />
      <path d="M46 42 C46 22, 82 22, 82 42 C76 33, 52 33, 46 42 Z" fill="#4a1d1f" />
      <circle cx="58" cy="46" r="2.2" fill="#31102f" />
      <circle cx="70" cy="46" r="2.2" fill="#31102f" />
      <circle cx="54" cy="52" r="2.6" fill="#fda4af" opacity="0.7" />
      <circle cx="74" cy="52" r="2.6" fill="#fda4af" opacity="0.7" />

      <motion.ellipse
        cx="64"
        cy="56"
        rx="4.8"
        ry={isSpeaking ? 4.2 : 1.8}
        fill="#be123c"
        animate={isSpeaking ? { ry: [1.5, 4.5, 2.0, 4.0, 1.5] } : { ry: 1.8 }}
        transition={{ duration: mouthDur, repeat: isSpeaking ? Infinity : 0 }}
      />

      <path d="M46 68 L82 68 L90 112 L38 112 Z" fill="#ec4899" />
      <ellipse cx="75" cy="92" rx="14" ry="16" fill="#f472b6" />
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
  const snoozeTimerRef = useRef(null);

  const [notifStatus, setNotifStatus] = useState(
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );
  const [notifBanner, setNotifBanner] = useState("");
  const [popupReminder, setPopupReminder] = useState(null);
  const [poseIdx, setPoseIdx] = useState(0);
  const [posePlaying, setPosePlaying] = useState(true);

  // Anything the user wants to add right after Surya Namaskar
  const [afterSuryaInput, setAfterSuryaInput] = useState("");
  const [afterSuryaTime, setAfterSuryaTime] = useState("08:15 AM");
  const [afterSuryaItems, setAfterSuryaItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(AFTER_SURYA_STORAGE_KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [isRecordingNote, setIsRecordingNote] = useState(false);
  const noteRecognitionRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(AFTER_SURYA_STORAGE_KEY, JSON.stringify(afterSuryaItems));
    } catch {
      // Ignore storage error
    }
  }, [afterSuryaItems]);

  const buildReminderVoiceText = useCallback((slot, langCode, motherName) => {
    const cleanName = (motherName || "").trim();
    if (langCode === "te") {
      const prefix = cleanName ? `${cleanName}, ` : "";
      if (slot.key === "breakfast") {
        return `${prefix}ఇప్పుడు సమయం 8 గంటలయింది. మీ బ్రేక్‌ఫాస్ట్ మరియు మెడిసిన్ తీసుకోండి.`;
      }
      if (slot.key === "lunch") {
        return `${prefix}ఇప్పుడు సమయం 1 గంటలయింది. మీ లంచ్ మరియు మెడిసిన్ తీసుకోండి.`;
      }
      if (slot.key === "snacks") {
        return `${prefix}ఇప్పుడు సమయం 5 గంటలయింది. మీ స్నాక్స్ మరియు మెడిసిన్ తీసుకోండి.`;
      }
      return `${prefix}ఇప్పుడు సమయం 8:30 అయింది. మీ డిన్నర్ మరియు మెడిసిన్ తీసుకోండి.`;
    }

    if (langCode === "hi") {
      const prefix = cleanName ? `${cleanName}, ` : "";
      if (slot.key === "breakfast") {
        return `${prefix}अभी समय 8 बजे हैं। अपना नाश्ता और दवा ले लीजिए।`;
      }
      if (slot.key === "lunch") {
        return `${prefix}अभी समय 1 बजे हैं। अपना लंच और दवा ले लीजिए।`;
      }
      if (slot.key === "snacks") {
        return `${prefix}अभी समय 5 बजे हैं। अपना स्नैक्स और दवा ले लीजिए।`;
      }
      return `${prefix}अभी समय 8:30 बजे हैं। अपना डिनर और दवा ले लीजिए।`;
    }

    const namePart = cleanName ? `${cleanName}, now` : "Now";
    if (slot.key === "breakfast") {
      return `${namePart} time is ${slot.clockPhraseEn}. Take your breakfast and medicine.`;
    }
    if (slot.key === "lunch") {
      return `${namePart} time is ${slot.clockPhraseEn}. Take your lunch and medicine.`;
    }
    if (slot.key === "snacks") {
      return `${namePart} time is ${slot.clockPhraseEn}. Take your snacks and medicine.`;
    }
    return `${namePart} time is ${slot.clockPhraseEn}. Take your dinner and medicine.`;
  }, []);

  const triggerScheduledPopup = useCallback(
    (slot) => {
      const spokenText = buildReminderVoiceText(slot, language, data?.user?.motherName);
      setPopupReminder({
        ...slot,
        message: spokenText,
        triggeredAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });

      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        try {
          new Notification(`Amma • ${slot.label} (${slot.time})`, {
            body: spokenText,
            requireInteraction: true,
          });
        } catch {
          // Ignore browser notification errors
        }
      }

      speakHumanConversational({
        text: spokenText,
        lang: language,
        extra: { registeredLang: data?.user?.language },
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    },
    [buildReminderVoiceText, data?.user?.language, data?.user?.motherName, language]
  );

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
      if (snoozeTimerRef.current) clearTimeout(snoozeTimerRef.current);
      if (voiceCleanupRef.current) voiceCleanupRef.current();
      if (noteRecognitionRef.current) {
        try {
          noteRecognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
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

  // Automatic clock watcher for Breakfast, Lunch, Snacks, and Dinner pop-ups
  useEffect(() => {
    const checkScheduledTime = () => {
      const now = new Date();
      const todayKey = now.toISOString().split("T")[0];
      const storageKey = `amma_scheduled_popups_${todayKey}`;
      let triggeredKeys = [];
      try {
        triggeredKeys = JSON.parse(localStorage.getItem(storageKey) || "[]");
      } catch {
        triggeredKeys = [];
      }

      for (const slot of SCHEDULED_REMINDERS) {
        if (
          now.getHours() === slot.hour &&
          now.getMinutes() === slot.minute &&
          !triggeredKeys.includes(slot.key)
        ) {
          triggeredKeys.push(slot.key);
          localStorage.setItem(storageKey, JSON.stringify(triggeredKeys));
          triggerScheduledPopup(slot);
        }
      }
    };

    checkScheduledTime();
    const interval = setInterval(checkScheduledTime, 15000);
    return () => clearInterval(interval);
  }, [triggerScheduledPopup]);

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
      setNotifBanner(
        "Browser popup notifications are not supported on this device. Scheduled pop-ups and voice still work here."
      );
      return;
    }

    let permission = Notification.permission;
    if (permission !== "granted") {
      permission = await Notification.requestPermission();
    }
    setNotifStatus(permission);

    if (permission === "granted") {
      setNotifBanner(
        "Scheduled reminders enabled! Pop-ups with voice will appear automatically at 08:00 AM, 01:00 PM, 05:00 PM, and 08:30 PM."
      );
    } else {
      setNotifBanner(
        "Browser popup permission is off—in-app pop-ups and voice reminders will still trigger on schedule."
      );
    }
  };

  const handleAddAfterSuryaItem = (e) => {
    e.preventDefault();
    const trimmed = afterSuryaInput.trim();
    if (!trimmed) return;

    const newItem = {
      id: `after-surya-${Date.now()}`,
      text: trimmed,
      time: afterSuryaTime.trim() || "After Surya Namaskar",
      done: false,
    };
    setAfterSuryaItems((prev) => [newItem, ...prev]);
    setAfterSuryaInput("");
  };

  const handleToggleAfterSuryaItem = (id) => {
    setAfterSuryaItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const handleDeleteAfterSuryaItem = (id) => {
    setAfterSuryaItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleVoiceInputForAfterSurya = () => {
    if (isRecordingNote) {
      if (noteRecognitionRef.current) {
        try {
          noteRecognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
      setIsRecordingNote(false);
      return;
    }

    const SpeechRecognition =
      typeof window !== "undefined" &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) return;

    const rec = new SpeechRecognition();
    noteRecognitionRef.current = rec;
    rec.lang = language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-IN";
    rec.continuous = false;
    rec.interimResults = false;

    rec.onstart = () => setIsRecordingNote(true);
    rec.onresult = (event) => {
      const spoken = (event.results?.[0]?.[0]?.transcript || "").trim();
      if (spoken) {
        setAfterSuryaInput((prev) => (prev ? `${prev} ${spoken}` : spoken));
      }
    };
    rec.onerror = () => setIsRecordingNote(false);
    rec.onend = () => setIsRecordingNote(false);

    try {
      rec.start();
    } catch {
      setIsRecordingNote(false);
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
    speedFactor === 0.55
      ? "Extra Slow (0.55x)"
      : speedFactor === 0.75
      ? "Slow & Clear (0.75x)"
      : "Normal (1.0x)";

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
      title: "Medical Vault & Stories",
      desc: "Save scans & play baby bedtime stories",
      to: "/vault-stories",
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
              {isSpeaking ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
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

        {/* Automatic Scheduled Reminder Pop-Up Modal */}
        {popupReminder && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${popupReminder.label} Reminder`}
            className="fixed inset-0 z-50 bg-pink-950/45 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-md bg-white border-2 border-pink-300 rounded-3xl p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 bg-pink-100 text-pink-800 px-3 py-1 rounded-full text-xs font-bold">
                  <BellRing className="w-3.5 h-3.5 text-pink-600" />
                  {popupReminder.time} • {popupReminder.label}
                </span>
                <span className="text-xs font-semibold text-pink-600">
                  {popupReminder.triggeredAt}
                </span>
              </div>

              <div className="flex items-center gap-4 bg-pink-50/80 border border-pink-200 rounded-2xl p-4">
                <AnimatedSpeakingReminder isSpeaking={isSpeaking} speedFactor={speedFactor} />
                <p className="text-sm sm:text-base font-semibold text-pink-950 leading-snug">
                  “{popupReminder.message}”
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const current = popupReminder;
                    stopSpeech();
                    setIsSpeaking(false);
                    setPopupReminder(null);
                    if (snoozeTimerRef.current) clearTimeout(snoozeTimerRef.current);
                    snoozeTimerRef.current = setTimeout(() => {
                      triggerScheduledPopup(current);
                    }, 5 * 60 * 1000);
                  }}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-pink-50 hover:bg-pink-100 text-pink-800 border border-pink-200 transition cursor-pointer"
                >
                  Snooze 5m
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setIsSpeaking(false);
                    setPopupReminder(null);
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white shadow-md transition cursor-pointer"
                >
                  Okay, Done
                </button>
              </div>
            </motion.div>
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
                  {isSpeaking ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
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
                  {journey.currentMonth}{" "}
                  <span className="text-xs font-normal text-pink-700">/ 9</span>
                </p>
              </div>
              <div className="bg-pink-50/70 border border-pink-100 rounded-2xl p-3.5 text-center">
                <span className="text-[11px] uppercase tracking-wider text-pink-600 font-semibold">
                  Week
                </span>
                <p className="text-xl sm:text-2xl font-bold text-pink-950 mt-0.5">
                  {journey.currentWeek}{" "}
                  <span className="text-xs font-normal text-pink-700">wks</span>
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

        {/* Automatic Scheduled Daily Reminders */}
        <section className="bg-white border border-pink-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-pink-950 flex items-center gap-2">
              <BellRing className="w-5 h-5 text-pink-600" />
              <span>Automatic Daily Reminders</span>
            </h2>
            <p className="text-xs text-pink-800/80 mt-0.5">
              Pops up automatically with voice at 08:00 AM, 01:00 PM, 05:00 PM, and 08:30 PM.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SCHEDULED_REMINDERS.map((slot) => {
              const IconComp = slot.icon;
              const sampleText = buildReminderVoiceText(slot, language, user.motherName);
              return (
                <div
                  key={slot.key}
                  className="rounded-2xl border border-pink-200 bg-pink-50/60 p-4 flex items-center gap-3"
                >
                  <AnimatedSpeakingReminder
                    isSpeaking={popupReminder?.key === slot.key && isSpeaking}
                    speedFactor={speedFactor}
                  />
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-pink-950 bg-white px-2.5 py-0.5 rounded-full border border-pink-200">
                      <IconComp className="w-3.5 h-3.5 text-pink-600" />
                      {slot.label} • {slot.time}
                    </span>
                    <p className="text-xs sm:text-sm font-medium text-pink-950 leading-snug">
                      “{sampleText}”
                    </p>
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

        {/* Anything Else to Add After Surya Namaskar */}
        <section className="bg-white border border-pink-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-pink-950 flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-pink-600" />
              <span>Anything You Want to Add After Surya Namaskar?</span>
            </h2>
            <p className="text-xs text-pink-800/80 mt-0.5">
              Add any extra step you want right after Surya Namaskar—such as warm water, soaked nuts, a short walk, or a personal note.
            </p>
          </div>

          <form onSubmit={handleAddAfterSuryaItem} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={afterSuryaTime}
              onChange={(e) => setAfterSuryaTime(e.target.value)}
              placeholder="Time (e.g. 08:15 AM)"
              className="sm:w-36 px-3.5 py-2.5 rounded-xl border border-pink-200 bg-pink-50/40 text-xs sm:text-sm text-pink-950 focus:bg-white focus:outline-none focus:border-pink-500"
            />
            <div className="relative flex-1 flex items-center">
              <input
                type="text"
                value={afterSuryaInput}
                onChange={(e) => setAfterSuryaInput(e.target.value)}
                placeholder="Write or speak what you want to add after Surya Namaskar..."
                className="w-full pl-3.5 pr-11 py-2.5 rounded-xl border border-pink-200 bg-pink-50/40 text-xs sm:text-sm text-pink-950 focus:bg-white focus:outline-none focus:border-pink-500"
              />
              <button
                type="button"
                onClick={handleVoiceInputForAfterSurya}
                title={isRecordingNote ? "Stop voice input" : "Speak note"}
                className={`absolute right-2 p-1.5 rounded-lg transition cursor-pointer ${
                  isRecordingNote
                    ? "bg-rose-600 text-white"
                    : "text-pink-700 hover:bg-pink-100"
                }`}
              >
                {isRecordingNote ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-semibold px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow-xs transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Step</span>
            </button>
          </form>

          {afterSuryaItems.length > 0 && (
            <div className="space-y-2 pt-1">
              {afterSuryaItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 bg-pink-50/70 border border-pink-200 rounded-2xl px-4 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleAfterSuryaItem(item.id)}
                    className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        item.done ? "text-emerald-600" : "text-pink-300"
                      }`}
                    />
                    <span className="text-[11px] font-bold text-pink-700 bg-white border border-pink-200 px-2 py-0.5 rounded-full shrink-0">
                      {item.time}
                    </span>
                    <span
                      className={`text-xs sm:text-sm font-medium truncate ${
                        item.done ? "line-through text-pink-600/60" : "text-pink-950"
                      }`}
                    >
                      {item.text}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAfterSuryaItem(item.id)}
                    aria-label="Remove item"
                    className="text-pink-500 hover:text-rose-600 p-1 rounded-lg transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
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