const ALPHABET_REGEX = /^[A-Za-z\s]+$/;
const DIGITS_ONLY_REGEX = /^\d{7,15}$/;
const SUPPORTED_LANGUAGES = ["te", "hi", "en"];

const STORY_CATEGORIES = [
  "Mythology",
  "Pride Leaders",
  "Freedom Fighters",
  "Chinna Kathalu",
  "Moral Stories",
  "Motivational",
];

const STORY_LANGS = {
  en: { name: "English", script: null },
  te: { name: "Telugu, written in Telugu script", script: /[\u0C00-\u0C7F]/ },
  hi: { name: "Hindi, written in Devanagari script", script: /[\u0900-\u097F]/ },
};

const CATEGORY_BRIEFS = {
  Mythology:
    "A gentle story from Indian mythology (Ramayana, Mahabharata, Puranas), for example Abhimanyu, Prahlada, Krishna, Hanuman, Ganesha, Sita or Savitri. Stay faithful to tradition, avoid battle gore, and focus on love, devotion, courage, or a baby listening in the womb.",
  "Pride Leaders":
    "A short inspiring story about a real, widely admired leader or pioneer, especially women, from India or the world. Use only well-documented facts. Never invent quotes, dates or statistics; if unsure of a detail, stay general.",
  "Freedom Fighters":
    "A short inspiring story about a real freedom fighter or courage icon, especially women leaders, with gentle warmth and well-documented facts. Never invent quotes, dates or statistics.",
  "Chinna Kathalu":
    "A tiny original village-style bedtime tale with nature, birds, animals, rivers or trees. Simple, soothing and sweet.",
  "Moral Stories":
    "A short original fable with a gentle moral about kindness, patience, gratitude, honesty or sharing.",
  Motivational:
    "A short inspiring story about courage, perseverance, hope or self-belief, told so an expectant mother feels strong and supported.",
};

const STORY_SYSTEM_PROMPT = `You are Amma, a warm, grandmother-like storyteller. You write short bonding stories that a mother-to-be listens to together with her unborn baby.

Rules:
- Speak directly and lovingly to the mother ("my dear daughter") and the little one inside her.
- Calm, soothing, gentle. Nothing frightening, violent, or sad. Never give medical advice.
- 4 to 6 short sentences, about 60 to 100 words, so it takes under a minute to read aloud.
- Include a reassurance that she is never alone.
- Write only in the requested language and script. No transliteration, no mixing languages.
- Plain sentences ending in . ? ! or । with no emojis, no markdown, no lists.
- Reply with ONLY a JSON object: {"title": "...", "summary": "...", "script": "..."}
  title: under 8 words. summary: one short line. script: the story.`;

const dailyStoryCache = new Map();
const recentDailyTitles = new Map();
const storyHits = new Map();

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

function isStoryRateLimited(ip) {
  const now = Date.now();
  const key = ip || "unknown";
  const recent = (storyHits.get(key) || []).filter((t) => now - t < 3600000);
  recent.push(now);
  storyHits.set(key, recent);

  if (storyHits.size > 1000) {
    for (const [storedIp, timestamps] of storyHits.entries()) {
      const valid = timestamps.filter((t) => now - t < 3600000);
      if (valid.length === 0) storyHits.delete(storedIp);
      else storyHits.set(storedIp, valid);
    }
  }

  return recent.length > 20;
}

function parseStoryPayload(text) {
  const cleaned = String(text || "")
    .replace(/```json|```/gi, "")
    .trim();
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

async function askGeminiForStory({ apiKey, model, category, lang, topic = "", avoidTitles = [] }) {
  const avoid = avoidTitles.length
    ? `\nDo not repeat or closely resemble these earlier titles: ${avoidTitles.join("; ")}.`
    : "";
  const topicLine = topic
    ? `\nThe mother specifically asked for a story related to: "${topic}". Weave this gently into the story while keeping it soothing, accurate, and safe.`
    : "";
  const userPrompt = `Language: ${STORY_LANGS[lang].name}.
Category: ${category}. ${CATEGORY_BRIEFS[category]}${topicLine}${avoid}
Write one new story now.`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: STORY_SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: { maxOutputTokens: 900 },
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!res.ok) throw new Error(`Gemini API ${res.status}`);
  const data = await res.json();
  const parts = data.candidates?.[0]?.content?.parts || [];
  const rawText = parts.map((p) => p.text || "").join("");

  const story = parseStoryPayload(rawText);
  const needsScript = STORY_LANGS[lang].script;
  if (
    needsScript &&
    (!needsScript.test(story.script) || !needsScript.test(story.title))
  ) {
    throw new Error("Wrong language script");
  }

  return story;
}

async function generateStoryWithRetry(args) {
  try {
    return await askGeminiForStory(args);
  } catch (err) {
    const msg = String(err?.message || "");
    const retryable =
      msg.includes("No JSON") ||
      msg.includes("Missing fields") ||
      msg.includes("Bad length") ||
      msg.includes("Wrong language script") ||
      err?.name === "SyntaxError";
    if (!retryable) throw err;
    return askGeminiForStory(args);
  }
}

async function handleGenerateStory(request, env) {
  const apiKey = env?.GEMINI_API_KEY;
  const model = env?.STORY_MODEL || "gemini-3.5-flash-lite";

  if (!apiKey) {
    return jsonResponse({ error: "Worker is missing GEMINI_API_KEY" }, 500);
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }

  const { category, lang, daily, dateKey } = body || {};
  if (!STORY_CATEGORIES.includes(category) || !STORY_LANGS[lang]) {
    return jsonResponse({ error: "Invalid category or language" }, 400);
  }

  const topic = String(body?.topic || body?.customRequest || "")
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, 140);

  const avoidTitles = (
    Array.isArray(body?.avoidTitles) ? body.avoidTitles : []
  )
    .slice(0, 15)
    .map((t) => String(t).slice(0, 120));

  if (daily) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateKey))) {
      return jsonResponse({ error: "Invalid dateKey" }, 400);
    }
    const cacheKey = `${dateKey}|${category}|${lang}|${model}`;
    if (dailyStoryCache.has(cacheKey)) {
      return jsonResponse(dailyStoryCache.get(cacheKey), 200);
    }

    const recentKey = `${category}|${lang}`;
    const story = await generateStoryWithRetry({
      apiKey,
      model,
      category,
      lang,
      avoidTitles: recentDailyTitles.get(recentKey) || [],
    });
    dailyStoryCache.set(cacheKey, story);
    recentDailyTitles.set(
      recentKey,
      [story.title, ...(recentDailyTitles.get(recentKey) || [])].slice(0, 14)
    );
    if (dailyStoryCache.size > 200) {
      dailyStoryCache.delete(dailyStoryCache.keys().next().value);
    }
    return jsonResponse(story, 200);
  }

  const clientIp =
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For") ||
    "unknown";

  if (isStoryRateLimited(clientIp)) {
    return jsonResponse(
      { error: "Too many new stories. Please try again later." },
      429
    );
  }

  try {
    const story = await generateStoryWithRetry({
      apiKey,
      model,
      category,
      lang,
      topic,
      avoidTitles,
    });
    return jsonResponse(story, 200);
  } catch (err) {
    console.error("generate-story failed:", err?.message || err);
    return jsonResponse({ error: "Could not create a story right now" }, 502);
  }
}

function calculateStage(startDateStr) {
  const start = new Date(`${startDateStr}T00:00:00Z`);
  const now = new Date();
  const diffDays = Math.max(0, Math.floor((now - start) / (1000 * 60 * 60 * 24)));
  const currentWeek = Math.max(1, Math.floor(diffDays / 7));
  const currentMonth = Math.min(9, Math.max(1, Math.ceil(currentWeek / 4.33)));
  const trimester =
    currentMonth <= 3
      ? "First Trimester"
      : currentMonth <= 6
      ? "Second Trimester"
      : "Third Trimester";

  return { currentMonth, currentWeek, trimester };
}

function formatUserRow(row, localPhoneFallback = "", stageOverride = null) {
  const stage = stageOverride || calculateStage(row.pregnancy_start_date);
  const cleanMotherPhone =
    localPhoneFallback ||
    String(row.mother_phone || "").replace(String(row.mother_dial || ""), "");

  return {
    id: row.id,
    motherName: row.mother_name,
    motherPhone: cleanMotherPhone,
    motherDial: row.mother_dial || "+91",
    fullMotherPhone: row.mother_phone,
    husbandName: row.husband_name,
    husbandPhone: String(row.husband_phone || "").replace(String(row.husband_dial || ""), ""),
    husbandDial: row.husband_dial || "+91",
    fullHusbandPhone: row.husband_phone,
    relativeName: row.relative_name,
    relativePhone: String(row.relative_phone || "").replace(String(row.relative_dial || ""), ""),
    relativeDial: row.relative_dial || "+91",
    fullRelativePhone: row.relative_phone,
    pregnancyStartDate: row.pregnancy_start_date,
    currentMonth: stage.currentMonth,
    currentWeek: stage.currentWeek,
    trimester: stage.trimester,
    language: SUPPORTED_LANGUAGES.includes(row.language) ? row.language : "en",
    registeredAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function buildWelcomeJourney(startDateStr) {
  const start = new Date(`${startDateStr}T00:00:00Z`);
  const now = new Date();
  const totalGestationDays = 280;

  const elapsedDays = Math.min(
    totalGestationDays,
    Math.max(1, Math.floor((now - start) / (1000 * 60 * 60 * 24)))
  );
  const remainingDays = Math.max(0, totalGestationDays - elapsedDays);
  const eddDate = new Date(start.getTime() + totalGestationDays * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const stage = calculateStage(startDateStr);
  const completionPercent = Math.min(100, Math.round((elapsedDays / totalGestationDays) * 100));

  const milestoneCurve = Array.from({ length: 9 }, (_, i) => {
    const m = i + 1;
    const targetWeek = Math.min(40, Math.round(m * 4.44));
    const expectedWeightGrams = Math.round(Math.pow(m, 3.2) * 3.1);
    return {
      month: `M${m}`,
      week: targetWeek,
      expectedWeightGrams,
      completed: m <= stage.currentMonth ? expectedWeightGrams : null,
    };
  });

  return {
    elapsedDays,
    remainingDays,
    eddDate,
    completionPercent,
    currentMonth: stage.currentMonth,
    currentWeek: stage.currentWeek,
    trimester: stage.trimester,
    milestoneCurve,
  };
}

function parseNumericId(pathname, prefix) {
  if (!pathname.startsWith(prefix)) return null;
  const rest = pathname.slice(prefix.length);
  if (!/^\d+$/.test(rest)) return null;
  const id = Number(rest);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    const url = new URL(request.url);

    try {
      // --- STORY GENERATOR ---
      if (url.pathname === "/api/generate-story" && request.method === "POST") {
        return await handleGenerateStory(request, env);
      }

      // --- PAGES 1-3: AUTH & WELCOME ---
      if (url.pathname === "/api/auth/register" && request.method === "POST") {
        const body = await request.json();
        const motherName = String(body.motherName || "").trim();
        const husbandName = String(body.husbandName || "").trim();
        const relativeName = String(body.relativeName || "").trim();
        const motherDial = String(body.motherDial || "+91").trim();
        const husbandDial = String(body.husbandDial || "+91").trim();
        const relativeDial = String(body.relativeDial || "+91").trim();
        const motherPhone = String(body.motherPhone || "").trim();
        const husbandPhone = String(body.husbandPhone || "").trim();
        const relativePhone = String(body.relativePhone || "").trim();
        const pregnancyStartDate = String(body.pregnancyStartDate || "").trim();
        const language = SUPPORTED_LANGUAGES.includes(body.language) ? body.language : "en";
        const todayStr = new Date().toISOString().split("T")[0];

        if (
          motherName.length < 2 ||
          !ALPHABET_REGEX.test(motherName) ||
          husbandName.length < 2 ||
          !ALPHABET_REGEX.test(husbandName) ||
          relativeName.length < 2 ||
          !ALPHABET_REGEX.test(relativeName)
        ) {
          return jsonResponse({ error: "Names must contain alphabets only." }, 400);
        }

        if (
          !DIGITS_ONLY_REGEX.test(motherPhone) ||
          !DIGITS_ONLY_REGEX.test(husbandPhone) ||
          !DIGITS_ONLY_REGEX.test(relativePhone)
        ) {
          return jsonResponse({ error: "Enter valid phone numbers for all contacts." }, 400);
        }

        const fullMother = `${motherDial}${motherPhone}`;
        const fullHusband = `${husbandDial}${husbandPhone}`;
        const fullRelative = `${relativeDial}${relativePhone}`;

        if (fullHusband === fullMother) {
          return jsonResponse({ error: "Husband number must differ from Mother number." }, 400);
        }
        if (fullRelative === fullMother || fullRelative === fullHusband) {
          return jsonResponse({ error: "Relative number must be unique." }, 400);
        }
        if (!pregnancyStartDate || pregnancyStartDate > todayStr) {
          return jsonResponse({ error: "Pregnancy start date cannot be in the future." }, 400);
        }

        const stage = calculateStage(pregnancyStartDate);

        await env.DB.prepare(
          `INSERT INTO users (
            mother_name, mother_phone, mother_dial, husband_name, husband_phone, husband_dial,
            relative_name, relative_phone, relative_dial, pregnancy_start_date,
            current_month, current_week, language, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
          ON CONFLICT(mother_phone) DO UPDATE SET
            mother_name = excluded.mother_name,
            mother_dial = excluded.mother_dial,
            husband_name = excluded.husband_name,
            husband_phone = excluded.husband_phone,
            husband_dial = excluded.husband_dial,
            relative_name = excluded.relative_name,
            relative_phone = excluded.relative_phone,
            relative_dial = excluded.relative_dial,
            pregnancy_start_date = excluded.pregnancy_start_date,
            current_month = excluded.current_month,
            current_week = excluded.current_week,
            language = excluded.language,
            updated_at = CURRENT_TIMESTAMP`
        )
          .bind(
            motherName,
            fullMother,
            motherDial,
            husbandName,
            fullHusband,
            husbandDial,
            relativeName,
            fullRelative,
            relativeDial,
            pregnancyStartDate,
            stage.currentMonth,
            stage.currentWeek,
            language
          )
          .run();

        const row = await env.DB.prepare("SELECT * FROM users WHERE mother_phone = ?")
          .bind(fullMother)
          .first();

        return jsonResponse({ user: formatUserRow(row, motherPhone, stage) }, 201);
      }

      if (url.pathname === "/api/auth/login" && request.method === "POST") {
        const body = await request.json();
        const dial = String(body.motherDial || "+91").trim();
        const phone = String(body.motherPhone || "").trim();

        if (!DIGITS_ONLY_REGEX.test(phone)) {
          return jsonResponse({ error: "Enter a valid mobile number." }, 400);
        }

        const fullPhone = phone.startsWith("+") ? phone : `${dial}${phone}`;
        const row = await env.DB.prepare(
          "SELECT * FROM users WHERE mother_phone = ? OR mother_phone = ?"
        )
          .bind(fullPhone, phone)
          .first();

        if (!row) {
          return jsonResponse(
            { error: "No Amma profile found for this number. Please register first." },
            404
          );
        }

        const stage = calculateStage(row.pregnancy_start_date);
        await env.DB.prepare(
          "UPDATE users SET current_month = ?, current_week = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
        )
          .bind(stage.currentMonth, stage.currentWeek, row.id)
          .run();

        return jsonResponse({ user: formatUserRow(row, phone, stage) }, 200);
      }

      if (url.pathname === "/api/welcome" && request.method === "GET") {
        const phone = String(url.searchParams.get("phone") || "").trim();
        if (!phone) return jsonResponse({ error: "Phone query parameter is required." }, 400);

        const row = await env.DB.prepare("SELECT * FROM users WHERE mother_phone = ?")
          .bind(phone)
          .first();
        if (!row) return jsonResponse({ error: "User profile not found." }, 404);

        return jsonResponse(
          { user: formatUserRow(row), journey: buildWelcomeJourney(row.pregnancy_start_date) },
          200
        );
      }

      // --- PAGE 4: DASHBOARD, ROUTINES & SOS ---
      if (url.pathname === "/api/dashboard" && request.method === "GET") {
        const phone = String(url.searchParams.get("phone") || "").trim();
        if (!phone) return jsonResponse({ error: "Phone query parameter is required." }, 400);

        const userRow = await env.DB.prepare("SELECT * FROM users WHERE mother_phone = ?")
          .bind(phone)
          .first();
        if (!userRow) return jsonResponse({ error: "Mother profile not found." }, 404);

        const today = new Date().toISOString().split("T")[0];
        const routineRows = await env.DB.prepare(
          "SELECT * FROM routines WHERE mother_phone = ? ORDER BY id ASC"
        )
          .bind(phone)
          .all();

        const routines = (routineRows.results || []).map((r) => ({
          id: r.id,
          motherPhone: r.mother_phone,
          title: r.title,
          timeSlot: r.time_slot,
          category: r.category,
          completed: Boolean(r.completed),
          routineDate: r.routine_date || today,
        }));

        const completedCount = routines.filter((r) => r.completed).length;
        const adherenceRate = routines.length
          ? Math.round((completedCount / routines.length) * 100)
          : 0;

        const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
        const todayIdx = (new Date().getDay() + 6) % 7;
        const weeklyAdherence = weekDays.map((day, idx) => ({
          day,
          score: idx === todayIdx ? adherenceRate : 0,
          goal: 100,
        }));

        return jsonResponse(
          {
            user: formatUserRow(userRow),
            routines,
            adherenceRate,
            completedCount,
            totalCount: routines.length,
            weeklyAdherence,
          },
          200
        );
      }

      if (url.pathname === "/api/routines" && request.method === "POST") {
        const body = await request.json();
        const motherPhone = String(body.motherPhone || "").trim();
        const title = String(body.title || "").trim();
        const timeSlot = String(body.timeSlot || "08:30 AM").trim();
        const category = String(body.category || "Care").trim();
        const routineDate =
          String(body.routineDate || "").trim() || new Date().toISOString().split("T")[0];

        if (!motherPhone || !title) {
          return jsonResponse({ error: "Mother phone and routine title are required." }, 400);
        }

        const inserted = await env.DB.prepare(
          `INSERT INTO routines (mother_phone, title, time_slot, category, completed, routine_date)
           VALUES (?, ?, ?, ?, 0, ?) RETURNING *`
        )
          .bind(motherPhone, title, timeSlot, category, routineDate)
          .first();

        return jsonResponse(
          {
            routine: {
              id: inserted.id,
              motherPhone: inserted.mother_phone,
              title: inserted.title,
              timeSlot: inserted.time_slot,
              category: inserted.category,
              completed: Boolean(inserted.completed),
              routineDate: inserted.routine_date,
            },
          },
          201
        );
      }

      const routineId = parseNumericId(url.pathname, "/api/routines/");
      if (routineId && request.method === "PATCH") {
        const body = await request.json();
        const updated = await env.DB.prepare(
          "UPDATE routines SET completed = ? WHERE id = ? RETURNING *"
        )
          .bind(body.completed ? 1 : 0, routineId)
          .first();

        if (!updated) return jsonResponse({ error: "Routine not found." }, 404);
        return jsonResponse(
          {
            routine: {
              id: updated.id,
              motherPhone: updated.mother_phone,
              title: updated.title,
              timeSlot: updated.time_slot,
              category: updated.category,
              completed: Boolean(updated.completed),
              routineDate: updated.routine_date,
            },
          },
          200
        );
      }

      if (routineId && request.method === "DELETE") {
        await env.DB.prepare("DELETE FROM routines WHERE id = ?").bind(routineId).run();
        return jsonResponse({ deleted: true, id: routineId }, 200);
      }

      if (url.pathname === "/api/sos" && request.method === "POST") {
        const body = await request.json();
        const motherPhone = String(body.motherPhone || "").trim();
        if (!motherPhone) return jsonResponse({ error: "Mother phone is required." }, 400);

        const alertRow = await env.DB.prepare(
          `INSERT INTO sos_alerts (mother_phone, husband_phone, relative_phone, latitude, longitude, message)
           VALUES (?, ?, ?, ?, ?, ?) RETURNING *`
        )
          .bind(
            motherPhone,
            body.husbandPhone || null,
            body.relativePhone || null,
            body.latitude ?? null,
            body.longitude ?? null,
            body.message || "Emergency SOS alert from Amma"
          )
          .first();

        return jsonResponse({ alert: alertRow }, 201);
      }

      // --- PAGE 5: DIET PLAN & HYDRATION ---
      if (url.pathname === "/api/diet" && request.method === "GET") {
        const phone = String(url.searchParams.get("phone") || "").trim();
        if (!phone) return jsonResponse({ error: "Phone is required." }, 400);

        const rows = await env.DB.prepare(
          "SELECT * FROM diet_logs WHERE mother_phone = ? ORDER BY id ASC"
        )
          .bind(phone)
          .all();

        const results = rows.results || [];
        const latestWaterRow = [...results].reverse().find((r) => Number(r.water_glasses) > 0);
        const meals = results
          .filter((r) => r.meal_name && r.meal_name !== "__HYDRATION__")
          .map((r) => ({
            id: r.id,
            meal: r.meal_name,
            slot: r.meal_slot,
            calories: Number(r.calories || 0),
            protein: Number(r.protein || 0),
            date: r.log_date,
          }));

        return jsonResponse(
          {
            meals,
            waterGlasses: latestWaterRow ? Number(latestWaterRow.water_glasses) : 0,
          },
          200
        );
      }

      if (url.pathname === "/api/diet/meals" && request.method === "POST") {
        const body = await request.json();
        const motherPhone = String(body.motherPhone || "").trim();
        const mealName = String(body.meal || "").trim();
        const mealSlot = String(body.slot || "Breakfast").trim();
        const calories = Number(body.calories || 0);
        const protein = Number(body.protein || 0);
        const logDate = String(body.date || "").trim() || new Date().toISOString().split("T")[0];

        if (!motherPhone || !mealName || calories <= 0) {
          return jsonResponse({ error: "Meal name and positive calories are required." }, 400);
        }

        const inserted = await env.DB.prepare(
          `INSERT INTO diet_logs (mother_phone, meal_name, meal_slot, calories, protein, water_glasses, log_date)
           VALUES (?, ?, ?, ?, ?, 0, ?) RETURNING *`
        )
          .bind(motherPhone, mealName, mealSlot, calories, protein, logDate)
          .first();

        return jsonResponse(
          {
            id: inserted.id,
            meal: inserted.meal_name,
            slot: inserted.meal_slot,
            calories: Number(inserted.calories),
            protein: Number(inserted.protein),
            date: inserted.log_date,
          },
          201
        );
      }

      const mealId = parseNumericId(url.pathname, "/api/diet/meals/");
      if (mealId && request.method === "DELETE") {
        await env.DB.prepare("DELETE FROM diet_logs WHERE id = ?").bind(mealId).run();
        return jsonResponse({ deleted: true, id: mealId }, 200);
      }

      if (url.pathname === "/api/diet/water" && request.method === "PUT") {
        const body = await request.json();
        const motherPhone = String(body.motherPhone || "").trim();
        const waterGlasses = Math.max(0, Math.min(20, Number(body.waterGlasses || 0)));
        const logDate = new Date().toISOString().split("T")[0];

        if (!motherPhone) return jsonResponse({ error: "Mother phone is required." }, 400);

        await env.DB.prepare(
          `INSERT INTO diet_logs (mother_phone, meal_name, meal_slot, calories, protein, water_glasses, log_date)
           VALUES (?, '__HYDRATION__', 'Hydration', 0, 0, ?, ?)`
        )
          .bind(motherPhone, waterGlasses, logDate)
          .run();

        return jsonResponse({ waterGlasses }, 200);
      }

      // --- PAGE 6: VITALS & HEALTH HISTORY ---
      if (url.pathname === "/api/vitals" && request.method === "GET") {
        const phone = String(url.searchParams.get("phone") || "").trim();
        if (!phone) return jsonResponse({ error: "Phone is required." }, 400);

        const rows = await env.DB.prepare(
          "SELECT * FROM vitals_logs WHERE mother_phone = ? ORDER BY recorded_date ASC, id ASC"
        )
          .bind(phone)
          .all();

        const logs = (rows.results || []).map((r) => ({
          id: r.id,
          date: r.recorded_date,
          systolic: Number(r.systolic),
          diastolic: Number(r.diastolic),
          weightKg: Number(r.weight_kg),
          bloodSugar: r.blood_sugar ? Number(r.blood_sugar) : null,
          note: r.note || "",
        }));

        return jsonResponse({ logs }, 200);
      }

      if (url.pathname === "/api/vitals" && request.method === "POST") {
        const body = await request.json();
        const motherPhone = String(body.motherPhone || "").trim();
        const recordedDate =
          String(body.date || "").trim() || new Date().toISOString().split("T")[0];
        const systolic = Number(body.systolic);
        const diastolic = Number(body.diastolic);
        const weightKg = Number(body.weightKg);
        const bloodSugar = body.bloodSugar ? Number(body.bloodSugar) : null;
        const note = String(body.note || "").trim();

        if (!motherPhone || !systolic || !diastolic || !weightKg) {
          return jsonResponse(
            { error: "Mother phone, systolic BP, diastolic BP, and weight are required." },
            400
          );
        }

        const inserted = await env.DB.prepare(
          `INSERT INTO vitals_logs (mother_phone, recorded_date, systolic, diastolic, weight_kg, blood_sugar, note)
           VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING *`
        )
          .bind(motherPhone, recordedDate, systolic, diastolic, weightKg, bloodSugar, note)
          .first();

        return jsonResponse(
          {
            entry: {
              id: inserted.id,
              date: inserted.recorded_date,
              systolic: Number(inserted.systolic),
              diastolic: Number(inserted.diastolic),
              weightKg: Number(inserted.weight_kg),
              bloodSugar: inserted.blood_sugar ? Number(inserted.blood_sugar) : null,
              note: inserted.note || "",
            },
          },
          201
        );
      }

      const vitalId = parseNumericId(url.pathname, "/api/vitals/");
      if (vitalId && request.method === "DELETE") {
        await env.DB.prepare("DELETE FROM vitals_logs WHERE id = ?").bind(vitalId).run();
        return jsonResponse({ deleted: true, id: vitalId }, 200);
      }

      return jsonResponse({ error: "Not found" }, 404);
    } catch (err) {
      return jsonResponse({ error: err.message || "Server error" }, 500);
    }
  },
};
