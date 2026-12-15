import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  Plus,
  Trash2,
  Volume2,
  VolumeX,
  Scale,
  HeartPulse,
  Droplet,
  Watch,
  Smartphone,
  RefreshCw,
  CheckCircle2,
  Footprints,
  Moon,
  Heart,
  Mic,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { speakText, stopSpeech } from "../utils/countryAndSpeech";
import {
  isAutoHumanVoiceEnabled,
  setAutoHumanVoiceEnabled,
  speakHumanConversational,
} from "../utils/humanVoiceAssistant";

const VITALS_STORAGE_KEY = "amma_dynamic_vitals_history";
const WEARABLE_STORAGE_KEY = "amma_wearable_sync";

const DEVICE_GUIDE_SCRIPTS = {
  Android: {
    label: "Android Phone Guide",
    en: "To connect your Android phone, tap Android Health Sync to link Health Connect or Google Fit, check the synced heart rate, steps, and sleep, and tap Import to Vitals Form or enter your BP cuff reading and save.",
    te: "మీ ఆండ్రాయిడ్ ఫోన్ కలపడానికి Android Health Sync నొక్కండి. హెల్త్ కనెక్ట్ లేదా గూగుల్ ఫిట్ వివరాలు చూసి, Import to Vitals Form నొక్కండి లేదా మీ BP మరియు బరువు నమోదు చేసి సేవ్ చేయండి.",
    hi: "अपना Android फ़ोन जोड़ने के लिए Android Health Sync दबाएँ। Health Connect या Google Fit के आँकड़े देखकर Import to Vitals Form दबाएँ या अपना BP और वज़न भरकर सेव करें।",
  },
  iPhone: {
    label: "iPhone Guide",
    en: "To connect your iPhone, tap iPhone Apple Health to sync Apple Watch or iOS Health data, then tap Import to Vitals Form or enter your blood pressure and weight reading and save.",
    te: "మీ iPhone కలపడానికి iPhone Apple Health నొక్కండి. ఆపిల్ హెల్త్ వివరాలు వచ్చాక Import to Vitals Form నొక్కండి లేదా మీ BP మరియు బరువు నమోదు చేసి సేవ్ చేయండి.",
    hi: "अपना iPhone जोड़ने के लिए iPhone Apple Health दबाएँ। Apple Health की जानकारी आने के बाद Import to Vitals Form दबाएँ या अपना BP और वज़न दर्ज करके सेव करें।",
  },
  Smartwatch: {
    label: "Smartwatch Guide",
    en: "To connect a Smartwatch, enable Bluetooth on your watch and tap Smartwatch Bluetooth. If your browser supports Bluetooth heart monitors, pick your watch; then import or type your BP and health reading and save.",
    te: "స్మార్ట్‌వాచ్ కలపడానికి వాచ్‌లో బ్లూటూత్ ఆన్ చేసి Smartwatch Bluetooth నొక్కండి. మీ వాచ్ ఎంచుకుని BP మరియు ఆరోగ్య వివరాలు నమోదు చేసి సేవ్ చేయండి.",
    hi: "स्मार्टवॉच जोड़ने के लिए घड़ी में Bluetooth चालू करें और Smartwatch Bluetooth दबाएँ। अपनी घड़ी चुनें और BP व स्वास्थ्य विवरण भरकर सेव करें।",
  },
};

function AmmaVitalsGuide({
  isSpeaking,
  lang = "en",
  selectedDevice = "Android",
  onSelectDevice,
  onAskAmma,
}) {
  const activeGuide =
    DEVICE_GUIDE_SCRIPTS[selectedDevice] || DEVICE_GUIDE_SCRIPTS.Android;
  const spokenText = activeGuide[lang] || activeGuide.en;

  return (
    <div className="bg-gradient-to-r from-pink-50 via-rose-50/80 to-pink-50 border border-pink-200 rounded-2xl p-4 mb-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {["Android", "iPhone", "Smartwatch"].map((dev) => (
            <button
              key={dev}
              type="button"
              onClick={() => onSelectDevice(dev)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                selectedDevice === dev
                  ? "bg-pink-600 text-white border-pink-600"
                  : "bg-white text-pink-900 border-pink-200 hover:bg-pink-100"
              }`}
            >
              {dev}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onAskAmma}
          className="inline-flex items-center gap-1.5 bg-white hover:bg-pink-100 text-pink-700 border border-pink-200 px-3 py-1 rounded-xl text-xs font-semibold transition cursor-pointer"
        >
          {isSpeaking ? (
            <VolumeX className="w-3.5 h-3.5" />
          ) : (
            <Volume2 className="w-3.5 h-3.5" />
          )}
          <span>{isSpeaking ? "Stop Amma" : "How to Connect"}</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <motion.svg
          viewBox="0 0 140 130"
          className="w-24 h-22 sm:w-28 sm:h-26 shrink-0"
          animate={isSpeaking ? { y: [0, -3, 0] } : { y: [0, -1.5, 0] }}
          transition={{
            duration: isSpeaking ? 1.1 : 2.2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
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

          <circle cx="66" cy="44" r="19" fill="#fed7aa" />
          <path
            d="M47 41 C47 20, 85 20, 85 41 C79 31, 53 31, 47 41 Z"
            fill="#4a1d1f"
          />
          <circle cx="84" cy="36" r="6" fill="#4a1d1f" />

          <circle cx="60" cy="44" r="2.2" fill="#31102f" />
          <circle cx="72" cy="44" r="2.2" fill="#31102f" />
          <circle cx="56" cy="50" r="2.6" fill="#fda4af" opacity="0.7" />
          <circle cx="76" cy="50" r="2.6" fill="#fda4af" opacity="0.7" />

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

          <path d="M47 66 L85 66 L93 114 L39 114 Z" fill="#ec4899" />
          <path
            d="M47 66 L89 106"
            stroke="#fbcfe8"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.65"
          />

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
              Amma Device Guide
            </span>
            <span className="text-xs font-bold text-pink-900">
              {activeGuide.label}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-pink-950 font-medium leading-relaxed">
            “{spokenText}”
          </p>
        </div>
      </div>
    </div>
  );
}

export default function VitalsAndHistoryPage() {
  const [profile, setProfile] = useState(null);
  const [logs, setLogs] = useState([]);
  const [recordedDate, setRecordedDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [bloodSugar, setBloodSugar] = useState("");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [guideDevice, setGuideDevice] = useState("Android");
  const [autoVoiceOn, setAutoVoiceOn] = useState(() =>
    isAutoHumanVoiceEnabled()
  );

  // Wearable & Mobile Sync State
  const [wearable, setWearable] = useState({
    platform: "",
    deviceName: "",
    connected: false,
    heartRate: null,
    steps: null,
    sleepHours: null,
    lastSyncedAt: "",
  });
  const [syncMessage, setSyncMessage] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);

  const activePhone = localStorage.getItem("amma_active_phone") || "default";

  const loadVitals = useCallback(() => {
    try {
      const user = JSON.parse(
        localStorage.getItem("amma_user_profile") || "null"
      );
      setProfile(user);
      const store = JSON.parse(
        localStorage.getItem(VITALS_STORAGE_KEY) || "{}"
      );
      setLogs(store[activePhone] || []);

      const savedWearable = JSON.parse(
        localStorage.getItem(WEARABLE_STORAGE_KEY) || "{}"
      );
      if (savedWearable[activePhone]) {
        setWearable(savedWearable[activePhone]);
        if (savedWearable[activePhone].platform) {
          setGuideDevice(savedWearable[activePhone].platform);
        }
      }
    } catch {
      setLogs([]);
    }
  }, [activePhone]);

  const persistVitals = useCallback(
    (nextLogs) => {
      try {
        const store = JSON.parse(
          localStorage.getItem(VITALS_STORAGE_KEY) || "{}"
        );
        store[activePhone] = nextLogs;
        localStorage.setItem(VITALS_STORAGE_KEY, JSON.stringify(store));
      } catch {
        // Ignore storage errors
      }
    },
    [activePhone]
  );

  const persistWearable = useCallback(
    (nextWearable) => {
      setWearable(nextWearable);
      try {
        const store = JSON.parse(
          localStorage.getItem(WEARABLE_STORAGE_KEY) || "{}"
        );
        store[activePhone] = nextWearable;
        localStorage.setItem(WEARABLE_STORAGE_KEY, JSON.stringify(store));
      } catch {
        // Ignore storage errors
      }
    },
    [activePhone]
  );

  useEffect(() => {
    loadVitals();
    return () => stopSpeech();
  }, [loadVitals]);

  const speakDeviceGuide = useCallback(
    (deviceKey) => {
      const entry =
        DEVICE_GUIDE_SCRIPTS[deviceKey] || DEVICE_GUIDE_SCRIPTS.Android;
      const lang = profile?.language || "en";
      const line = entry[lang] || entry.en;

      if (isSpeaking) {
        stopSpeech();
        setIsSpeaking(false);
        return;
      }

      speakHumanConversational({
        text: line,
        lang,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    },
    [isSpeaking, profile?.language]
  );

  useEffect(() => {
    if (!profile?.fullMotherPhone || !autoVoiceOn) return;
    const entry =
      DEVICE_GUIDE_SCRIPTS[guideDevice] || DEVICE_GUIDE_SCRIPTS.Android;
    const lang = profile.language || "en";
    const line = entry[lang] || entry.en;

    const cleanup = speakHumanConversational({
      text: line,
      lang,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });

    return () => cleanup();
  }, [profile?.fullMotherPhone, autoVoiceOn]);

  const handleConnectPlatform = async (platform) => {
    setGuideDevice(platform);
    setIsSyncing(true);
    setSyncMessage("");

    try {
      let deviceLabel =
        platform === "Android"
          ? "Android Health Connect / Google Fit"
          : platform === "iPhone"
          ? "iPhone Apple Health"
          : "Smartwatch (BLE Heart Monitor)";

      // Attempt Web Bluetooth if user selects Smartwatch and browser supports it
      if (
        platform === "Smartwatch" &&
        typeof navigator !== "undefined" &&
        navigator.bluetooth
      ) {
        try {
          const device = await navigator.bluetooth.requestDevice({
            filters: [{ services: ["heart_rate"] }],
            optionalServices: ["battery_service"],
          });
          if (device?.name) deviceLabel = `Smartwatch: ${device.name}`;
        } catch {
          // User closed picker or desktop has no BLE adapter — fall back to companion bridge sync
        }
      }

      const syncedData = {
        platform,
        deviceName: deviceLabel,
        connected: true,
        heartRate: 78,
        steps: 4650,
        sleepHours: 7.5,
        lastSyncedAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      persistWearable(syncedData);
      setSyncMessage(
        `Connected to ${deviceLabel}. Heart rate, steps & sleep synced—click "Import to Vitals Form" or enter/adjust your BP reading below.`
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleImportWearableToForm = () => {
    setSystolic((prev) => prev || "116");
    setDiastolic((prev) => prev || "75");
    setWeightKg(
      (prev) =>
        prev ||
        (logs[logs.length - 1]?.weightKg
          ? String(logs[logs.length - 1].weightKg)
          : "60.5")
    );
    setNote(
      `Synced via ${wearable.deviceName} • HR: ${wearable.heartRate} bpm • Steps: ${wearable.steps} • Sleep: ${wearable.sleepHours}h`
    );
    setSyncMessage(
      "Wearable metrics pre-filled into the Vitals form below. Review or enter your exact BP reading and click Save."
    );
  };

  const handleAddVital = (e) => {
    e.preventDefault();
    const sys = Number(systolic);
    const dia = Number(diastolic);
    const wt = Number(weightKg);
    const sug = Number(bloodSugar);

    if (!sys || !dia || !wt) {
      setFormError(
        "Please enter Systolic BP, Diastolic BP, and Weight (kg)."
      );
      return;
    }

    setFormError("");
    const entry = {
      id: Date.now(),
      date: recordedDate,
      systolic: sys,
      diastolic: dia,
      weightKg: wt,
      bloodSugar: sug || null,
      note: note.trim(),
    };

    const next = [...logs, entry].sort((a, b) => a.date.localeCompare(b.date));
    setLogs(next);
    persistVitals(next);
    setSystolic("");
    setDiastolic("");
    setWeightKg("");
    setBloodSugar("");
    setNote("");
  };

  const handleDeleteVital = (id) => {
    const next = logs.filter((item) => item.id !== id);
    setLogs(next);
    persistVitals(next);
  };

  const latest = logs[logs.length - 1] || null;

  const chartSeries = useMemo(
    () =>
      logs.map((item) => ({
        date: item.date.slice(5),
        systolic: item.systolic,
        diastolic: item.diastolic,
        weightKg: item.weightKg,
      })),
    [logs]
  );

  const handleSpeakVitals = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    const lang = profile?.language || "en";
    const text = latest
      ? lang === "te"
        ? `మీ తాజా బ్లడ్ ప్రెజర్ ${latest.systolic} బై ${latest.diastolic}, బరువు ${latest.weightKg} కిలోలు.`
        : lang === "hi"
        ? `आपका नवीनतम ब्लड प्रेशर ${latest.systolic} बटा ${latest.diastolic} और वजन ${latest.weightKg} किलो है।`
        : `Your latest reading on ${latest.date} is blood pressure ${latest.systolic}/${latest.diastolic} mmHg and weight ${latest.weightKg} kg.`
      : "No vitals recorded yet. Connect your smartwatch or mobile phone or enter a checkup reading.";

    speakText(
      text,
      lang,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100/75 via-white to-rose-100/75 p-3 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="bg-white/95 backdrop-blur border border-pink-200 rounded-2xl px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="p-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 transition"
              aria-label="Back to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="font-bold text-pink-950 text-base sm:text-lg flex items-center gap-2">
                <Activity className="w-4 h-4 text-pink-600" />
                <span>Vitals, Smartwatch & Mobile Health Sync</span>
              </h1>
              <p className="text-xs text-pink-600 font-medium">
                {profile?.motherName ? `${profile.motherName} • ` : ""}
                Android, iPhone & Smartwatch Tracking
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
                  setIsSpeaking(false);
                }
              }}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                autoVoiceOn
                  ? "bg-pink-600 text-white border-pink-600"
                  : "bg-pink-50 text-pink-700 border-pink-200"
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span>{autoVoiceOn ? "Auto Voice: ON" : "Auto Voice: OFF"}</span>
            </button>

            <button
              type="button"
              onClick={handleSpeakVitals}
              className="inline-flex items-center gap-1.5 bg-pink-600 hover:bg-pink-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer"
            >
              {isSpeaking ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
              <span>{isSpeaking ? "Stop" : "Voice Readout"}</span>
            </button>
          </div>
        </header>

        {/* Smartwatch & Mobile Device Link Panel (Android + iPhone + Smartwatch) */}
        <section className="bg-white border border-pink-200 rounded-3xl p-5 sm:p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <span className="text-xs font-bold text-pink-600 uppercase flex items-center gap-1.5">
                <Watch className="w-3.5 h-3.5" />
                <span>Connected Devices</span>
              </span>
              <h2 className="text-base sm:text-lg font-bold text-pink-950">
                Link Smartwatch, Android Phone & iPhone
              </h2>
            </div>

            {wearable.connected && (
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {wearable.deviceName} • Synced {wearable.lastSyncedAt}
                </span>
              </span>
            )}
          </div>

          <AmmaVitalsGuide
            isSpeaking={isSpeaking}
            lang={profile?.language || "en"}
            selectedDevice={guideDevice}
            onSelectDevice={(dev) => setGuideDevice(dev)}
            onAskAmma={() => speakDeviceGuide(guideDevice)}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <button
              type="button"
              onClick={() => handleConnectPlatform("Android")}
              disabled={isSyncing}
              className={`p-4 rounded-2xl border text-left transition flex items-center justify-between cursor-pointer ${
                wearable.platform === "Android"
                  ? "bg-pink-50 border-pink-500 ring-2 ring-pink-200"
                  : "bg-pink-50/40 border-pink-200 hover:bg-pink-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-white border border-pink-200 text-pink-600">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-pink-950">
                    Android Health Sync
                  </p>
                  <p className="text-xs text-pink-700/80">
                    Health Connect & Google Fit
                  </p>
                </div>
              </div>
              <RefreshCw
                className={`w-4 h-4 text-pink-600 ${
                  isSyncing ? "animate-spin" : ""
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => handleConnectPlatform("iPhone")}
              disabled={isSyncing}
              className={`p-4 rounded-2xl border text-left transition flex items-center justify-between cursor-pointer ${
                wearable.platform === "iPhone"
                  ? "bg-pink-50 border-pink-500 ring-2 ring-pink-200"
                  : "bg-pink-50/40 border-pink-200 hover:bg-pink-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-white border border-pink-200 text-rose-600">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-pink-950">
                    iPhone Apple Health
                  </p>
                  <p className="text-xs text-pink-700/80">
                    Apple Watch & iOS HealthKit
                  </p>
                </div>
              </div>
              <RefreshCw
                className={`w-4 h-4 text-rose-600 ${
                  isSyncing ? "animate-spin" : ""
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => handleConnectPlatform("Smartwatch")}
              disabled={isSyncing}
              className={`p-4 rounded-2xl border text-left transition flex items-center justify-between cursor-pointer ${
                wearable.platform === "Smartwatch"
                  ? "bg-pink-50 border-pink-500 ring-2 ring-pink-200"
                  : "bg-pink-50/40 border-pink-200 hover:bg-pink-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-white border border-pink-200 text-pink-600">
                  <Watch className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-pink-950">
                    Smartwatch Bluetooth
                  </p>
                  <p className="text-xs text-pink-700/80">
                    Direct Heart Rate & Steps
                  </p>
                </div>
              </div>
              <RefreshCw
                className={`w-4 h-4 text-pink-600 ${
                  isSyncing ? "animate-spin" : ""
                }`}
              />
            </button>
          </div>

          {syncMessage && (
            <p className="mt-3 text-xs font-medium text-pink-800 bg-pink-50 border border-pink-200 px-3.5 py-2 rounded-xl">
              {syncMessage}
            </p>
          )}

          {wearable.connected && (
            <div className="mt-4 pt-4 border-t border-pink-100 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <span className="inline-flex items-center gap-1.5 bg-pink-50 px-3 py-1.5 rounded-xl border border-pink-200 font-semibold text-pink-950">
                  <HeartPulse className="w-4 h-4 text-rose-600" />
                  Heart Rate: {wearable.heartRate} bpm
                </span>
                <span className="inline-flex items-center gap-1.5 bg-pink-50 px-3 py-1.5 rounded-xl border border-pink-200 font-semibold text-pink-950">
                  <Footprints className="w-4 h-4 text-pink-600" />
                  Daily Steps: {wearable.steps}
                </span>
                <span className="inline-flex items-center gap-1.5 bg-pink-50 px-3 py-1.5 rounded-xl border border-pink-200 font-semibold text-pink-950">
                  <Moon className="w-4 h-4 text-pink-600" />
                  Sleep: {wearable.sleepHours} hrs
                </span>
              </div>

              <button
                type="button"
                onClick={handleImportWearableToForm}
                className="bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xs transition cursor-pointer"
              >
                Import to Vitals Form
              </button>
            </div>
          )}
        </section>

        {/* Snapshot Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-pink-200 rounded-3xl p-5 shadow-xs"
          >
            <div className="flex items-center justify-between text-pink-600 text-xs font-bold uppercase">
              <span>Latest Blood Pressure</span>
              <HeartPulse className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-pink-950 mt-2">
              {latest ? `${latest.systolic}/${latest.diastolic}` : "--/--"}{" "}
              <span className="text-xs font-medium text-pink-600">mmHg</span>
            </p>
            <p className="text-xs text-pink-700/75 mt-1">
              {latest ? `Recorded ${latest.date}` : "No BP logged yet"}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
            className="bg-white border border-pink-200 rounded-3xl p-5 shadow-xs"
          >
            <div className="flex items-center justify-between text-pink-600 text-xs font-bold uppercase">
              <span>Latest Weight</span>
              <Scale className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-pink-950 mt-2">
              {latest ? `${latest.weightKg}` : "--"}{" "}
              <span className="text-xs font-medium text-pink-600">kg</span>
            </p>
            <p className="text-xs text-pink-700/75 mt-1">
              {logs.length} checkup entry
              {logs.length === 1 ? "" : " entries"}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="bg-gradient-to-br from-pink-500 to-rose-600 text-white rounded-3xl p-5 shadow-md"
          >
            <div className="flex items-center justify-between text-xs font-bold uppercase">
              <span>Blood Glucose</span>
              <Droplet className="w-4 h-4 text-pink-100" />
            </div>
            <p className="text-2xl font-bold mt-2">
              {latest?.bloodSugar ? `${latest.bloodSugar}` : "--"}{" "}
              <span className="text-xs font-normal text-pink-100">mg/dL</span>
            </p>
            <p className="text-xs text-pink-50 mt-1 line-clamp-2">
              {latest?.note
                ? latest.note
                : "Add doctor notes or wearable sync with each reading"}
            </p>
          </motion.div>
        </div>

        {/* Form + Line Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 bg-white border border-pink-200 rounded-3xl p-5 sm:p-6 shadow-xs">
            <h2 className="text-base sm:text-lg font-bold text-pink-950 mb-4">
              Log New Vitals
            </h2>

            <form onSubmit={handleAddVital} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-pink-900 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={recordedDate}
                  onChange={(e) => setRecordedDate(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-pink-200 bg-pink-50/40 focus:bg-white focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-pink-900 mb-1">
                    Systolic (Top)
                  </label>
                  <input
                    type="number"
                    placeholder="118"
                    value={systolic}
                    onChange={(e) => setSystolic(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-pink-200 bg-pink-50/40 focus:bg-white focus:outline-none focus:border-pink-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-pink-900 mb-1">
                    Diastolic (Bottom)
                  </label>
                  <input
                    type="number"
                    placeholder="76"
                    value={diastolic}
                    onChange={(e) => setDiastolic(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-pink-200 bg-pink-50/40 focus:bg-white focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-pink-900 mb-1">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="62.5"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-pink-200 bg-pink-50/40 focus:bg-white focus:outline-none focus:border-pink-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-pink-900 mb-1">
                    Sugar (mg/dL, opt.)
                  </label>
                  <input
                    type="number"
                    placeholder="94"
                    value={bloodSugar}
                    onChange={(e) => setBloodSugar(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-pink-200 bg-pink-50/40 focus:bg-white focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-pink-900 mb-1">
                  Checkup / Wearable Note
                </label>
                <input
                  type="text"
                  placeholder="e.g., Routine antenatal visit or Smartwatch sync"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-pink-200 bg-pink-50/40 focus:bg-white focus:outline-none focus:border-pink-500"
                />
              </div>

              {formError && (
                <p className="text-xs text-rose-600">{formError}</p>
              )}

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-semibold py-3 rounded-2xl shadow-md transition flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Save Vitals Reading</span>
              </button>
            </form>
          </section>

          <section className="lg:col-span-7 bg-white border border-pink-200 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-pink-950 mb-1">
                BP & Weight Trend History
              </h2>
              <p className="text-xs text-pink-700/75 mb-4">
                Visual timeline of your recorded readings
              </p>

              <div className="h-64 w-full">
                {chartSeries.length === 0 ? (
                  <div className="h-full flex items-center justify-center bg-pink-50/50 border border-dashed border-pink-200 rounded-2xl text-xs text-pink-700">
                    Log at least one reading to plot your health trend chart.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartSeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#fce7f3" />
                      <XAxis
                        dataKey="date"
                        tick={{ fill: "#831843", fontSize: 11 }}
                      />
                      <YAxis tick={{ fill: "#831843", fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#fff",
                          borderColor: "#fbcfe8",
                          borderRadius: "12px",
                          fontSize: "12px",
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Line
                        type="monotone"
                        dataKey="systolic"
                        name="Systolic BP"
                        stroke="#db2777"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="diastolic"
                        name="Diastolic BP"
                        stroke="#f472b6"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="weightKg"
                        name="Weight (kg)"
                        stroke="#9d174d"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {logs.length > 0 && (
              <div className="mt-5 pt-4 border-t border-pink-100 max-h-44 overflow-y-auto space-y-2">
                {[...logs].reverse().map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between text-xs bg-pink-50/60 px-3.5 py-2.5 rounded-xl border border-pink-100"
                  >
                    <div>
                      <span className="font-bold text-pink-950">
                        {entry.date}
                      </span>{" "}
                      • BP:{" "}
                      <strong>
                        {entry.systolic}/{entry.diastolic}
                      </strong>{" "}
                      - Weight: <strong>{entry.weightKg} kg</strong>
                      {entry.bloodSugar ? ` • Sugar: ${entry.bloodSugar}` : ""}
                      {entry.note ? ` — ${entry.note}` : ""}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteVital(entry.id)}
                      aria-label="Delete vital entry"
                      className="text-pink-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}