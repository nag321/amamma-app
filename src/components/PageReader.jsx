// Put in src/components/
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { speakHumanConversational } from "../utils/humanVoiceAssistant";

// These pages already have their own voice
const SKIP = ["/login", "/register", "/welcome", "/diet-plan", "/vitals", "/amma-voice-stories"];

const languageOf = (text) =>
  /[\u0C00-\u0C7F]/.test(text) ? "te" : /[\u0900-\u097F]/.test(text) ? "hi" : "en";

function pageText() {
  return [...document.querySelectorAll("#root h1, #root h2, #root h3, #root p, #root li")]
    .filter((el) => el.offsetParent && !el.closest("nav, form, [data-no-read]"))
    .map((el) => el.innerText.replace(/\p{Extended_Pictographic}|\uFE0F/gu, "").trim())
    .filter(Boolean)
    .slice(0, 12) // first 12 lines only
    .map((line) => (/[.!?।]$/.test(line) ? line : `${line}.`));
}

export default function PageReader() {
  const { pathname } = useLocation();
  const [on, setOn] = useState(() => localStorage.getItem("amma_page_reader") !== "off");
  const skipped = SKIP.includes(pathname.toLowerCase());

  useEffect(() => {
    if (!on || skipped) return;
    let stop = () => {};
    let cancelled = false;

    const speakLine = (lines, i) => {
      if (cancelled || i >= lines.length) return;
      const lang = languageOf(lines[i]);
      stop = speakHumanConversational({
        text: lines[i],
        lang,
        extra: { language: lang },
        onEnd: () => speakLine(lines, i + 1),
      });
    };

    // wait for the page data to load
    const timer = setTimeout(() => speakLine(pageText(), 0), 1500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      stop();
    };
  }, [pathname, on, skipped]);

  if (skipped) return null;

  const toggle = () => {
    localStorage.setItem("amma_page_reader", on ? "off" : "on");
    setOn(!on);
  };

  return (
    <button onClick={toggle}
      className="fixed right-4 bottom-24 z-50 bg-pink-600 text-white rounded-full px-4 py-3 font-bold shadow-xl">
      {on ? "🔊 ఆపు" : "🔇 వినండి"}
    </button>
  );
}