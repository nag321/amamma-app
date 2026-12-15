import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart,
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  Volume2,
  VolumeX,
  PhoneCall,
  MapPin,
  AlertTriangle,
  Utensils,
  Activity,
  FolderHeart,
  Sparkles,
  Loader2,
  Clock,
  BellRing,
  Pill,
  Mic,
  MicOff,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  fetchDashboardDataDynamic,
  addRoutineDynamic,
  toggleRoutineDynamic,
  deleteRoutineDynamic,
  triggerSosAlertDynamic,
} from "../services/api";
import { speakText, stopSpeech } from "../utils/countryAndSpeech";
import {
  isAutoHumanVoiceEnabled,
  setAutoHumanVoiceEnabled,
  getPageMottoAndQuestion,
  speakHumanConversational,
} from "../utils/humanVoiceAssistant";

const CARE_BANNER_IMG =
  "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcQOjXyv-dm2wIbnhpX-8uDGAUq20NcMzsJxbc2cExFh0K0Erl5OLs7z9Mzj0mNyLxmM9BFMMrTB5hJfwYY";

const AUTO_MEAL_MEDICINE_REMINDERS = [
  {
    key: "breakfast",
    slotLabel: "Breakfast Time",
    hour: 8,
    minute: 0,
    displayTime: "08:00 AM",
    reminderText: "Please have your breakfast and take your morning medicines afterward.",
  },
  {
    key: "lunch",
    slotLabel: "Lunch Time",
    hour: 13,
    minute: 0,
    displayTime: "01:00 PM",
    reminderText: "Please have your lunch and take your afternoon medicines afterward.",
  },
  {
    key: "snacks",
    slotLabel: "Snacks Time",
    hour: 17,
    minute: 0,
    displayTime: "05:00 PM",
    reminderText: "Have a light evening snack and take any scheduled evening supplements.",
  },
  {
    key: "dinner",
    slotLabel: "Dinner Time",
    hour: 20,
    minute: 30,
    displayTime: "08:30 PM",
    reminderText: "Please have your night dinner and take your night medicines afterward.",
  },
];

const STEP_SECTIONS = [
  {
    id: "routine",
    stepLabel: "Step 1 • Daily Routine",
    title: "What Would You Like to Do in Your Daily Routine?",
    en: "Sweet dear, what care routine would you like to add today? Tell me your tablet, walk, water, or checkup task, and tap off completed items as you go.",
    te: "చిన్నారి అమ్మ, ఈరోజు మీ రోజువారీ దినచర్యలో ఏ పని చేర్చాలి? మీ మెడిసిన్, నడక, నీళ్లు లేదా చెకప్ పని చెప్పండి, పూర్తయిన వాటిని టిక్ చేయండి.",
    hi: "प्यारी माँ, आज की दिनचर्या में आप कौन-सा काम जोड़ना चाहती हैं? अपनी दवा, सैर, पानी या चेकअप का काम बताइए और पूरे हुए काम पर निशान लगाइए।",
  },
  {
    id: "meals-meds",
    stepLabel: "Step 2 • Meal & Medicine",
    title: "Eat On Time & Take Medicines After Meals",
    en: "Remember to eat at breakfast, lunch, snacks, and dinner times, and take your medicines gently after your meals.",
    te: "బ్రేక్‌ఫాస్ట్, లంచ్, స్నాక్స్ మరియు డిన్నర్ సమయాల్లో తప్పకుండా తినండి, భోజనం తర్వాత మీ మెడిసిన్ వేసుకోండి.",
    hi: "नाश्ता, लंच, स्नैक्स और डिनर के समय ज़रूर खाइए, और खाना खाने के बाद अपनी दवाइयाँ लीजिए।",
  },
  {
    id: "sos",
    stepLabel: "Step 3 • Family SOS",
    title: "We Are Always With You in Emergencies",
    en: "Whenever you feel tired or need immediate help, tap Send SOS and GPS or call your family right away.",
    te: "మీకు ఎప్పుడైనా నీరసంగా అనిపించినా లేదా సహాయం కావాలన్నా వెంటనే SOS బటన్ నొక్కండి లేదా కుటుంబానికి కాల్ చేయండి.",
    hi: "जब भी आपको थकान लगे या तुरंत मदद चाहिए, तुरंत SOS और GPS भेजें या परिवार को फ़ोन करें।",
  },
];

const SPEECH_LOCALE_MAP = {
  te: "te-IN",
  hi: "hi-IN",
  en: "en-IN",
};

const ROUTINES_PER_PAGE = 4;
const VOICE_LIMIT_SECONDS = 300; // 5 minutes talk time

function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Number(totalSeconds) || 0);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function MotherlySpeakingGuide({ isSpeaking, activeStepObj, lang = "en" }) {
  const spokenLine =
    activeStepObj?.[lang] || activeStepObj?.en || "";

  return (
    <div className="bg-gradient-to-r from-pink-50 via-rose-50/70 to-pink-50 border border-pink-200 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-4">
      <motion.svg
        viewBox="0 0 140 130"
        className="w-24 h-22 sm:w-28 sm:h-26 shrink-0"
        animate={isSpeaking ? { y: [0, -3, 0] } : { y: [0, -1.5, 0] }}
        transition={{ duration: isSpeaking ? 1.1 : 2.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <circle cx="70" cy="66" r="50" fill="#fce7f3" />

        {isSpeaking && (
          <>
            <motion.path
              d="M110 46 Q120 62 110 78"
              stroke="#ec4899"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              animate={{ opacity: [0.25, 1, 0.25] }}
              transition={{ duration: 1.1, repeat: Infinity }}
            />
            <motion.path
              d="M118 38 Q131 62 118 86"
              stroke="#f43f5e"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              animate={{ opacity: [0.15, 0.9, 0.15] }}
              transition={{ duration: 1.1, repeat: Infinity, delay: 0.2 }}
            />
          </>
        )}

        {/* Mother head & warm hair */}
        <circle cx="66" cy="44" r="19" fill="#fed7aa" />
        <path
          d="M47 41 C47 20, 85 20, 85 41 C79 31, 53 31, 47 41 Z"
          fill="#4a1d1f"
        />
        <circle cx="84" cy="36" r="6" fill="#4a1d1f" />

        {/* Eyes & warm smile */}
        <circle cx="60" cy="44" r="2.2" fill="#31102f" />
        <circle cx="72" cy="44" r="2.2" fill="#31102f" />
        <circle cx="56" cy="50" r="2.6" fill="#fda4af" opacity="0.7" />
        <circle cx="76" cy="50" r="2.6" fill="#fda4af" opacity="0.7" />

        {/* Animated speaking mouth */}
        <motion.ellipse
          cx="66"
          cy="54"
          rx="4.8"
          ry={isSpeaking ? 4.2 : 1.8}
          fill="#be123c"
          animate={
            isSpeaking
              ? { ry: [1.5, 4.4, 2.0, 3.8, 1.5] }
              : { ry: 1.8 }
          }
          transition={{ duration: 0.55, repeat: isSpeaking ? Infinity : 0 }}
        />

        {/* Caring saree / dress & gentle welcoming hand */}
        <path d="M47 66 L85 66 L93 114 L39 114 Z" fill="#ec4899" />
        <path d="M47 66 L89 106" stroke="#fbcfe8" strokeWidth="6" strokeLinecap="round" opacity="0.65" />

        <motion.path
          d="M47 76 L26 90"
          stroke="#fed7aa"
          strokeWidth="7.5"
          strokeLinecap="round"
          animate={isSpeaking ? { rotate: [-4, 6, -4] } : { rotate: 0 }}
          transition={{ duration: 1.5, repeat: isSpeaking ? Infinity : 0 }}
          style={{ transformOrigin: "47px 76px" }}
        />
      </motion.svg>

      <div className="flex-1 min-w-0 space-y-1 text-center sm:text-left">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <span className="inline-flex items-center gap-1 bg-pink-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
            <Heart className="w-3 h-3 fill-white" />
            Amma Guide
          </span>
          <span className="text-xs font-bold text-pink-900">
            {activeStepObj?.stepLabel}
          </span>
        </div>
        <p className="text-xs sm:text-sm font-semibold text-pink-950">
          {activeStepObj?.title}
        </p>
        <p className="text-xs text-pink-800/90 leading-relaxed">
          &ldquo;{spokenLine}&rdquo;
        </p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [timeSlot, setTimeSlot] = useState("08:30 AM");
  const [category, setCategory] = useState("Medicine");
  const [formError, setFormError] = useState("");
  const [savingRoutine, setSavingRoutine] = useState(false);
  const [sosStatus, setSosStatus] = useState("");
  const [sosLoading, setSosLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeStepId, setActiveStepId] = useState("routine");
  const [autoVoiceOn, setAutoVoiceOn] = useState(() => isAutoHumanVoiceEnabled());
  const [autoAlertBanner, setAutoAlertBanner] = useState("");
  const [showGuide, setShowGuide] = useState(true);

  const [isListening, setIsListening] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(VOICE_LIMIT_SECONDS);
  const [voiceStatusMsg, setVoiceStatusMsg] = useState("");

  const recognitionRef = useRef(null);
  const voiceTimerRef = useRef(null);
  const listeningActiveRef = useRef(false);
  const dashboardRef = useRef(null);
  const titleRef = useRef("");

  const [routinePage, setRoutinePage] = useState(1);

  const activePhone = localStorage.getItem("amma_active_phone") || "";

  useEffect(() => {
    dashboardRef.current = dashboard;
  }, [dashboard]);

  useEffect(() => {
    titleRef.current = title;
  }, [title]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchDashboardDataDynamic(activePhone);
      setDashboard(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [activePhone]);

  const stopVoiceCapture = useCallback(() => {
    listeningActiveRef.current = false;
    if (voiceTimerRef.current) {
      clearInterval(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore stop error
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setSecondsLeft(VOICE_LIMIT_SECONDS);
  }, []);

  useEffect(() => {
    loadDashboard();
    return () => {
      stopSpeech();
      stopVoiceCapture();
    };
  }, [loadDashboard, stopVoiceCapture]);

  const spawnRecognitionSession = useCallback(() => {
    const SpeechRecognition =
      typeof window !== "undefined" &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition || !listeningActiveRef.current) return;

    const currentDashboard = dashboardRef.current;
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang =
      SPEECH_LOCALE_MAP[currentDashboard?.user?.language || "en"] || "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let combined = "";
      for (let i = 0; i < event.results.length; i += 1) {
        combined += `${event.results[i][0].transcript} `;
      }
      const cleaned = combined.trim();
      if (cleaned) {
        setTitle(cleaned);
        titleRef.current = cleaned;
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        stopVoiceCapture();
        setFormError(
          "Microphone permission was denied. Please allow mic access or type below."
        );
      }
    };

    recognition.onend = () => {
      if (listeningActiveRef.current) {
        setTimeout(() => {
          if (listeningActiveRef.current) {
            spawnRecognitionSession();
          }
        }, 200);
      }
    };

    try {
      recognition.start();
    } catch {
      // Retry on next cycle if still active
    }
  }, [stopVoiceCapture]);

  const handleStartTimedVoiceRoutine = useCallback(() => {
    if (listeningActiveRef.current) {
      stopVoiceCapture();
      setVoiceStatusMsg(
        titleRef.current.trim()
          ? `Speech captured ("${titleRef.current.trim()}"). Tap Add to save.`
          : "Voice listening stopped."
      );
      return;
    }

    const SpeechRecognition =
      typeof window !== "undefined" &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognition) {
      setFormError(
        "Voice input is not supported on this browser. Please type your task below."
      );
      return;
    }

    setFormError("");
    listeningActiveRef.current = true;
    setIsListening(true);
    setSecondsLeft(VOICE_LIMIT_SECONDS);
    setVoiceStatusMsg(
      "Amma is listening—tell what you want to do in your daily routine (up to 5:00 mins)."
    );

    let remaining = VOICE_LIMIT_SECONDS;
    voiceTimerRef.current = setInterval(() => {
      remaining -= 1;
      setSecondsLeft(Math.max(0, remaining));
      if (remaining <= 0) {
        stopVoiceCapture();
        setVoiceStatusMsg("5-minute voice session completed. Review or tap Add to save.");
      }
    }, 1000);

    spawnRecognitionSession();
  }, [spawnRecognitionSession, stopVoiceCapture]);

  const speakStepSection = useCallback(
    (stepId, autoListenAfter = false) => {
      const stepObj =
        STEP_SECTIONS.find((s) => s.id === stepId) || STEP_SECTIONS[0];
      setActiveStepId(stepObj.id);
      const lang = dashboardRef.current?.user?.language || "en";
      const line = stepObj[lang] || stepObj.en;

      let listenTimer = null;
      speakHumanConversational({
        text: line,
        lang,
        onStart: () => {
          setIsSpeaking(true);
          setVoiceStatusMsg(stepObj.title);
        },
        onEnd: () => {
          setIsSpeaking(false);
          if (autoListenAfter && stepObj.id === "routine") {
            listenTimer = setTimeout(() => {
              handleStartTimedVoiceRoutine();
            }, 300);
          }
        },
      });

      return () => {
        if (listenTimer) clearTimeout(listenTimer);
      };
    },
    [handleStartTimedVoiceRoutine]
  );

  // Automatic motherly voice asking what to do in daily routine on load
  useEffect(() => {
    if (!dashboard?.user?.fullMotherPhone || !autoVoiceOn) return;

    const lang = dashboard.user.language || "en";
    const { promptText } = getPageMottoAndQuestion(
      "dashboard",
      lang,
      dashboard.user.motherName || ""
    );
    setVoiceStatusMsg(promptText);

    const cancelStep = speakStepSection("routine", true);
    return () => {
      if (cancelStep) cancelStep();
    };
  }, [dashboard?.user?.fullMotherPhone, autoVoiceOn, speakStepSection]);

  // Automatic time-wise Breakfast, Lunch, Snacks, Dinner + After-Meal Medicine notifications
  useEffect(() => {
    if (
      typeof Notification !== "undefined" &&
      Notification.permission === "default"
    ) {
      Notification.requestPermission().catch(() => {});
    }

    const triggerNotification = (slot) => {
      const msg = `${slot.slotLabel} (${slot.displayTime}): ${slot.reminderText}`;
      setAutoAlertBanner(msg);
      if (
        typeof Notification !== "undefined" &&
        Notification.permission === "granted"
      ) {
        new Notification(`Amma • ${slot.slotLabel}`, { body: slot.reminderText });
      }
      const lang = dashboardRef.current?.user?.language || "en";
      speakHumanConversational({ text: msg, lang });
    };

    const checkTime = () => {
      const now = new Date();
      const todayKey = now.toISOString().split("T")[0];
      const sentKey = `amma_meal_med_notif_${todayKey}`;
      let sentToday = [];
      try {
        sentToday = JSON.parse(localStorage.getItem(sentKey) || "[]");
      } catch {
        sentToday = [];
      }

      for (const slot of AUTO_MEAL_MEDICINE_REMINDERS) {
        if (
          now.getHours() === slot.hour &&
          now.getMinutes() === slot.minute &&
          !sentToday.includes(slot.key)
        ) {
          triggerNotification(slot);
          sentToday.push(slot.key);
          localStorage.setItem(sentKey, JSON.stringify(sentToday));
        }
      }
    };

    checkTime();
    const interval = setInterval(checkTime, 30000);
    return () => clearInterval(interval);
  }, []);

  const handlePreviewSlot = (slot) => {
    setActiveStepId("meals-meds");
    const msg = `${slot.slotLabel} (${slot.displayTime}): ${slot.reminderText}`;
    setAutoAlertBanner(msg);
    if (
      typeof Notification !== "undefined" &&
      Notification.permission === "granted"
    ) {
      new Notification(`Amma • ${slot.slotLabel}`, { body: slot.reminderText });
    }
    const lang = dashboard?.user?.language || "en";
    speakHumanConversational({
      text: `${slot.slotLabel}. ${slot.reminderText}`,
      lang,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleAddRoutine = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError("Please speak or type a care task first.");
      return;
    }
    stopVoiceCapture();
    setFormError("");
    setSavingRoutine(true);
    try {
      await addRoutineDynamic({
        motherPhone: dashboard.user.fullMotherPhone,
        title: title.trim(),
        timeSlot,
        category,
      });
      setTitle("");
      titleRef.current = "";
      setVoiceStatusMsg("");
      setRoutinePage(1);
      await loadDashboard();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSavingRoutine(false);
    }
  };

  const handleToggle = async (routine) => {
    await toggleRoutineDynamic(
      dashboard.user.fullMotherPhone,
      routine.id,
      !routine.completed
    );
    await loadDashboard();
  };

  const handleDelete = async (routineId) => {
    await deleteRoutineDynamic(dashboard.user.fullMotherPhone, routineId);
    await loadDashboard();
  };

  const handleSpeakSummary = () => {
    if (!dashboard) return;
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }

    const { user, completedCount, totalCount, adherenceRate } = dashboard;
    const lang = user.language || "en";
    const text =
      lang === "te"
        ? `${user.motherName} గారు, ${user.currentMonth}వ నెల, ${user.currentWeek}వ వారం. ఈరోజు ${totalCount} పనులలో ${completedCount} పూర్తయ్యాయి. పూర్తి శాతం ${adherenceRate} శాతం.`
        : lang === "hi"
        ? `${user.motherName} जी, महीना ${user.currentMonth}, सप्ताह ${user.currentWeek}। आज ${totalCount} कार्यों में से ${completedCount} पूरे हुए हैं।`
        : `${user.motherName}, Month ${user.currentMonth}, Week ${user.currentWeek}. You have completed ${completedCount} of ${totalCount} daily routines today (${adherenceRate}% done).`;

    speakText(
      text,
      lang,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  const handleSosTrigger = async () => {
    if (!dashboard) return;
    setActiveStepId("sos");
    setSosLoading(true);
    setSosStatus("");

    const sendAlert = async (coords) => {
      const { user } = dashboard;
      const locText = coords
        ? `GPS: ${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`
        : "Location permission unavailable";

      await triggerSosAlertDynamic({
        motherPhone: user.fullMotherPhone,
        husbandPhone: user.fullHusbandPhone,
        relativePhone: user.fullRelativePhone,
        latitude: coords?.latitude ?? null,
        longitude: coords?.longitude ?? null,
        message: `SOS from ${user.motherName} (${locText})`,
      });

      setSosStatus(
        `SOS alert logged for ${user.husbandName} (${user.fullHusbandPhone}) and ${user.relativeName} (${user.fullRelativePhone}). ${locText}.`
      );
      setSosLoading(false);
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => sendAlert(pos.coords),
        () => sendAlert(null),
        { timeout: 6000 }
      );
    } else {
      await sendAlert(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-pink-600 animate-spin" />
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-100 flex items-center justify-center p-4">
        <div className="bg-white border border-pink-200 rounded-3xl p-8 max-w-md text-center shadow-lg">
          <p className="text-pink-950 font-semibold mb-4">
            {error || "Unable to load dashboard."}
          </p>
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

  const {
    user,
    routines,
    adherenceRate,
    completedCount,
    totalCount,
    weeklyAdherence,
  } = dashboard;
  const userLang = user.language || "en";
  const activeStepObj =
    STEP_SECTIONS.find((s) => s.id === activeStepId) || STEP_SECTIONS[0];

  const totalPages = Math.max(1, Math.ceil(routines.length / ROUTINES_PER_PAGE));
  const safePage = Math.min(routinePage, totalPages);
  const startIdx = (safePage - 1) * ROUTINES_PER_PAGE;
  const paginatedRoutines = routines.slice(
    startIdx,
    startIdx + ROUTINES_PER_PAGE
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100/75 via-white to-rose-100/75 p-3 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="bg-white/95 backdrop-blur border border-pink-200 rounded-2xl px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-white">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <div>
              <h1 className="font-bold text-pink-950 text-base sm:text-lg leading-tight">
                {user.motherName}&apos;s Daily Care Dashboard
              </h1>
              <p className="text-xs text-pink-600 font-medium">
                Month {user.currentMonth} • Week {user.currentWeek} •{" "}
                {user.trimester}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !autoVoiceOn;
                setAutoVoiceOn(next);
                setAutoHumanVoiceEnabled(next);
                if (!next) {
                  stopSpeech();
                  stopVoiceCapture();
                }
              }}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                autoVoiceOn
                  ? "bg-pink-600 text-white border-pink-600"
                  : "bg-pink-50 text-pink-700 border-pink-200"
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span>{autoVoiceOn ? "Auto Ask: ON" : "Auto Ask: OFF"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGuide((g) => !g)}
              className="inline-flex items-center gap-1 bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{showGuide ? "Hide Guide" : "How It Works"}</span>
            </button>

            <button
              type="button"
              onClick={handleSpeakSummary}
              className="inline-flex items-center gap-1.5 bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
            >
              {isSpeaking ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
              <span>{isSpeaking ? "Stop" : "Voice Status"}</span>
            </button>

            <Link
              to="/diet-plan"
              className="inline-flex items-center gap-1 bg-white hover:bg-pink-50 text-pink-900 border border-pink-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition"
            >
              <Utensils className="w-3.5 h-3.5 text-pink-600" />
              <span>Meals</span>
            </Link>

            <Link
              to="/vitals"
              className="inline-flex items-center gap-1 bg-white hover:bg-pink-50 text-pink-900 border border-pink-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition"
            >
              <Activity className="w-3.5 h-3.5 text-pink-600" />
              <span>Vitals</span>
            </Link>

            <Link
              to="/vault-stories"
              className="inline-flex items-center gap-1 bg-white hover:bg-pink-50 text-pink-900 border border-pink-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition"
            >
              <FolderHeart className="w-3.5 h-3.5 text-pink-600" />
              <span>Vault &amp; Stories</span>
            </Link>
          </div>
        </header>

        {/* Step-by-Step Motherly Animated Guide */}
        <section className="bg-white border border-pink-200 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {STEP_SECTIONS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => speakStepSection(st.id, st.id === "routine")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    activeStepId === st.id
                      ? "bg-pink-600 text-white border-pink-600"
                      : "bg-pink-50 text-pink-900 border-pink-200 hover:bg-pink-100"
                  }`}
                >
                  {st.stepLabel}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                if (isSpeaking) {
                  stopSpeech();
                  setIsSpeaking(false);
                } else {
                  speakStepSection(activeStepId, activeStepId === "routine");
                }
              }}
              className="inline-flex items-center gap-1.5 bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
            >
              {isSpeaking ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
              <span>{isSpeaking ? "Stop Amma" : "Ask Amma"}</span>
            </button>
          </div>

          <MotherlySpeakingGuide
            isSpeaking={isSpeaking}
            activeStepObj={activeStepObj}
            lang={userLang}
          />
        </section>

        {showGuide && (
          <section className="bg-white border border-pink-200 rounded-3xl p-4 sm:p-5 shadow-xs">
            <h2 className="text-sm font-bold text-pink-950 mb-2">
              Quick Guide: How to Use This Page in 3 Easy Steps
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-pink-900">
              <div className="bg-pink-50/70 border border-pink-100 rounded-2xl p-3">
                <p className="font-bold text-pink-700">
                  1. Daily Routine &amp; Voice Asking
                </p>
                <p className="mt-1 leading-relaxed">
                  Amma asks what you want to add in your daily routine. Speak up
                  to <strong>5:00 minutes</strong> or type a task, and tap to
                  mark tasks complete.
                </p>
              </div>
              <div className="bg-pink-50/70 border border-pink-100 rounded-2xl p-3">
                <p className="font-bold text-pink-700">
                  2. Automatic Meal &amp; Medicine Alerts
                </p>
                <p className="mt-1 leading-relaxed">
                  At <strong>8:00 AM, 1:00 PM, 5:00 PM &amp; 8:30 PM</strong>,
                  you automatically receive a reminder to eat and take your
                  medicines afterward.
                </p>
              </div>
              <div className="bg-pink-50/70 border border-pink-100 rounded-2xl p-3">
                <p className="font-bold text-pink-700">
                  3. Family SOS Emergency Card
                </p>
                <p className="mt-1 leading-relaxed">
                  If you feel unwell, tap <strong>Send SOS &amp; GPS</strong> to
                  alert your husband and relative or tap <strong>Call</strong>.
                </p>
              </div>
            </div>
          </section>
        )}

        {autoAlertBanner && (
          <div className="bg-pink-50 border border-pink-300 text-pink-950 px-4 py-3 rounded-2xl text-xs font-semibold flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <BellRing className="w-4 h-4 text-pink-600 shrink-0" />
              {autoAlertBanner}
            </span>
            <button
              type="button"
              onClick={() => setAutoAlertBanner("")}
              className="text-pink-600 font-bold cursor-pointer"
            >
              OK
            </button>
          </div>
        )}

        <section className="bg-white border border-pink-200 rounded-3xl p-4 sm:p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Pill className="w-4 h-4 text-pink-600" />
              <h2 className="text-sm font-bold text-pink-950">
                Automatic Meal &amp; After-Meal Medicine Reminders
              </h2>
            </div>
            <span className="text-[11px] font-semibold bg-pink-50 text-pink-700 border border-pink-200 px-2.5 py-0.5 rounded-full">
              Tap any card to hear &amp; test alert
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {AUTO_MEAL_MEDICINE_REMINDERS.map((slot) => (
              <button
                key={slot.key}
                type="button"
                onClick={() => handlePreviewSlot(slot)}
                className="p-3 rounded-2xl bg-pink-50/60 hover:bg-pink-100/70 border border-pink-200 text-left transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-bold text-pink-950">
                  <span>{slot.slotLabel}</span>
                  <span className="text-[11px] text-pink-600">
                    {slot.displayTime}
                  </span>
                </div>
                <p className="text-[11px] text-pink-800/85 mt-1 leading-relaxed">
                  {slot.reminderText}
                </p>
              </button>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-7 bg-white border border-pink-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row gap-5 items-center"
          >
            <img
              src={CARE_BANNER_IMG}
              alt="Healthy maternal daily routine"
              className="w-full sm:w-44 h-44 rounded-2xl object-cover border-2 border-pink-100 shrink-0"
            />
            <div className="flex-1 w-full space-y-3">
              <span className="inline-flex items-center gap-1.5 bg-pink-50 text-pink-700 border border-pink-200 text-xs font-semibold px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                Today&apos;s Checklist Progress
              </span>
              <h2 className="text-xl font-bold text-pink-950">
                Today&apos;s Completion: {adherenceRate}%
              </h2>
              <p className="text-xs text-pink-800/80">
                {completedCount} of {totalCount} daily routines finished today.
              </p>

              <div className="w-full h-3 bg-pink-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${adherenceRate}%` }}
                  transition={{ duration: 0.6 }}
                  className="h-full bg-gradient-to-r from-pink-500 to-rose-600 rounded-full"
                />
              </div>
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="lg:col-span-5 bg-gradient-to-br from-pink-500 via-rose-500 to-pink-600 text-white rounded-3xl p-5 sm:p-6 shadow-lg flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-xs font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Family SOS Circle
                </span>
                <MapPin className="w-4 h-4 text-pink-100" />
              </div>
              <h2 className="text-lg font-bold mt-3">Instant Support Alert</h2>
              <p className="text-xs text-pink-50 mt-1">
                Husband: <strong>{user.husbandName}</strong> (
                {user.fullHusbandPhone}) • Relative:{" "}
                <strong>{user.relativeName}</strong> ({user.fullRelativePhone})
              </p>
            </div>

            {sosStatus && (
              <div className="my-3 bg-white/15 border border-white/30 rounded-xl p-2.5 text-xs text-white">
                {sosStatus}
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSosTrigger}
                disabled={sosLoading}
                className="flex-1 bg-white text-rose-600 hover:bg-pink-50 font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm shadow transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {sosLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <AlertTriangle className="w-4 h-4" />
                )}
                <span>Send SOS &amp; GPS</span>
              </button>
              <a
                href={`tel:${user.fullHusbandPhone}`}
                className="bg-white/20 hover:bg-white/30 text-white font-semibold py-2.5 px-3.5 rounded-xl text-xs flex items-center gap-1.5 transition"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Call</span>
              </a>
            </div>
          </motion.section>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-pink-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-pink-950">
                    Your Daily Care Routines ({routines.length})
                  </h2>
                  <p className="text-xs text-pink-700/80">
                    Amma asks what routine to add—speak (up to 5:00 mins) or type below
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleStartTimedVoiceRoutine}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer ${
                    isListening
                      ? "bg-rose-600 text-white animate-pulse"
                      : "bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200"
                  }`}
                >
                  {isListening ? (
                    <MicOff className="w-3.5 h-3.5" />
                  ) : (
                    <Mic className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isListening
                      ? `Listening (${formatCountdown(secondsLeft)})`
                      : "Speak Task (5m)"}
                  </span>
                </button>
              </div>

              {voiceStatusMsg && (
                <div className="mb-3 bg-pink-50 border border-pink-200 text-pink-900 px-3 py-2 rounded-xl text-xs font-medium">
                  {voiceStatusMsg}
                </div>
              )}

              <form
                onSubmit={handleAddRoutine}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 mb-5"
              >
                <input
                  type="text"
                  placeholder="What do you want to do? (e.g., Walk 15 mins after breakfast)"
                  value={title}
                  onFocus={() => setActiveStepId("routine")}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    titleRef.current = e.target.value;
                  }}
                  className="sm:col-span-5 px-3.5 py-2.5 text-sm rounded-xl border border-pink-200 bg-pink-50/40 focus:bg-white focus:outline-none focus:border-pink-500"
                />
                <input
                  type="text"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  placeholder="Time"
                  className="sm:col-span-3 px-3 py-2.5 text-sm rounded-xl border border-pink-200 bg-pink-50/40 focus:bg-white focus:outline-none focus:border-pink-500"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="sm:col-span-2 px-2.5 py-2.5 text-xs font-semibold rounded-xl border border-pink-200 bg-pink-50/40 focus:bg-white focus:outline-none focus:border-pink-500"
                >
                  <option value="Medicine">Medicine</option>
                  <option value="Health Walk">Health Walk</option>
                  <option value="Water">Water</option>
                  <option value="Checkup">Checkup</option>
                </select>
                <button
                  type="submit"
                  disabled={savingRoutine}
                  className="sm:col-span-2 bg-pink-600 hover:bg-pink-700 text-white font-semibold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </form>

              {formError && (
                <p className="text-xs text-rose-600 mb-3">{formError}</p>
              )}

              {routines.length === 0 ? (
                <div className="text-center py-10 bg-pink-50/50 border border-dashed border-pink-200 rounded-2xl text-xs text-pink-700">
                  No routines added yet. Tap <strong>Speak Task (5m)</strong> or
                  type what you want to do above.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {paginatedRoutines.map((routine) => (
                    <div
                      key={routine.id}
                      className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition ${
                        routine.completed
                          ? "bg-pink-50/50 border-pink-100"
                          : "bg-white border-pink-200"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleToggle(routine)}
                        className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                      >
                        {routine.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-pink-400 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-semibold truncate ${
                              routine.completed
                                ? "line-through text-pink-700/60"
                                : "text-pink-950"
                            }`}
                          >
                            {routine.title}
                          </p>
                          <span className="inline-flex items-center gap-1 text-[11px] text-pink-600 mt-0.5">
                            <Clock className="w-3 h-3" />
                            {routine.timeSlot} • {routine.category}
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(routine.id)}
                        aria-label="Delete routine"
                        className="text-pink-400 hover:text-rose-600 p-1.5 rounded-lg transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {routines.length > ROUTINES_PER_PAGE && (
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-pink-100 text-xs">
                <span className="text-pink-700 font-medium">
                  Page {safePage} of {totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setRoutinePage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-pink-200 bg-pink-50 hover:bg-pink-100 disabled:opacity-40 text-pink-900 font-semibold cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() =>
                      setRoutinePage((p) => Math.min(totalPages, p + 1))
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-pink-200 bg-pink-50 hover:bg-pink-100 disabled:opacity-40 text-pink-900 font-semibold cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="lg:col-span-5 bg-white border border-pink-200 rounded-3xl p-5 sm:p-6 shadow-sm">
            <h2 className="text-base sm:text-lg font-bold text-pink-950 mb-1">
              Weekly Routine Consistency
            </h2>
            <p className="text-xs text-pink-700/75 mb-4">
              Daily completion percentage across the week
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyAdherence || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#fbcfe8" />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: "#831843" }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: "#831843" }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "14px",
                      borderColor: "#f9a8d4",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="percent"
                    fill="#ec4899"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}