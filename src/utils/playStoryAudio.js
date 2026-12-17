let activeSessionId = 0;

const LOCALE_PREFIXES = {
  te: ["te-IN", "te"],
  hi: ["hi-IN", "hi"],
  en: ["en-IN", "en-GB", "en-US", "en"],
};

const FEMALE_HINTS = ["female", "woman", "google", "natural", "neural", "heera", "shruti", "swara", "lekha", "priya", "veena"];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function stopStoryAudio() {
  activeSessionId += 1;
  try {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore
  }
}

function loadVoices(timeoutMs = 1500) {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve([]);
      return;
    }
    const synth = window.speechSynthesis;
    const first = synth.getVoices();
    if (first && first.length > 0) {
      resolve(first);
      return;
    }

    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearInterval(poll);
      synth.removeEventListener("voiceschanged", check);
      resolve(synth.getVoices() || []);
    };
    const check = () => {
      const v = synth.getVoices();
      if (v && v.length > 0) done();
    };
    const timer = setTimeout(done, timeoutMs);
    const poll = setInterval(check, 150); // some Android browsers never fire voiceschanged
    synth.addEventListener("voiceschanged", check);
  });
}

// Returns ONLY a voice that matches the language (never an English voice for Telugu)
function pickVoiceForLang(voices, lang) {
  const tags = (LOCALE_PREFIXES[lang] || LOCALE_PREFIXES.en).map((t) => t.toLowerCase());
  const matches = voices.filter((v) => {
    const l = String(v.lang || "").toLowerCase().replace("_", "-");
    return tags.some((t) => l.startsWith(t));
  });
  if (!matches.length) return null;

  const score = (v) => {
    const hay = `${v.name || ""} ${v.voiceURI || ""}`.toLowerCase();
    let s = 0;
    if (String(v.lang).toLowerCase().includes("-in")) s += 5;
    FEMALE_HINTS.forEach((h) => { if (hay.includes(h)) s += 3; });
    if (/\b(male|ravi|prabhu|david|mark|rishi)\b/.test(hay) && !hay.includes("female")) s -= 10;
    return s;
  };
  return matches.sort((a, b) => score(b) - score(a))[0];
}

function speakSentenceOnce(sentence, lang, voice, sessionId) {
  return new Promise((resolve) => {
    if (sessionId !== activeSessionId) return resolve(false);
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return resolve(false);

    const synth = window.speechSynthesis;
    try {
      if (synth.paused) synth.resume();
    } catch {
      // Ignore
    }

    const utter = new SpeechSynthesisUtterance(sentence);
    utter.lang = voice?.lang || LOCALE_PREFIXES[lang]?.[0] || "en-IN";
    if (voice) utter.voice = voice;
    utter.rate = 0.88;
    utter.pitch = 1.08;
    utter.volume = 1;

    let finished = false;
    let started = false;
    let startGuard;
    let endGuard;

    const finish = (ok) => {
      if (finished) return;
      finished = true;
      clearTimeout(startGuard);
      clearTimeout(endGuard);
      resolve(ok);
    };

    // never started -> cancel so it can't speak late and overlap the next sentence
    startGuard = setTimeout(() => {
      if (!started) {
        try { synth.cancel(); } catch { /* Ignore */ }
        finish(false);
      }
    }, 3500);

    endGuard = setTimeout(() => finish(started), Math.max(6000, sentence.length * 130 + 3000));

    utter.onstart = () => {
      started = true;
      clearTimeout(startGuard);
    };
    utter.onend = () => finish(true);
    utter.onerror = () => finish(false);

    try {
      synth.speak(utter);
    } catch {
      finish(false);
    }
  });
}

/**
 * handlers: onStart, onSentenceChange(i), onEnd, onNoVoice(lang)
 * Returns a cancel function.
 */
export function startStoryVoicePlayback(sentences, lang = "te", handlers = {}) {
  stopStoryAudio(); // cancel anything playing
  const sessionId = ++activeSessionId;
  const alive = () => sessionId === activeSessionId;

  (async () => {
    const clean = (sentences || []).map((s) => String(s || "").trim()).filter(Boolean);
    if (!clean.length) {
      handlers.onEnd?.();
      return;
    }

    await wait(250); // Chrome drops speak() right after cancel()
    if (!alive()) return;

    const voices = await loadVoices(1500);
    if (!alive()) return;

    const voice = pickVoiceForLang(voices, lang);
    if (!voice && lang !== "en") handlers.onNoVoice?.(lang);

    handlers.onStart?.();

    for (let i = 0; i < clean.length; i += 1) {
      if (!alive()) return;
      handlers.onSentenceChange?.(i);
      await speakSentenceOnce(clean[i], lang, voice, sessionId);
      if (alive()) await wait(180); // small breath between sentences
    }

    if (alive()) handlers.onEnd?.();
  })();

  return () => {
    if (alive()) stopStoryAudio();
  };
}