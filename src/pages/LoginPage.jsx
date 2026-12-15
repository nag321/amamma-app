import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  isAutoHumanVoiceEnabled,
  getPageMottoAndQuestion,
  speakHumanConversational,
} from "../utils/humanVoiceAssistant";
import {
  Heart,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Volume2,
  VolumeX,
  Loader2,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { COUNTRY_CODES, speakText, stopSpeech } from "../utils/countryAndSpeech";
import { loginUserDynamic } from "../services/api";

const LOGIN_IMG =
  "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcQQyxhiLDrLn1buRz3n347zJ5ZbUtzJ_bg0qz_qAILQYYTiqAYw9LySgf0iZyt9RaIOKjALk2nb61R4OrY";

export default function LoginPage() {
  const navigate = useNavigate();

  const lastUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("amma_user_profile") || "null");
    } catch {
      return null;
    }
  }, []);

  const [motherDial, setMotherDial] = useState(lastUser?.motherDial || "+91");
  const [motherPhone, setMotherPhone] = useState(lastUser?.motherPhone || "");
  const [language, setLanguage] = useState(lastUser?.language || "te");
  const [touched, setTouched] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
  if (!isAutoHumanVoiceEnabled()) return;
  const { script } = getPageMottoAndQuestion("login", language || "en");

  const cleanup = speakHumanConversational({
    text: script,
    lang: language || "en",
    onStart: () => setIsSpeaking(true),
    onEnd: () => setIsSpeaking(false),
  });

  return cleanup;
}, [language]);

  const handlePhoneChange = (value) => {
    setMotherPhone(value.replace(/\D/g, "").slice(0, 15));
    if (errorMsg) setErrorMsg("");
  };

  const isValidPhone = motherPhone.length >= 7;

  const handleVoicePrompt = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }

    const prompt =
      language === "te"
        ? "అమ్మ లాగిన్ పేజీకి స్వాగతం. మీ మొబైల్ నంబర్ నమోదు చేసి మీ రోజువారీ సంరక్షణను కొనసాగించండి."
        : language === "hi"
        ? "अम्मा लॉगिन पेज में आपका स्वागत है। कृपया अपना मोबाइल नंबर दर्ज करके आगे बढ़ें।"
        : "Welcome to Amma Login. Select your country code and enter your registered mobile number to continue.";

    speakText(
      prompt,
      language,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);

    if (!isValidPhone) {
      setErrorMsg("Please select a country code and enter a valid mobile number.");
      return;
    }

    setIsLoading(true);
    setErrorMsg("");
    stopSpeech();
    setIsSpeaking(false);

    try {
      const user = await loginUserDynamic({ motherDial, motherPhone });
      localStorage.setItem("amma_user_profile", JSON.stringify(user));
      localStorage.setItem("amma_active_phone", user.fullMotherPhone);
      navigate("/welcome");
    } catch (err) {
      setErrorMsg(err.message || "Unable to sign in.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-white to-rose-100 flex items-center justify-center p-3 sm:p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-4xl bg-white rounded-3xl shadow-xl shadow-pink-200/60 overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-pink-200"
      >
        {/* Left Pink & White Panel */}
        <div className="lg:col-span-5 bg-gradient-to-b from-pink-500 via-rose-500 to-pink-600 text-white p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-5">
              <span className="inline-flex items-center gap-2 bg-white/20 border border-white/30 px-3.5 py-1.5 rounded-full text-xs font-semibold">
                <Heart className="w-3.5 h-3.5 fill-white text-white" />
                AMMA LOGIN
              </span>
              <button
                type="button"
                onClick={handleVoicePrompt}
                className="inline-flex items-center gap-1.5 bg-white text-pink-600 hover:bg-pink-50 px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm transition cursor-pointer"
              >
                {isSpeaking ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
                <span>{isSpeaking ? "Stop" : "Speak"}</span>
              </button>
            </div>

            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
              className="h-44 sm:h-52 w-full rounded-2xl overflow-hidden border-2 border-white/40 shadow-md mb-5 bg-pink-100"
            >
              <img
                src={LOGIN_IMG}
                alt="Expecting mother smiling warmly"
                className="w-full h-full object-cover"
              />
            </motion.div>

            <h1 className="text-2xl sm:text-3xl font-bold leading-snug">
              Welcome Back to Your Care Space
            </h1>
            <p className="text-pink-50 text-xs sm:text-sm mt-2 leading-relaxed">
              Sign in with your country code and registered phone number to see your updated
              pregnancy week, daily routines, nutrition plan, and health logs.
            </p>
          </div>

          <div className="mt-6 bg-white/15 border border-white/25 rounded-2xl p-3.5 text-xs flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-pink-100 shrink-0" />
            <span>
              {lastUser?.motherName
                ? `Saved profile: ${lastUser.motherName} (${lastUser.fullMotherPhone})`
                : "Pregnancy week & month recalculate automatically from your start date."}
            </span>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="lg:col-span-7 p-5 sm:p-8 flex flex-col justify-center bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-5 mb-6 border-b border-pink-100">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-pink-950">Sign In</h2>
              <p className="text-xs text-pink-700/75 mt-0.5">
                Enter your registered country dial code and mobile number
              </p>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 self-start sm:self-auto text-xs font-semibold text-pink-600 hover:text-pink-700 bg-pink-50 hover:bg-pink-100 border border-pink-200 px-3.5 py-2 rounded-full transition"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </Link>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 flex items-center gap-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium px-4 py-3 rounded-2xl"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label className="block text-xs font-semibold text-pink-900 mb-2">
                Voice Guidance Language
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { code: "te", label: "తెలుగు" },
                  { code: "hi", label: "हिंदी" },
                  { code: "en", label: "English" },
                ].map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLanguage(item.code)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      language === item.code
                        ? "border-pink-500 bg-pink-50 text-pink-700 ring-2 ring-pink-200"
                        : "border-pink-100 bg-white text-pink-900 hover:bg-pink-50/50"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-pink-900 mb-1.5">
                Registered Mobile Number
              </label>
              <div className="relative flex items-center">
                <select
                  aria-label="Country calling code"
                  value={motherDial}
                  onChange={(e) => setMotherDial(e.target.value)}
                  className="h-[44px] pl-2.5 pr-1.5 text-xs font-semibold text-pink-950 bg-pink-50 border border-r-0 border-pink-200 rounded-l-xl focus:outline-none focus:border-pink-500 max-w-[120px]"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={`${c.iso}-${c.dial}`} value={c.dial}>
                      {c.flag || c.iso} {c.dial} ({c.iso})
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="9876543210"
                  value={motherPhone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  onBlur={() => setTouched(true)}
                  className={`w-full h-[44px] pl-3.5 pr-9 text-sm rounded-r-xl border bg-pink-50/40 focus:bg-white focus:outline-none focus:ring-2 transition ${
                    touched && !isValidPhone
                      ? "border-rose-500 focus:ring-rose-200"
                      : isValidPhone
                      ? "border-emerald-500 focus:ring-emerald-100"
                      : "border-pink-200 focus:border-pink-500 focus:ring-pink-100"
                  }`}
                />
                {isValidPhone && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 absolute right-3 top-3.5" />
                )}
              </div>
              {touched && !isValidPhone && (
                <p className="text-[11px] text-rose-600 mt-1">
                  Enter a valid mobile number (at least 7 digits).
                </p>
              )}
            </div>

            <motion.button
              whileHover={{ scale: isLoading ? 1 : 1.01 }}
              whileTap={{ scale: isLoading ? 1 : 0.99 }}
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 disabled:opacity-60 text-white font-semibold py-3.5 px-6 rounded-2xl shadow-lg shadow-pink-300/50 transition flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Continue to Welcome</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}