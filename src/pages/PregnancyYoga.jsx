import React, { useEffect, useState } from "react";
import {
  Heart, Play, Pause, Clock, CheckCircle, Flower2, Wind,
  Sparkles, ShieldCheck, ArrowLeft, Leaf, Activity
} from "lucide-react";
import { Link } from "react-router-dom";
import { getYogaSessions, saveYogaSession } from "../services/api";

// Images are in frontend/public/images/

function getPhone() {
  const saved = localStorage.getItem("amamma_phone");
  if (saved) return saved;
  try {
    const profile = JSON.parse(localStorage.getItem("amma_user_profile"));
    return profile?.fullMotherPhone || "";
  } catch {
    return "";
  }
}

const yogaPoses = [
  {
    id: "breathing",
    name: "Deep Breathing",
    telugu: "శ్వాస వ్యాయామం",
    duration: "3 minutes",
    category: "Relaxation",
    image: "/images/breathing.png",
    description: "Practice gentle and natural breathing in a comfortable seated position.",
    instructions: [
      "Sit comfortably with back support.",
      "Relax your shoulders.",
      "Breathe in gently through your nose.",
      "Breathe out slowly without forcing.",
      "Continue at a comfortable pace."
    ],
    benefit: "Promotes relaxation and mindful breathing.",
    icon: Wind
  },
  {
    id: "butterfly",
    name: "Butterfly Pose",
    telugu: "బద్ధ కోణాసనం",
    duration: "2 minutes",
    category: "Gentle Yoga",
    image: "/images/butterfly-pose.png",
    description: "A gentle seated stretch with the soles of the feet together.",
    instructions: [
      "Sit on a comfortable yoga mat.",
      "Bring the soles of your feet together.",
      "Keep your back comfortably upright.",
      "Allow your knees to relax naturally.",
      "Avoid pushing or bouncing your knees."
    ],
    benefit: "Provides gentle hip mobility.",
    icon: Flower2
  },
  {
    id: "cat-cow",
    name: "Supported Cat-Cow",
    telugu: "మార్జారాసనం",
    duration: "2 minutes",
    category: "Gentle Movement",
    image: "/images/cat-cow-pose.png",
    description: "A gentle movement to improve body awareness and spinal mobility.",
    instructions: [
      "Start on your hands and knees with support.",
      "Keep your hands comfortably under your shoulders.",
      "Gently round your back.",
      "Return to a comfortable neutral position.",
      "Move slowly without pain."
    ],
    benefit: "Encourages gentle spinal mobility.",
    icon: Activity
  },
  {
    id: "meditation",
    name: "Pregnancy Meditation",
    telugu: "ధ్యానం",
    duration: "5 minutes",
    category: "Mindfulness",
    image: "/images/meditation.png",
    description: "Enjoy a peaceful moment with gentle breathing and relaxation.",
    instructions: [
      "Sit in a comfortable supported position.",
      "Relax your face and shoulders.",
      "Close your eyes if comfortable.",
      "Focus on natural breathing.",
      "Allow yourself to relax."
    ],
    benefit: "Supports emotional wellbeing and relaxation.",
    icon: Heart
  },
  {
    id: "relaxation",
    name: "Rest and Relaxation",
    telugu: "విశ్రాంతి",
    duration: "5 minutes",
    category: "Rest",
    image: "/images/home/sleep.jpeg",
    description: "Take a comfortable rest with pillows supporting your body.",
    instructions: [
      "Choose a comfortable resting position, preferably on your side.",
      "Use pillows for support.",
      "Relax your arms and shoulders.",
      "Breathe naturally.",
      "Rest without straining."
    ],
    benefit: "Encourages comfortable rest.",
    icon: Leaf
  }
];

const wellness = [
  { title: "Mindful Breathing", text: "Enjoy gentle, natural breathing.", icon: Wind },
  { title: "Gentle Movement", text: "Choose comfortable movements.", icon: Flower2 },
  { title: "Relaxation", text: "Make time for rest and comfort.", icon: Heart }
];

export default function PregnancyYoga() {
  const [selectedPose, setSelectedPose] = useState(yogaPoses[0]);
  const [completed, setCompleted] = useState([]);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const phone = getPhone();

  useEffect(() => {
    if (!phone) return;
    getYogaSessions(phone)
      .then((data) => {
        const sessions = Array.isArray(data.sessions) ? data.sessions : [];
        setCompleted([...new Set(sessions.map((s) => s.pose_id))]);
      })
      .catch(() => setError("Unable to load your yoga history."));
  }, [phone]);

  // Count down while playing
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    if (seconds === 0) setPlaying(false);
  }, [seconds]);

  const choosePose = (pose) => {
    setSelectedPose(pose);
    setPlaying(false);
    setSeconds(0);
    setError("");
    setSuccess("");
  };

  const toggleTimer = () => {
    if (!playing && seconds === 0) setSeconds(parseInt(selectedPose.duration, 10) * 60);
    setPlaying(!playing);
  };

  const completeSession = async () => {
    if (completed.includes(selectedPose.id)) return;
    if (!phone) {
      setError("Please register your phone number first.");
      return;
    }
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await saveYogaSession({
        phone,
        pose_id: selectedPose.id,
        duration: selectedPose.duration
      });
      setCompleted((previous) => [...previous, selectedPose.id]);
      setSuccess("Your session has been saved successfully ❤️");
      setPlaying(false);
    } catch (err) {
      setError(err.message || "Unable to save your session.");
    } finally {
      setLoading(false);
    }
  };

  const done = yogaPoses.filter((p) => completed.includes(p.id)).length;
  const progress = Math.round((done / yogaPoses.length) * 100);
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-pink-100">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link to="/home" aria-label="Back to home" className="p-2 bg-pink-100 text-pink-600 rounded-xl">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-lg font-extrabold text-purple-950">Amamma Yoga Care</h1>
            <p className="text-xs text-pink-600">Your motherhood wellness journey ❤️</p>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-8">
        {/* Hero */}
        <section className="rounded-[32px] shadow-xl bg-gradient-to-br from-purple-900 via-purple-700 to-pink-500">
          <div className="grid md:grid-cols-2 gap-6 items-center p-7 sm:p-10">
            <div className="text-white">
              <span className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-2 text-xs font-semibold">
                <Sparkles size={15} /> Amma Pregnancy Wellness
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold mt-5 leading-tight">
                Relax Your Body,<br />Calm Your Mind 🌸
              </h2>
              <p className="text-sm text-white/90 mt-4 max-w-md leading-relaxed">
                Discover gentle movement, peaceful breathing and relaxing
                moments during your beautiful motherhood journey.
              </p>
              <button
                onClick={() =>
                  document.getElementById("yoga-activities")?.scrollIntoView({ behavior: "smooth" })
                }
                className="mt-6 bg-white text-purple-800 px-6 py-3 rounded-full font-bold text-sm shadow-lg hover:scale-105 transition"
              >
                Explore Yoga Activities
              </button>
            </div>
            <img
              src="/images/home/yoga.jpeg"
              alt="Amma doing gentle yoga with her pregnant daughter"
              className="w-full max-w-sm mx-auto rounded-3xl border-4 border-white/40 shadow-2xl"
            />
          </div>
        </section>

        {/* Progress */}
        <section className="bg-white rounded-3xl p-6 border border-pink-100 shadow-sm">
          <div className="flex justify-between items-center">
            <h2 className="font-extrabold text-purple-950 text-lg">Your Wellness Progress</h2>
            <span className="text-xl font-extrabold text-pink-600">{progress}%</span>
          </div>
          <div className="w-full bg-pink-100 h-3 rounded-full mt-4 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-pink-500 to-purple-600 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-3">
            {done} of {yogaPoses.length} activities completed
          </p>
        </section>

        {/* Activities */}
        <section id="yoga-activities" className="scroll-mt-20">
          <h2 className="text-2xl font-extrabold text-purple-950">Gentle Yoga Activities 🌷</h2>
          <p className="text-sm text-gray-500 mt-1 mb-5">Select an activity to see its instructions.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {yogaPoses.map((pose) => {
              const Icon = pose.icon;
              const active = selectedPose.id === pose.id;
              return (
                <button
                  key={pose.id}
                  onClick={() => choosePose(pose)}
                  className={`group overflow-hidden rounded-3xl bg-white border text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${
                    active ? "border-pink-500 ring-4 ring-pink-200" : "border-pink-100"
                  }`}
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={pose.image}
                      alt={pose.name}
                      loading="lazy"
                      className="w-full aspect-square object-cover group-hover:scale-110 transition duration-700"
                    />
                    {completed.includes(pose.id) && (
                      <span className="absolute top-2 right-2 bg-green-500 text-white p-1.5 rounded-full">
                        <CheckCircle size={16} />
                      </span>
                    )}
                    <span className="absolute bottom-2 left-2 bg-white/90 text-purple-800 rounded-full p-2">
                      <Icon size={17} />
                    </span>
                  </div>
                  <div className="p-3">
                    <h3 className="font-bold text-purple-950 text-sm">{pose.name}</h3>
                    <p className="text-xs text-pink-600 mt-1">{pose.telugu}</p>
                    <p className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                      <Clock size={13} /> {pose.duration}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected activity */}
        <section className="bg-white rounded-[32px] overflow-hidden shadow-lg border border-pink-100 grid lg:grid-cols-2">
          <div className="flex flex-col items-center justify-center gap-4 p-6 bg-gradient-to-br from-pink-100 to-purple-100">
            <img
              src={selectedPose.image}
              alt={selectedPose.name}
              className="w-full max-w-md aspect-square object-cover rounded-[32px] border-4 border-white shadow-xl"
            />
            <span className="bg-white rounded-full px-4 py-2 text-sm font-bold text-purple-900">
              {selectedPose.category}
            </span>
          </div>

          <div className="p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold text-purple-950">{selectedPose.name}</h2>
            <p className="text-pink-600 text-sm mt-1">{selectedPose.telugu}</p>
            <p className="text-gray-600 text-sm mt-4">{selectedPose.description}</p>

            <ol className="bg-pink-50 rounded-2xl p-5 mt-5 space-y-3">
              {selectedPose.instructions.map((step, i) => (
                <li key={step} className="flex gap-3 items-center text-sm text-gray-700">
                  <span className="w-7 h-7 shrink-0 bg-pink-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>

            <p className="bg-purple-50 rounded-2xl p-4 mt-4 text-sm text-purple-900">
              <strong>Wellness benefit:</strong> {selectedPose.benefit}
            </p>

            <div className="flex gap-3 flex-wrap items-center mt-6">
              <button
                onClick={toggleTimer}
                className="flex items-center gap-2 bg-purple-600 text-white px-5 py-3 rounded-xl font-bold text-sm"
              >
                {playing ? <Pause size={17} /> : <Play size={17} />}
                {playing ? "Pause" : "Start"}
              </button>
              <button
                onClick={completeSession}
                disabled={loading || completed.includes(selectedPose.id)}
                className="flex items-center gap-2 bg-pink-600 text-white px-5 py-3 rounded-xl font-bold text-sm disabled:opacity-50"
              >
                <CheckCircle size={17} />
                {loading ? "Saving..." : completed.includes(selectedPose.id) ? "Completed" : "Complete"}
              </button>
              {seconds > 0 && (
                <span className="text-2xl font-extrabold text-purple-900 tabular-nums">{clock}</span>
              )}
            </div>

            {error && <p className="text-sm text-red-600 mt-4">{error}</p>}
            {success && <p className="text-sm text-green-600 mt-4">{success}</p>}
          </div>
        </section>

        {/* Daily wellness */}
        <section className="grid sm:grid-cols-3 gap-4">
          {wellness.map(({ title, text, icon: Icon }) => (
            <div key={title} className="bg-white p-5 rounded-3xl border border-pink-100 shadow-sm">
              <Icon className="text-pink-500" size={27} />
              <h3 className="font-bold text-purple-950 mt-3">{title}</h3>
              <p className="text-xs text-gray-500 mt-2">{text}</p>
            </div>
          ))}
        </section>

        {/* Safety */}
        <section className="bg-purple-50 border border-purple-100 rounded-3xl p-5 flex gap-3">
          <ShieldCheck className="text-purple-600 shrink-0" size={25} />
          <div>
            <h3 className="font-bold text-purple-950">Pregnancy Safety Reminder</h3>
            <p className="text-xs text-gray-600 mt-2 leading-relaxed">
              Consult your obstetric healthcare professional before beginning
              prenatal yoga. Exercises must be appropriate for your pregnancy
              and health. Avoid painful or uncomfortable movements, breath
              holding and overheating. Stop if you feel dizzy, breathless or
              unwell. Do not practise any pose that your clinician advises against.
            </p>
          </div>
        </section>

        <footer className="text-center py-5 text-sm font-semibold text-purple-900">
          Made with Love for Amma ❤️
        </footer>
      </div>
    </main>
  );
}