/**
 * Amma story generator: backend route (Node 18+ and Express).
 *
 * Setup:
 *   npm i express
 *   export ANTHROPIC_API_KEY=your-key        (never put this key in React code)
 *   optional: export STORY_MODEL=claude-sonnet-4-5
 *
 * Use it in your server:
 *   const express = require("express");
 *   const app = express();
 *   app.set("trust proxy", true);
 *   app.use(express.json({ limit: "10kb" }));
 *   app.use("/api/generate-story", require("./generate-story-server"));
 *   app.listen(3001);
 *
 * Dev proxy so the React app can call "/api/generate-story":
 *   Vite: server.proxy = { "/api": "http://localhost:3001" } in vite.config.js
 *   CRA : "proxy": "http://localhost:3001" in package.json
 */

const express = require("express");
const router = express.Router();

const API_KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.STORY_MODEL || "claude-sonnet-4-5";

const CATEGORIES = [
  "Mythology",
  "Pride Leaders",
  "Chinna Kathalu",
  "Moral Stories",
  "Motivational",
];

const LANGS = {
  en: { name: "English", script: null },
  te: { name: "Telugu, written in Telugu script", script: /[\u0C00-\u0C7F]/ },
  hi: { name: "Hindi, written in Devanagari script", script: /[\u0900-\u097F]/ },
};

const CATEGORY_BRIEFS = {
  Mythology:
    "A gentle story from Indian mythology (Ramayana, Mahabharata, Puranas), for example Abhimanyu, Prahlada, Krishna, Hanuman, Ganesha, Sita or Savitri. Stay faithful to tradition, avoid battle gore, and focus on love, devotion, courage, or a baby listening in the womb.",
  "Pride Leaders":
    "A short inspiring story about a real, widely admired leader or pioneer, especially women, from India or the world. Use only well-documented facts. Never invent quotes, dates or statistics; if unsure of a detail, stay general.",
  "Chinna Kathalu":
    "A tiny original village-style bedtime tale with nature, birds, animals, rivers or trees. Simple, soothing and sweet.",
  "Moral Stories":
    "A short original fable with a gentle moral about kindness, patience, gratitude, honesty or sharing.",
  Motivational:
    "A short inspiring story about courage, perseverance, hope or self-belief, told so an expectant mother feels strong and supported.",
};

const SYSTEM_PROMPT = `You are Amma, a warm, grandmother-like storyteller. You write short bonding stories that a mother-to-be listens to together with her unborn baby.

Rules:
- Speak directly and lovingly to the mother ("my dear daughter") and the little one inside her.
- Calm, soothing, gentle. Nothing frightening, violent, or sad. Never give medical advice.
- 4 to 6 short sentences, about 60 to 100 words, so it takes under a minute to read aloud.
- Include a reassurance that she is never alone.
- Write only in the requested language and script. No transliteration, no mixing languages.
- Plain sentences ending in . ? ! or । with no emojis, no markdown, no lists.
- Reply with ONLY a JSON object: {"title": "...", "summary": "...", "script": "..."}
  title: under 8 words. summary: one short line. script: the story.`;

const dailyCache = new Map(); // "date|category|lang" -> story
const recentDaily = new Map(); // "category|lang" -> recent titles
const hits = new Map(); // ip -> timestamps (rate limit for non-daily)

function rateLimited(ip) {
  const now = Date.now();
  const key = ip || "unknown";
  const recent = (hits.get(key) || []).filter((t) => now - t < 3600000);
  recent.push(now);
  hits.set(key, recent);

  // Prevent unbounded memory growth from stale IP entries
  if (hits.size > 1000) {
    for (const [storedIp, timestamps] of hits.entries()) {
      const valid = timestamps.filter((t) => now - t < 3600000);
      if (valid.length === 0) {
        hits.delete(storedIp);
      } else {
        hits.set(storedIp, valid);
      }
    }
  }

  return recent.length > 20; // 20 fresh stories per hour per IP
}

function parseStory(text) {
  const cleaned = text.replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON in reply");
  const obj = JSON.parse(cleaned.slice(start, end + 1));
  const title = String(obj.title || "").trim();
  const summary = String(obj.summary || "").trim();
  const script = String(obj.script || "").trim();
  if (!title || !script) throw new Error("Missing fields");
  if (script.length < 60 || script.length > 1500) throw new Error("Bad length");
  return { title, summary, script };
}

async function askModel({ category, lang, topic = "", avoidTitles = [] }) {
  const avoid = avoidTitles.length
    ? `\nDo not repeat or closely resemble these earlier titles: ${avoidTitles.join("; ")}.`
    : "";
  const topicLine = topic
    ? `\nThe mother specifically asked for a story related to: "${topic}". Weave this gently into the story while keeping it soothing, accurate, and safe.`
    : "";
  const userPrompt = `Language: ${LANGS[lang].name}.
Category: ${category}. ${CATEGORY_BRIEFS[category]}${topicLine}${avoid}
Write one new story now.`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 900,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    }),
  });

  if (!res.ok) throw new Error(`AI API ${res.status}`);
  const data = await res.json();
  const text = (data.content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");

  const story = parseStory(text);
  const needsScript = LANGS[lang].script;
  if (
    needsScript &&
    (!needsScript.test(story.script) || !needsScript.test(story.title))
  ) {
    throw new Error("Wrong language script");
  }

  return story;
}

async function generate(args) {
  try {
    return await askModel(args);
  } catch {
    return askModel(args); // one retry for a malformed reply
  }
}

router.post("/", async (req, res) => {
  try {
    if (!API_KEY) {
      return res.status(500).json({ error: "Server is missing ANTHROPIC_API_KEY" });
    }

    const { category, lang, daily, dateKey } = req.body || {};
    if (!CATEGORIES.includes(category) || !LANGS[lang]) {
      return res.status(400).json({ error: "Invalid category or language" });
    }

    const topic = String(req.body?.topic || "")
      .replace(/[\r\n]+/g, " ")
      .trim()
      .slice(0, 140);

    const avoidTitles = (
      Array.isArray(req.body.avoidTitles) ? req.body.avoidTitles : []
    )
      .slice(0, 15)
      .map((t) => String(t).slice(0, 120));

    // Daily story: generated once per day, shared by everyone
    if (daily) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateKey))) {
        return res.status(400).json({ error: "Invalid dateKey" });
      }
      const key = `${dateKey}|${category}|${lang}`;
      if (dailyCache.has(key)) return res.json(dailyCache.get(key));

      const recentKey = `${category}|${lang}`;
      const story = await generate({
        category,
        lang,
        avoidTitles: recentDaily.get(recentKey) || [],
      });
      dailyCache.set(key, story);
      recentDaily.set(
        recentKey,
        [story.title, ...(recentDaily.get(recentKey) || [])].slice(0, 14)
      );
      if (dailyCache.size > 200) {
        dailyCache.delete(dailyCache.keys().next().value);
      }
      return res.json(story);
    }

    // On-demand story: always fresh, rate-limited
    if (rateLimited(req.ip)) {
      return res
        .status(429)
        .json({ error: "Too many new stories. Please try again later." });
    }

    return res.json(await generate({ category, lang, topic, avoidTitles }));
  } catch (err) {
    console.error("generate-story failed:", err.message);
    return res.status(502).json({ error: "Could not create a story right now" });
  }
});

module.exports = router;