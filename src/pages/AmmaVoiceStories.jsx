import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Volume2, VolumeX, Mic, MicOff, RefreshCw, Loader2, Send, ArrowLeft } from "lucide-react";
import { speakHumanConversational } from "../utils/humanVoiceAssistant";

const CATEGORIES = [["Motivational", "🌟"], ["Freedom Fighters", "🇮🇳"], ["Mythology", "🪔"], ["Chinna Kathalu", "🌿"]];
const LANGUAGES = [["en", "English", "en-IN"], ["te", "తెలుగు", "te-IN"], ["hi", "हिंदी", "hi-IN"]];

// Each entry: [title, summary, script]
const STORIES = {
  Motivational: {
    en: ["The Gentle Sunrise", "Every quiet step forward shapes a bright tomorrow.",
      "Dear daughter and little one, each morning begins softly without hurry. Even when a path feels slow, steady warmth brings light. Breathe gently, trust your strength, and know Amma is right here beside you."],
    te: ["మెల్లని ఉదయపు వెలుగు", "ప్రతి చిన్న అడుగు కూడా అందమైన రేపటిని తీర్చిదిద్దుతుంది.",
      "నా చిన్ని తల్లి, కడుపులో పాపాయి—ప్రతి ఉదయం హడావుడి లేకుండా ప్రశాంతంగా మొదలవుతుంది. నెమ్మదిగా వేసే ప్రతి అడుగు కూడా వెలుగును తెస్తుంది. అమ్మ ఎల్లప్పుడూ నీ తోడుగా ఉంటుంది."],
    hi: ["कोमल भोर की किरण", "हर शांत कदम एक उज्ज्वल कल की नींव रखता है।",
      "प्यारी बेटी और नन्हे शिशु, हर सुबह बिना जल्दबाज़ी के धीरे-धीरे खिलती है। धीमी लेकिन पक्की चाल भी रोशनी लाती है। माँ हर पल आपके साथ हैं।"]
  },
  "Freedom Fighters": {
    en: ["Rani Lakshmibai's Steadfast Heart", "Courage, grace, and devotion to protecting loved ones.",
      "Sweet daughter and little baby, Rani Lakshmibai stood with calm determination and deep care for her people. True bravery is steady love combined with quiet strength. You carry gentle courage within you today."],
    te: ["ఝాన్సీ లక్ష్మీబాయి ధైర్యం", "ఆప్యాయత, ఆత్మవిశ్వాసం మరియు నిబ్బరమైన ధైర్య కథ.",
      "చిన్ని అమ్మాయి, పసిబిడ్డ—ఝాన్సీ లక్ష్మీబాయి ఎంతో నిబ్బరంతో, ప్రేమతో తన ప్రజలను కాపాడారు. నిజమైన ధైర్యం అంటే ప్రశాంతమైన బలం. ఆ ధైర్యం నీలో కూడా ఉంది."],
    hi: ["रानी लक्ष्मीबाई का अडिग साहस", "करुणा, आत्मविश्वास और शांत हिम्मत की प्रेरणा।",
      "प्यारी बेटी और नन्हे बच्चे, रानी लक्ष्मीबाई ने शांत संकल्प और अपार स्नेह से अपने लोगों की रक्षा की। सच्चा साहस कोमल हृदय की ताकत में होता है।"]
  },
  Mythology: {
    en: ["Subhadra and Little Abhimanyu", "A little one listening to warm stories before birth.",
      "Dear mother and little one, long ago in the Mahabharata, gentle tales were spoken while little Abhimanyu listened safely inside. Babies recognize warmth and voices early. Listen softly, little one, Amma's voice loves you."],
    te: ["కడుపులో విన్న అభిమన్యుడు", "పుట్టకముందే ఆప్యాయమైన కథ విన్న చిన్ని బిడ్డ.",
      "నా చిన్ని తల్లి, కడుపులో పాపాయి—మహాభారతంలో చిన్ని అభిమన్యుడు కడుపులోనే ప్రశాంతంగా కథలు విన్నాడు. పసిబిడ్డలు ప్రేమను, స్వరాన్ని ముందే గ్రహిస్తారు. అమ్మ మాట నీకు ఎంతో ఇష్టం."],
    hi: ["गर्भ में सुनता नन्हा अभिमन्यु", "जन्म से पहले स्नेहभरी कथा सुनने वाला शिशु।",
      "प्यारी माँ और नन्हे शिशु, महाभारत में नन्हा अभिमन्यु गर्भ में ही शांत भाव से कथा सुनता था। शिशु जन्म से पहले ही प्यार और स्वर पहचानते हैं।"]
  },
  "Chinna Kathalu": {
    en: ["The Banyan Tree's Cool Shade", "A short soothing story of shelter, warmth, and belonging.",
      "Sweet daughter and little baby, in a peaceful village a wide banyan tree offered cool shade to every tired traveler. Just like that shade, Amma wraps you and your baby in warm care."],
    te: ["చల్లని మర్రి చెట్టు నీడ", "ఆప్యాయత, ఓదార్పు మరియు తోడును తెలిపే చిన్న కథ.",
      "చిన్ని అమ్మాయి, పసిబిడ్డ—ఒక ప్రశాంతమైన ఊరిలో పెద్ద మర్రి చెట్టు అందరికీ చల్లని నీడనిచ్చేది. ఆ నీడలాగే అమ్మ ప్రేమ నిన్ను, నీ బిడ్డను కాపాడుతుంది."],
    hi: ["बरगद की ठंडी छाँव", "अपनापन, सुकून और साथ का एहसास कराने वाली छोटी कहानी।",
      "प्यारी बेटी और नन्हे शिशु, एक शांत गाँव का बरगद सबको ठंडी छाँव देता था। उसी स्नेह की तरह माँ हमेशा आपके साथ हैं।"]
  }
};

const backupStory = (category, langCode) => {
  const [title, summary, script] = STORIES[category][langCode];
  return { category, langCode, title, summary, script };
};

const split = (text) =>
  (text.match(/[^.!?।]+[.!?।]*/g) || [text]).map((s) => s.trim()).filter(Boolean);

const pill = (on) =>
  `px-4 py-2 rounded-full text-sm font-semibold border ${on ? "bg-pink-600 text-white border-pink-600" : "bg-white text-pink-800 border-pink-200"}`;

export default function AmmaVoiceStories({ initialCategory = "Motivational", initialLang = "en", motherName = "" }) {
  const startCategory = STORIES[initialCategory] ? initialCategory : "Motivational";
  const startLang = LANGUAGES.some(([code]) => code === initialLang) ? initialLang : "en";

  const [category, setCategory] = useState(startCategory);
  const [lang, setLang] = useState(startLang);
  const [story, setStory] = useState(() => backupStory(startCategory, startLang));
  const [request, setRequest] = useState("");
  const [listening, setListening] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [active, setActive] = useState(-1);
  const [status, setStatus] = useState("");

  const stopSpeechRef = useRef(null);
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const mounted = useRef(true);

  const stop = () => {
    clearTimeout(timerRef.current);
    stopSpeechRef.current?.();
    stopSpeechRef.current = null;
    setSpeaking(false);
    setActive(-1);
  };

  const speak = (item) => {
    stop();
    const sentences = split(item.script);
    // Highlight one sentence after another
    const pace = (i) => {
      setActive(i);
      if (i < sentences.length - 1)
        timerRef.current = setTimeout(() => pace(i + 1), Math.max(1800, sentences[i].length * 65));
    };
    stopSpeechRef.current = speakHumanConversational({
      text: item.script,
      lang: item.langCode,
      onStart: () => { setSpeaking(true); pace(0); },
      onEnd: () => { clearTimeout(timerRef.current); setSpeaking(false); setActive(-1); }
    });
  };

  const tellStory = async (nextCategory = category, nextLang = lang, custom = request) => {
    if (generating) return;
    setCategory(nextCategory);
    setLang(nextLang);
    stop();
    setGenerating(true);
    setStatus("");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    let next;
    try {
      const res = await fetch("/api/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: nextCategory, lang: nextLang, customRequest: custom.trim(), motherName: motherName.trim() }),
        signal: controller.signal
      });
      if (!res.ok) throw new Error("Story request failed");
      const data = await res.json();
      if (!data?.title || !data?.script) throw new Error("Incomplete story");
      next = {
        category: data.category || nextCategory, langCode: nextLang,
        title: String(data.title), summary: String(data.summary || ""), script: String(data.script)
      };
    } catch {
      next = backupStory(nextCategory, nextLang);
      setStatus("Playing a warm backup story from Amma's collection.");
    }
    clearTimeout(timeout);
    if (!mounted.current) return;
    setGenerating(false);
    setStory(next);
    speak(next);
  };

  const toggleMic = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return setStatus("Voice input isn't supported here. Please type your request.");
    if (listening) return recognitionRef.current?.stop();

    stop();
    const mic = new Recognition();
    mic.lang = LANGUAGES.find(([code]) => code === lang)[2];
    mic.onresult = (event) => {
      const text = event.results[0][0].transcript.trim();
      setRequest(text);
      if (text) tellStory(category, lang, text);
    };
    mic.onerror = () => setStatus("Couldn't catch that. Please try again.");
    mic.onend = () => setListening(false);
    recognitionRef.current = mic;
    try {
      mic.start();
      setListening(true);
      setStatus("");
    } catch {
      setStatus("Microphone couldn't start. Check mic permission.");
    }
  };

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timerRef.current);
      stopSpeechRef.current?.();
      recognitionRef.current?.abort();
    };
  }, []);

  const sentences = split(story.script);
  const frame = `rounded-3xl overflow-hidden border-4 border-white ${speaking ? "ring-4 ring-pink-400 shadow-2xl" : "shadow-lg"}`;

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-100 via-white to-purple-100 p-4">
      <div className="max-w-5xl mx-auto space-y-5">
        <Link to="/home" className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 text-sm font-bold text-purple-800 shadow-sm">
          <ArrowLeft size={16} /> Home
        </Link>

        {/* Banner */}
        <header className="grid md:grid-cols-2 items-center gap-5 p-5 sm:p-8 rounded-[32px] bg-gradient-to-br from-purple-900 via-purple-700 to-pink-500 text-white shadow-xl">
          <div className="text-center md:text-left">
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-snug">బామ్మ కథలు ❤️</h1>
            <p className="mt-3 text-lg">రా అమ్మా, ఒక మంచి కథ చెప్తాను.</p>
            <p className="mt-2 text-sm text-pink-100">Stories for {motherName ? `${motherName} & Little One` : "You & Little One"}</p>
            <button onClick={() => (speaking ? stop() : speak(story))}
              className="mt-5 inline-flex items-center gap-2 bg-white text-purple-800 rounded-full px-6 py-3 font-bold shadow-lg">
              {speaking ? <VolumeX size={20} /> : <Volume2 size={20} />}
              {speaking ? "Stop" : "Listen with Baby"}
            </button>
          </div>
          <div className={frame}>
            <img src="/images/home/story.jpeg" alt="Grandmother telling a story to her pregnant granddaughter" className="w-full" />
          </div>
        </header>

        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map(([code, label]) => (
            <button key={code} onClick={() => tellStory(category, code)} disabled={generating} className={pill(lang === code)}>{label}</button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(([name, emoji]) => (
            <button key={name} onClick={() => tellStory(name)} disabled={generating} className={pill(category === name)}>{emoji} {name}</button>
          ))}
        </div>

        {/* Story player */}
        <section className="grid md:grid-cols-2 gap-5 bg-white rounded-3xl p-5 shadow-sm border border-pink-200">
          <div className={`${frame} self-start`}>
            <img src="/images/home/sleep.jpeg" alt="Pregnant mother resting while grandmother reads bedtime stories" className="w-full" />
          </div>
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase text-pink-600">{story.category}</p>
            <h2 className="text-xl font-extrabold text-purple-950">{story.title}</h2>
            <p className="text-sm text-gray-500">{story.summary}</p>
            <p className="leading-loose text-purple-950">
              {sentences.map((sentence, i) => (
                <span key={i} className={i === active ? "bg-pink-200 rounded font-semibold" : ""}>{sentence} </span>
              ))}
            </p>
            <button onClick={() => tellStory()} disabled={generating}
              className="inline-flex items-center gap-2 bg-pink-100 text-pink-800 rounded-full px-5 py-2 text-sm font-bold disabled:opacity-60">
              {generating ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />} New Story
            </button>
          </div>
        </section>

        {/* Ask for a story */}
        <form onSubmit={(e) => { e.preventDefault(); tellStory(); }} className="bg-white rounded-3xl p-5 shadow-sm space-y-3">
          <label htmlFor="ask" className="font-bold text-purple-950">Speak or type the story you want</label>
          <input id="ask" value={request} onChange={(e) => setRequest(e.target.value)}
            placeholder="e.g., a calming story about patience"
            className="w-full border border-pink-200 rounded-xl p-3" />
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={toggleMic} className="flex items-center gap-2 bg-pink-100 text-pink-800 rounded-full px-5 py-3 text-sm font-bold">
              {listening ? <MicOff size={18} /> : <Mic size={18} />} {listening ? "Stop Mic" : "Speak"}
            </button>
            <button disabled={generating} className="flex items-center gap-2 bg-pink-600 text-white rounded-full px-5 py-3 text-sm font-bold disabled:opacity-60">
              <Send size={18} /> {generating ? "Creating..." : "Tell Story"}
            </button>
          </div>
          {status && <p role="status" className="text-sm text-purple-800">{status}</p>}
        </form>
      </div>
    </main>
  );
}