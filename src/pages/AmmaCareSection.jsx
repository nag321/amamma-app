import { useCallback, useEffect, useRef, useState } from "react";
import { Activity, BatteryLow, Brain, Check, HeartHandshake, Siren, Smile, Volume2 } from "lucide-react";

const ICONS = [Smile, Brain, BatteryLow, Activity, HeartHandshake, Siren];

const CHECKIN_HOURS = [7, 9, 10, 11, 12, 14, 15, 16, 18, 19, 20];

const CHECKINS = [
  "Good morning, my dear. How are you feeling? Did you sleep well?",
  "My child, have you had some water? Tell me, how are you?",
  "I was thinking about you. Are you feeling good today?",
  "Dear, rest your eyes for a minute. Is anything troubling you?",
];

const ANSWERS = [
  ["I am good", "That makes me so happy, my dear. Keep drinking water, and take care."],
  ["Headache", "Oh, my child. Sit somewhere quiet, sip some water, and rest your eyes. If it is sudden or very bad, or your sight changes, call a doctor at once."],
  ["Dizzy or weak", "Sit or lie down now, dear. If you can swallow comfortably, sip water and eat a little. If you faint or do not feel better soon, call someone and see a doctor."],
  ["Stomach pain", "Rest, my dear, and sip some water. If the pain is strong, keeps going, or comes with bleeding or fever, see a doctor today. If you are pregnant, call your doctor now."],
  ["Sad or stressed", "Come, take a slow breath with me. You are not alone. Please call someone you love and talk to them."],
  ["Something serious", "My dear, do not wait. For chest pain, trouble breathing, fainting or heavy bleeding, call 1 1 2 now, and tell someone near you."],
];

// "8:30 PM" -> minutes after midnight
function toMinutes(time) {
  const [, h, m, p] = time.match(/(\d+):(\d+)\s*(AM|PM)/i);
  return ((Number(h) % 12) + (p.toUpperCase() === "PM" ? 12 : 0)) * 60 + Number(m);
}

const todayKey = () => `amma-${new Date().toDateString()}`;
const readDone = () => {
  try { return JSON.parse(localStorage.getItem(todayKey())) || []; }
  catch { return []; }
};

export default function AmmaCareSection({
  reminders, onActiveChange, ReminderImageCard, imageSrc, onImageError, speedFactor,
}) {
  const [talking, setTalking] = useState(false);
  const [current, setCurrent] = useState(null);
  const [reply, setReply] = useState("");
  const [voiceOn, setVoiceOn] = useState(false);
  const done = useRef(readDone());
  const day = useRef(todayKey());

  const speak = useCallback((text, onStart) => {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    u.voice =
      voices.find((v) => v.lang === "en-IN" && /female|heera|neerja|veena/i.test(v.name)) ||
      voices.find((v) => v.lang === "en-IN") || null;
    u.lang = "en-IN";
    u.rate = 0.88;
    u.pitch = 1.1;
    u.onstart = () => { setVoiceOn(true); setTalking(true); onStart?.(); };
    u.onend = u.onerror = () => setTalking(false);
    synth.speak(u);
  }, []);

  const check = useCallback(() => {
    if (day.current !== todayKey()) {
      day.current = todayKey();
      done.current = readDone();
    }
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();

    // A meal stays due for 90 minutes, a check-in for 55
    const meal = reminders.find((r) => {
      const late = mins - toMinutes(r.time);
      return late >= 0 && late < 90 && !done.current.includes(r.key);
    });
    const hour = CHECKIN_HOURS.find((h) => {
      const late = mins - h * 60;
      return late >= 0 && late < 55 && !done.current.includes(`check-${h}`);
    });

    let event;
    if (meal) {
      event = {
        id: meal.key,
        meal: true,
        text: `My dear, it is ${meal.time}, time for your ${meal.label}. ${meal.reminderText} Please eat well and take your medicine as your doctor told you.`,
      };
    } else if (hour !== undefined) {
      event = { id: `check-${hour}`, text: CHECKINS[CHECKIN_HOURS.indexOf(hour) % CHECKINS.length] };
    } else return;

    setCurrent(event);
    setReply("");
    onActiveChange?.(event.meal ? event.id : null);

    // Marked done only once the voice really starts, so a blocked voice is retried
    speak(event.text, () => {
      if (done.current.includes(event.id)) return;
      done.current.push(event.id);
      try { localStorage.setItem(todayKey(), JSON.stringify(done.current)); } catch {}
      if (document.hidden && window.Notification?.permission === "granted") {
        try { new Notification("Amma is calling you", { body: event.text }); } catch {}
      }
    });
  }, [reminders, speak, onActiveChange]);

  useEffect(() => {
    // Browsers usually block sound until the first touch
    const unlock = () => {
      try { window.Notification?.requestPermission(); } catch {}
      setVoiceOn(true);
      check();
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    document.addEventListener("visibilitychange", check);
    const first = setTimeout(check, 800);
    const timer = setInterval(check, 30000);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      document.removeEventListener("visibilitychange", check);
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [check]);

  const picture = (r, active) => ReminderImageCard && (
    <ReminderImageCard reminderKey={r.key} imageSrc={imageSrc} onImageError={onImageError}
      speedFactor={speedFactor} isActive={active} />
  );
  const meal = current?.meal && reminders.find((r) => r.key === current.id);

  return (
    <section className="rounded-3xl overflow-hidden border border-pink-200 bg-white shadow-xl shadow-pink-200/40">
      <header className="bg-gradient-to-br from-pink-600 to-rose-500 text-white p-5 sm:p-7 flex items-center gap-4">
        <span className={`rounded-full bg-white/20 p-4 ${talking ? "motion-safe:animate-pulse ring-4 ring-white/40" : ""}`}>
          <Volume2 className="w-7 h-7" />
        </span>
        <div>
          <h2 className="text-2xl font-bold">Amma is with you</h2>
          <p className="text-sm">
            {talking ? "Speaking now" : voiceOn ? "I will call you when it is time." : "If you cannot hear me, touch the screen once."}
          </p>
        </div>
      </header>

      <div className="p-5 sm:p-7 space-y-6">
        {current && (
          <div className="bg-pink-50 rounded-2xl p-4 flex items-start gap-4" aria-live="polite">
            {meal && picture(meal, true)}
            <div className="space-y-2">
              <p className="text-base text-pink-950 leading-relaxed">{reply || current.text}</p>
              <button type="button" onClick={() => speak(reply || current.text)}
                className="inline-flex items-center gap-1.5 bg-pink-600 text-white rounded-full px-4 py-2 text-sm font-semibold">
                <Volume2 className="w-4 h-4" /> Hear again
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {reminders.map((r) => {
            const Icon = r.icon;
            const active = current?.id === r.key;
            return (
              <div key={r.key} className={`rounded-2xl p-4 flex flex-col items-center gap-2 text-center ${r.bgSoft} ${active ? "ring-2 ring-pink-600" : ""}`}>
                {picture(r, active)}
                <h3 className="font-bold text-pink-950 flex items-center gap-1.5">
                  {Icon && <Icon className="w-4 h-4 text-pink-600" />} {r.label}
                </h3>
                <p className="text-sm text-pink-800">{r.time}</p>
                {done.current.includes(r.key) && (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                    <Check className="w-3.5 h-3.5" /> Reminded
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="space-y-3">
          <h3 className="font-bold text-pink-950">How are you, my dear?</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ANSWERS.map(([label, advice], i) => {
              const Icon = ICONS[i];
              return (
                <button key={label} type="button"
                  onClick={() => { setCurrent((c) => c || { text: advice }); setReply(advice); speak(advice); }}
                  className="flex items-center gap-2 rounded-xl border border-pink-200 bg-white hover:bg-pink-50 px-3 py-3 text-sm font-semibold text-pink-900">
                  <Icon className="w-5 h-5 text-pink-600" /> {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}