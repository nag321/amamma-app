import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Utensils,
  Plus,
  Trash2,
  Volume2,
  VolumeX,
  ArrowLeft,
  Sparkles,
  Flame,
  Droplets,
  Camera,
  Image as ImageIcon,
  Loader2,
  Mic,
  MicOff,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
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
import { speakText, stopSpeech } from "../utils/countryAndSpeech";
import {
  isAutoHumanVoiceEnabled,
  setAutoHumanVoiceEnabled,
  getPageMottoAndQuestion,
  speakHumanConversational,
} from "../utils/humanVoiceAssistant";

const DIET_STORAGE_KEY = "amma_dynamic_diet_logs";

/* ------------------------------------------------------------------ */
/* BREAKFAST IMAGE CATALOG                                             */
/* Copy the folder "breakfast" into:  public/images/breakfast/         */
/* ------------------------------------------------------------------ */
const BREAKFAST_IMG_BASE = "/images/breakfast";

const BREAKFAST_ITEMS = [
  {
    id: "idli",
    label: "Idli",
    image: `${BREAKFAST_IMG_BASE}/idli.jpg`,
    calories: 240,
    protein: 8,
    keywords: ["idli", "idly", "iddli", "iddly", "ఇడ్లీ", "ఇడ్లి", "इडली"],
  },
  {
    id: "dosa",
    label: "Dosa",
    image: `${BREAKFAST_IMG_BASE}/dosa.jpg`,
    calories: 320,
    protein: 7,
    keywords: ["dosa", "dosai", "dhosa", "దోశ", "దోసె", "डोसा"],
  },
  {
    id: "upma",
    label: "Upma",
    image: `${BREAKFAST_IMG_BASE}/upma.jpg`,
    calories: 250,
    protein: 6,
    keywords: ["upma", "uppuma", "ఉప్మా", "उपमा"],
  },
  {
    id: "pongal",
    label: "Pongal",
    image: `${BREAKFAST_IMG_BASE}/pongal.jpg`,
    calories: 300,
    protein: 8,
    keywords: ["pongal", "ven pongal", "పొంగల్", "పొంగలి", "पोंगल"],
  },
  {
    id: "poha",
    label: "Poha",
    image: `${BREAKFAST_IMG_BASE}/poha.jpg`,
    calories: 260,
    protein: 7,
    keywords: ["poha", "pohe", "atukulu", "అటుకులు", "పోహా", "पोहा"],
  },
  {
    id: "oats",
    label: "Oats with Milk & Fruits",
    image: `${BREAKFAST_IMG_BASE}/oats.jpg`,
    calories: 280,
    protein: 10,
    keywords: ["oats", "oat", "oatmeal", "ఓట్స్", "ओट्स"],
  },
  {
    id: "cornflakes",
    label: "Cornflakes with Milk & Fruits",
    image: `${BREAKFAST_IMG_BASE}/cornflakes.jpg`,
    calories: 260,
    protein: 7,
    keywords: ["cornflakes", "corn flakes", "cornflake", "కార్న్ ఫ్లేక్స్", "कॉर्नफ्लेक्स", "कॉर्न फ्लेक्स"],
  },
  {
    id: "wheat-dalia",
    label: "Wheat Dalia with Milk",
    image: `${BREAKFAST_IMG_BASE}/wheat-dalia.jpg`,
    calories: 250,
    protein: 9,
    keywords: ["wheat dalia", "dalia", "daliya", "broken wheat", "గోధుమ రవ్వ", "दलिया"],
  },
  {
    id: "oats-upma",
    label: "Oats Upma",
    image: `${BREAKFAST_IMG_BASE}/oats-upma.jpg`,
    calories: 240,
    protein: 8,
    keywords: ["oats upma", "ఓట్స్ ఉప్మా", "ओट्स उपमा"],
  },
  {
    id: "ragi-porridge",
    label: "Ragi Porridge",
    image: `${BREAKFAST_IMG_BASE}/ragi-porridge.jpg`,
    calories: 220,
    protein: 7,
    keywords: ["ragi", "ragi porridge", "ragi malt", "ragi java", "malt", "రాగి", "రాగి జావ", "रागी", "रागी दलिया"],
  },
  {
    id: "sprouted-moong-salad",
    label: "Sprouted Moong Salad",
    image: `${BREAKFAST_IMG_BASE}/sprouted-moong-salad.jpg`,
    calories: 180,
    protein: 11,
    keywords: ["sprouted moong", "sprouts", "sprout", "moong salad", "మొలకలు", "అంకురించిన", "अंकुरित", "स्प्राउट्स"],
  },
  {
    id: "fresh-fruits",
    label: "Fresh Fruits",
    image: `${BREAKFAST_IMG_BASE}/fresh-fruits.jpg`,
    calories: 150,
    protein: 2,
    keywords: ["fresh fruit", "fruits", "fruit", "banana", "apple", "pomegranate", "అరటి", "ఆపిల్", "దానిమ్మ", "పండ్లు", "केला", "सेब", "अनार", "फल"],
  },
  {
    id: "boiled-eggs",
    label: "Boiled Eggs",
    image: `${BREAKFAST_IMG_BASE}/boiled-eggs.jpg`,
    calories: 160,
    protein: 13,
    keywords: ["boiled egg", "egg", "eggs", "omelette", "గుడ్డు", "గుడ్లు", "उबला अंडा", "अंडा", "अंडे"],
  },
  {
    id: "paneer-sandwich",
    label: "Paneer Sandwich",
    image: `${BREAKFAST_IMG_BASE}/paneer-sandwich.jpg`,
    calories: 330,
    protein: 14,
    keywords: ["paneer sandwich", "sandwich", "శాండ్‌విచ్", "సాండ్విచ్", "सैंडविच", "पनीर सैंडविच"],
  },
  {
    id: "vegetable-paratha",
    label: "Vegetable Paratha with Curd",
    image: `${BREAKFAST_IMG_BASE}/vegetable-paratha.jpg`,
    calories: 330,
    protein: 9,
    keywords: ["paratha", "parota", "parantha", "పరాఠా", "పరోటా", "पराठा", "परांठा"],
  },
  {
    id: "pesarattu",
    label: "Pesarattu",
    image: `${BREAKFAST_IMG_BASE}/pesarattu.jpg`,
    calories: 230,
    protein: 10,
    keywords: ["pesarattu", "pesarett", "pesarattu", "పెసరట్టు", "पेसरट्टू", "पेसरट्टु"],
  },
  {
    id: "rava-idli",
    label: "Rava Idli",
    image: `${BREAKFAST_IMG_BASE}/rava-idli.jpg`,
    calories: 230,
    protein: 6,
    keywords: ["rava idli", "rava idly", "suji idli", "రవ్వ ఇడ్లీ", "रवा इडली"],
  },
  {
    id: "moong-dal-chilla",
    label: "Moong Dal Chilla",
    image: `${BREAKFAST_IMG_BASE}/moong-dal-chilla.jpg`,
    calories: 210,
    protein: 11,
    keywords: ["moong dal chilla", "moong chilla", "moong dal cheela", "మూంగ్ దాల్ చిల్లా", "मूंग दाल चीला", "मूंग चीला"],
  },
  {
    id: "besan-chilla",
    label: "Besan Chilla",
    image: `${BREAKFAST_IMG_BASE}/besan-chilla.jpg`,
    calories: 220,
    protein: 10,
    keywords: ["besan chilla", "besan cheela", "chilla", "cheela", "చిల్లా", "बेसन चीला", "चीला"],
  },
  {
    id: "boiled-sweet-potato",
    label: "Boiled Sweet Potato",
    image: `${BREAKFAST_IMG_BASE}/boiled-sweet-potato.jpg`,
    calories: 130,
    protein: 2,
    keywords: ["sweet potato", "sweet potatoes", "చిలగడదుంప", "శకరకంద", "शकरकंद"],
  },
];

// Spoken fallbacks: "sambar" or "chutney" alone means the person probably ate idli.
const BREAKFAST_FALLBACKS = [
  { id: "idli", keywords: ["sambar", "sambhar", "chutney", "chatni", "cutney", "సాంబార్", "చట్నీ", "सांभर", "चटनी"] },
];

// Meal photo galleries. Add the matching image files under public/images/{lunch,snacks,dinner}.
const LUNCH_ITEMS = [
  { id: "dal-rice", label: "Dal Rice", image: "/images/lunch/dal-rice.jpg", keywords: ["dal rice", "rice dal", "పప్పు అన్నం", "दाल चावल"] },
  { id: "curd-rice", label: "Curd Rice", image: "/images/lunch/curd-rice.jpg", keywords: ["curd rice", "yogurt rice", "దద్దోజనం", "दही चावल"] },
  { id: "chapati-curry", label: "Chapati with Curry", image: "/images/lunch/chapati-curry.jpg", keywords: ["chapati", "roti", "చపాతీ", "रोटी"] },
  { id: "vegetable-rice", label: "Vegetable Rice", image: "/images/lunch/vegetable-rice.jpg", keywords: ["vegetable rice", "veg rice", "కూరగాయల అన్నం"] },
  { id: "sambar-rice", label: "Sambar Rice", image: "/images/lunch/sambar-rice.jpg", keywords: ["sambar rice", "sambhar rice", "సాంబార్ రైస్"] },
  { id: "lemon-rice", label: "Lemon Rice", image: "/images/lunch/lemon-rice.jpg", keywords: ["lemon rice", "నిమ్మకాయ అన్నం"] },
  { id: "khichdi", label: "Vegetable Khichdi", image: "/images/lunch/khichdi.jpg", keywords: ["khichdi", "kichdi", "ఖిచిడి", "खिचड़ी"] },
  { id: "paneer-rice", label: "Paneer Rice", image: "/images/lunch/paneer-rice.jpg", keywords: ["paneer rice", "పనీర్ రైస్"] },
];

const SNACK_ITEMS = [
  { id: "fruit-salad", label: "Fresh Fruit Salad", image: "/images/snacks/fruit-salad.jpg", keywords: ["fruit salad", "fresh fruits", "fruits", "పండ్లు", "फल"] },
  { id: "boiled-chana", label: "Boiled Chana", image: "/images/snacks/boiled-chana.jpg", keywords: ["boiled chana", "chana", "chickpeas", "శనగలు", "चना"] },
  { id: "nuts", label: "Mixed Nuts", image: "/images/snacks/nuts.jpg", keywords: ["mixed nuts", "nuts", "almonds", "badam", "బాదం", "बादाम"] },
  { id: "sprouts", label: "Sprouts Salad", image: "/images/snacks/sprouts.jpg", keywords: ["sprouts salad", "sprouts", "మొలకలు", "अंकुरित"] },
  { id: "corn", label: "Boiled Sweet Corn", image: "/images/snacks/corn.jpg", keywords: ["sweet corn", "corn", "మొక్కజొన్న", "मक्का"] },
  { id: "sweet-potato", label: "Boiled Sweet Potato", image: "/images/snacks/sweet-potato.jpg", keywords: ["sweet potato", "చిలగడదుంప", "शकरकंद"] },
  { id: "milk-fruits", label: "Milk and Fruits", image: "/images/snacks/milk-fruits.jpg", keywords: ["milk and fruits", "milk", "పాలు", "दूध"] },
  { id: "paneer", label: "Paneer Cubes", image: "/images/snacks/paneer.jpg", keywords: ["paneer cubes", "paneer", "పనీర్", "पनीर"] },
];

const DINNER_ITEMS = [
  { id: "chapati-dal", label: "Chapati with Dal", image: "/images/dinner/chapati-dal.jpg", keywords: ["chapati dal", "dal roti", "roti dal", "చపాతీ పప్పు"] },
  { id: "vegetable-khichdi", label: "Vegetable Khichdi", image: "/images/dinner/vegetable-khichdi.jpg", keywords: ["vegetable khichdi", "khichdi", "kichdi", "ఖిచిడి", "खिचड़ी"] },
  { id: "dosa-sambar", label: "Dosa with Sambar", image: "/images/dinner/dosa-sambar.jpg", keywords: ["dosa sambar", "దోశ సాంబార్", "डोसा सांभर"] },
  { id: "idli-sambar", label: "Idli with Sambar", image: "/images/dinner/idli-sambar.jpg", keywords: ["idli sambar", "idly sambar", "ఇడ్లీ సాంబార్", "इडली सांभर"] },
  { id: "dal-roti", label: "Dal with Roti", image: "/images/dinner/dal-roti.jpg", keywords: ["dal with roti", "dal roti", "దాల్ రోటీ"] },
  { id: "vegetable-soup", label: "Vegetable Soup", image: "/images/dinner/vegetable-soup.jpg", keywords: ["vegetable soup", "veg soup", "కూరగాయల సూప్"] },
  { id: "rice-curd", label: "Rice with Curd", image: "/images/dinner/rice-curd.jpg", keywords: ["rice with curd", "rice curd", "దહીં అన్నం"] },
  { id: "paneer-curry", label: "Paneer Curry", image: "/images/dinner/paneer-curry.jpg", keywords: ["paneer curry", "పనీర్ కర్రీ", "पनीर करी"] },
];

const MEAL_GALLERIES = {
  Breakfast: BREAKFAST_ITEMS,
  Lunch: LUNCH_ITEMS,
  Snacks: SNACK_ITEMS,
  Dinner: DINNER_ITEMS,
};

function findMealGalleryItem(slot, mealText) {
  const text = String(mealText || "").toLowerCase().trim();
  if (!text) return null;
  if (slot === "Breakfast") return findBreakfastItem(text);
  const items = MEAL_GALLERIES[slot] || [];
  const matches = [];
  items.forEach((item) => {
    item.keywords.forEach((keyword) => {
      const index = text.indexOf(keyword.toLowerCase());
      if (index >= 0) matches.push({ item, index, length: keyword.length });
    });
  });
  matches.sort((a, b) => a.index - b.index || b.length - a.length);
  return matches[0]?.item || null;
}

function isLatin(str) {
  return /^[\x00-\x7F]+$/.test(str);
}

function findKeywordMatches(text, keywords) {
  const matches = [];
  keywords.forEach((kw) => {
    const keyword = kw.toLowerCase();
    let index = -1;
    if (isLatin(keyword)) {
      const safe = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const found = new RegExp(`\\b${safe}`, "i").exec(text);
      index = found ? found.index : -1;
    } else {
      index = text.indexOf(keyword);
    }
    if (index >= 0) matches.push({ index, length: keyword.length });
  });
  return matches;
}

/**
 * Find the breakfast item the mother spoke/typed.
 * - "rava idli" wins over "idli"
 * - "oats upma" wins over "oats" and "upma"
 * - if she says several foods, the first one she mentions is used
 */
function findBreakfastItem(mealText) {
  const text = String(mealText || "").toLowerCase().trim();
  if (!text) return null;

  const candidates = [];
  BREAKFAST_ITEMS.forEach((item) => {
    findKeywordMatches(text, item.keywords).forEach((m) =>
      candidates.push({ item, index: m.index, end: m.index + m.length, length: m.length })
    );
  });

  if (candidates.length) {
    // drop matches that sit completely inside a longer match of another item
    const filtered = candidates.filter(
      (c) =>
        !candidates.some(
          (o) =>
            o.item.id !== c.item.id &&
            o.length > c.length &&
            o.index <= c.index &&
            o.end >= c.end
        )
    );
    const pool = filtered.length ? filtered : candidates;
    pool.sort((a, b) => a.index - b.index || b.length - a.length);
    return pool[0].item;
  }

  for (const fb of BREAKFAST_FALLBACKS) {
    if (findKeywordMatches(text, fb.keywords).length) {
      return BREAKFAST_ITEMS.find((i) => i.id === fb.id) || null;
    }
  }
  return null;
}

/* ------------------------------------------------------------------ */

const FOOD_NUTRITION_CATALOG = [
  { keywords: ["idli", "sambar", "ఇడ్లీ", "इडली"], calories: 240, protein: 8 },
  { keywords: ["ragi", "malt", "రాగి", "रागी"], calories: 220, protein: 7 },
  { keywords: ["dosa", "chutney", "దోస", "डोसा"], calories: 320, protein: 7 },
  { keywords: ["upma", "ఉప్మా", "उपमा"], calories: 250, protein: 6 },
  { keywords: ["poha", "అటుకులు", "पोहा"], calories: 260, protein: 7 },
  { keywords: ["khichdi", "కిచిడి", "खिचड़ी"], calories: 380, protein: 14 },
  { keywords: ["dal", "rice", "పప్పు", "అన్నం", "दाल", "चावल"], calories: 460, protein: 15 },
  { keywords: ["chapati", "roti", "sabzi", "చపాతీ", "रोटी"], calories: 310, protein: 10 },
  { keywords: ["paneer", "పనీర్", "पनीर"], calories: 340, protein: 16 },
  { keywords: ["egg", "omelette", "గుడ్డు", "अंडा"], calories: 160, protein: 13 },
  { keywords: ["curd", "yogurt", "పెరుగు", "दही"], calories: 120, protein: 6 },
  { keywords: ["milk", "haldi", "పాలు", "दूध"], calories: 150, protein: 8 },
  { keywords: ["banana", "అరటి", "केला"], calories: 105, protein: 1 },
  { keywords: ["apple", "ఆపిల్", "सेब"], calories: 95, protein: 0 },
  { keywords: ["pomegranate", "దానిమ్మ", "अनार"], calories: 140, protein: 3 },
  { keywords: ["sprouts", "మొలకలు", "अंकुरित"], calories: 180, protein: 11 },
  { keywords: ["nuts", "almond", "badam", "బాదం", "बादाम"], calories: 190, protein: 5 },
];

const SLOT_DEFAULTS = {
  Breakfast: { calories: 280, protein: 9 },
  Lunch: { calories: 450, protein: 16 },
  Snacks: { calories: 180, protein: 5 },
  Dinner: { calories: 380, protein: 13 },
};

function estimateNutritionFromName(mealName, slot) {
  const normalized = String(mealName || "").toLowerCase().trim();
  if (!normalized) {
    return SLOT_DEFAULTS[slot] || { calories: 250, protein: 8 };
  }

  // Breakfast photos carry their own nutrition values
  if (slot === "Breakfast") {
    const bf = findBreakfastItem(normalized);
    if (bf) return { calories: bf.calories, protein: bf.protein };
  }

  for (const item of FOOD_NUTRITION_CATALOG) {
    if (item.keywords.some((kw) => normalized.includes(kw))) {
      return { calories: item.calories, protein: item.protein };
    }
  }

  const base = SLOT_DEFAULTS[slot] || { calories: 260, protein: 8 };
  const wordBonus = Math.min(120, Math.max(0, (normalized.split(/\s+/).length - 1) * 25));
  return {
    calories: base.calories + wordBonus,
    protein: base.protein + Math.round(wordBonus / 40),
  };
}

function detectMealSlotFromSpeech(spokenText, fallbackSlot = "Breakfast") {
  const text = String(spokenText || "").trim();
  const lower = text.toLowerCase();

  if (
    /\b(breakfast|morning|morning meal)\b/.test(lower) ||
    /బ్రేక్‌ఫాస్ట్|టిఫిన్|ఉదయం|नाश्ता|सुबह|सुबह का खाना/.test(text)
  ) {
    return "Breakfast";
  }
  if (
    /\b(lunch|afternoon|afternoon meal|midday)\b/.test(lower) ||
    /లంచ్|మధ్యాహ్నం|మధ్యాహ్న భోజనం|लंच|दोपहर|दोपहर का खाना/.test(text)
  ) {
    return "Lunch";
  }
  if (
    /\b(snacks?|snack|evening|evening snack)\b/.test(lower) ||
    /స్నాక్స్|సాయంత్రం|स्नैक्स|शाम|शाम का/.test(text)
  ) {
    return "Snacks";
  }
  if (
    /\b(dinner|night|night meal|supper)\b/.test(lower) ||
    /డిన్నర్|రాత్రి|రాత్రి భోజనం|डिनर|रात|रात का खाना/.test(text)
  ) {
    return "Dinner";
  }

  return fallbackSlot;
}

function stripSlotWordsFromMealText(spokenText) {
  return String(spokenText || "")
    .replace(
      /\b(for\s+)?(breakfast|lunch|snacks?|dinner)(\s+i\s+(had|ate|am\s+taking))?\b/gi,
      ""
    )
    .replace(
      /బ్రేక్‌ఫాస్ట్|లంచ్|స్నాక్స్|డిన్నర్|మధ్యాహ్న భోజనం|రాత్రి భోజనం|नाश्ता|लंच|स्नैक्स|डिनर|दोपहर का खाना|रात का खाना/g,
      ""
    )
    .replace(/\s{2,}/g, " ")
    .trim();
}

// "today I ate idly sambar" -> "idly sambar"
function cleanSpokenFood(text) {
  const cleaned = String(text || "")
    .replace(/\b(today|this morning|i'm|i|ate|had|eat|eating|am|have|having|taking|took|was|just)\b/gi, " ")
    .replace(/[.,!?]/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
  return cleaned || String(text || "").trim();
}

const TRIMESTER_TARGETS = {
  "First Trimester": { dailyCalories: 1900, proteinGoal: 65 },
  "Second Trimester": { dailyCalories: 2250, proteinGoal: 75 },
  "Third Trimester": { dailyCalories: 2450, proteinGoal: 85 },
};

const SPEECH_LOCALE_MAP = {
  te: "te-IN",
  hi: "hi-IN",
  en: "en-IN",
};

const MEALS_PER_PAGE = 4;
const VOICE_LIMIT_SECONDS = 300; // 5 minutes talk time

// Voice auto-save delay after a supported gallery food is recognized.
const AUTO_SAVE_DELAY_MS = 2500;

function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Number(totalSeconds) || 0);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function AmmaMealGuide({ isSpeaking, lang = "en", typedFood = "", slot = "Breakfast", onAskFood }) {
  const cleanFood = String(typedFood || "").trim();

  const questionLine =
    lang === "te"
      ? cleanFood
        ? `చిన్నారి అమ్మ, మీరు "${cleanFood}" (${slot}) తింటున్నారా? ఫోటో అప్‌లోడ్ చేయాలన్నా లేదా సేవ్ చేయాలన్నా చెప్పండి.`
        : `చిన్నారి అమ్మ, ఈరోజు ${slot} లో ఏ ఆహారం తీసుకుంటున్నారు? చెప్పండి, ఫోటో చేర్చాలన్నా సేవ్ చేయాలన్నా నాకు చెప్పండి.`
      : lang === "hi"
      ? cleanFood
        ? `प्यारी माँ, क्या आप "${cleanFood}" (${slot}) खा रही हैं? फ़ोटो अपलोड करना हो या मील सेव करना हो तो बोलिए।`
        : `प्यारी माँ, आज ${slot} में आप क्या खाना खा रही हैं? बताइए, फ़ोटो जोड़नी हो या सेव करना हो तो बोलिए।`
      : cleanFood
      ? `Sweet dear, are you taking "${cleanFood}" for ${slot}? Tell me if you want to upload a photo or save your meal.`
      : `Sweet dear, what food are you taking for ${slot} today? Tell me what you ate, and say upload photo or save meal whenever you're ready.`;

  return (
   <div className="bg-gradient-to-r from-pink-50 via-rose-50/80 to-pink-50 border border-pink-200 rounded-2xl p-4 mb-4 flex flex-col sm:flex-row items-center gap-4">
  <img
    src="/images/home/food.jpeg"
    alt="Grandmother feeding her pregnant granddaughter"
    className={`w-full sm:w-64 aspect-[3/2] object-cover rounded-2xl shrink-0 transition ${
      isSpeaking ? "ring-4 ring-pink-400 shadow-xl" : "shadow-md"
    }`}
  />

  <div className="flex-1 min-w-0 space-y-1.5 text-center sm:text-left">
    <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 bg-pink-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
          <Heart className="w-3 h-3 fill-white" />
          Amma Asking
        </span>
        <span className="text-xs font-bold text-pink-700 bg-white border border-pink-200 px-2.5 py-0.5 rounded-full">
          Meal: {slot}
        </span>
        {cleanFood && (
          <span className="text-xs font-bold text-pink-800 bg-white border border-pink-200 px-2.5 py-0.5 rounded-full">
            Typed: {cleanFood}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={onAskFood}
        className="inline-flex items-center gap-1 bg-white hover:bg-pink-100 text-pink-700 border border-pink-200 px-2.5 py-1 rounded-xl text-[11px] font-semibold transition cursor-pointer"
      >
        <Volume2 className="w-3 h-3" />
        <span>Ask Food</span>
      </button>
    </div>

    <p className="text-xs sm:text-sm font-medium text-pink-950 leading-relaxed">
      “{questionLine}”
    </p>
  </div>
</div>
  );
}

export default function DietPlanPage() {
  const [profile, setProfile] = useState(null);
  const [meals, setMeals] = useState([]);
  const [mealName, setMealName] = useState("");
  const [mealSlot, setMealSlot] = useState("Breakfast");
  const [photoDataUrl, setPhotoDataUrl] = useState("");
  const [selectedGalleryImage, setSelectedGalleryImage] = useState("");
  const [waterGlasses, setWaterGlasses] = useState(6);
  const [formError, setFormError] = useState("");
  const [voiceFeedback, setVoiceFeedback] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(VOICE_LIMIT_SECONDS);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoVoiceOn, setAutoVoiceOn] = useState(() => isAutoHumanVoiceEnabled());
  const [mealPage, setMealPage] = useState(1);

  const recognitionRef = useRef(null);
  const photoInputRef = useRef(null);
  const voiceTimerRef = useRef(null);
  const listeningActiveRef = useRef(false);
  const autoSaveTimerRef = useRef(null);
  const voiceSaveLockRef = useRef(false);
  const spawnSessionRef = useRef(null);
  const profileRef = useRef(null);
  const mealNameRef = useRef("");
  const mealSlotRef = useRef("Breakfast");
  const photoDataUrlRef = useRef("");
  const selectedGalleryImageRef = useRef("");
  const waterGlassesRef = useRef(6);
  const activePhone = localStorage.getItem("amma_active_phone") || "default";

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  useEffect(() => {
    mealNameRef.current = mealName;
  }, [mealName]);

  useEffect(() => {
    mealSlotRef.current = mealSlot;
  }, [mealSlot]);

  useEffect(() => {
    photoDataUrlRef.current = photoDataUrl;
  }, [photoDataUrl]);

  useEffect(() => {
    waterGlassesRef.current = waterGlasses;
  }, [waterGlasses]);

  const loadDiet = useCallback(() => {
    try {
      const user = JSON.parse(localStorage.getItem("amma_user_profile") || "null");
      setProfile(user);
      const allLogs = JSON.parse(localStorage.getItem(DIET_STORAGE_KEY) || "{}");
      const userEntry = allLogs[activePhone] || { meals: [], waterGlasses: 6 };
      setMeals(userEntry.meals || []);
      setWaterGlasses(userEntry.waterGlasses ?? 6);
      waterGlassesRef.current = userEntry.waterGlasses ?? 6;
    } catch {
      setMeals([]);
    }
  }, [activePhone]);

  const persistDiet = useCallback(
    (nextMeals, nextWater) => {
      try {
        const allLogs = JSON.parse(localStorage.getItem(DIET_STORAGE_KEY) || "{}");
        allLogs[activePhone] = {
          meals: nextMeals,
          waterGlasses: nextWater,
          updatedAt: new Date().toISOString(),
        };
        localStorage.setItem(DIET_STORAGE_KEY, JSON.stringify(allLogs));
      } catch {
        // Ignore storage errors
      }
    },
    [activePhone]
  );

  const clearAutoSaveTimer = useCallback(() => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
  }, []);

  const stopVoiceCapture = useCallback(() => {
    listeningActiveRef.current = false;
    clearAutoSaveTimer();
    if (voiceTimerRef.current) {
      clearInterval(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setSecondsLeft(VOICE_LIMIT_SECONDS);
  }, [clearAutoSaveTimer]);

  // Restart the mic session (keeps listening) so old words are not re-read after an auto-save.
  const restartRecognitionSession = useCallback(() => {
    const old = recognitionRef.current;
    if (old) {
      try {
        old.onend = null;
        old.onresult = null;
        old.onerror = null;
        old.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setTimeout(() => {
      if (listeningActiveRef.current && spawnSessionRef.current) {
        voiceSaveLockRef.current = false;
        spawnSessionRef.current();
      }
    }, 300);
  }, []);

  useEffect(() => {
    loadDiet();
    return () => {
      stopSpeech();
      stopVoiceCapture();
    };
  }, [loadDiet, stopVoiceCapture]);

  const trimesterKey = useMemo(() => {
    const m = Number(profile?.currentMonth || 1);
    if (m <= 3) return "First Trimester";
    if (m <= 6) return "Second Trimester";
    return "Third Trimester";
  }, [profile]);

  const targets = TRIMESTER_TARGETS[trimesterKey];

  const autoPreview = useMemo(
    () => estimateNutritionFromName(mealName, mealSlot),
    [mealName, mealSlot]
  );

  // Matching gallery photo for the currently selected meal slot.
  const autoMealItem = useMemo(
    () => findMealGalleryItem(mealSlot, mealName),
    [mealName, mealSlot]
  );

  const totals = useMemo(() => {
    const totalCalories = meals.reduce((sum, item) => sum + Number(item.calories || 0), 0);
    const totalProtein = meals.reduce((sum, item) => sum + Number(item.protein || 0), 0);
    return { totalCalories, totalProtein };
  }, [meals]);

  const chartData = useMemo(() => {
    const slots = ["Breakfast", "Lunch", "Snacks", "Dinner"];
    return slots.map((slot) => {
      const matching = meals.filter((m) => m.slot === slot);
      return {
        slot,
        calories: matching.reduce((acc, item) => acc + Number(item.calories || 0), 0),
      };
    });
  }, [meals]);

  const saveMealEntry = useCallback(
    (rawName, slot, photo = "") => {
      const cleanName = String(rawName || "").trim();
      if (!cleanName) {
        setFormError("Please speak or type the meal you had.");
        return false;
      }

      setFormError("");
      const calc = estimateNutritionFromName(cleanName, slot);

      // An uploaded photo wins; otherwise use the matching meal-slot gallery image.
      const finalPhoto =
        photo ||
        selectedGalleryImageRef.current ||
        findMealGalleryItem(slot, cleanName)?.image ||
        "";

      setMeals((prevMeals) => {
        const next = [
          {
            id: Date.now(),
            meal: cleanName,
            slot,
            calories: calc.calories,
            protein: calc.protein,
            photoUrl: finalPhoto,
            loggedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
          ...prevMeals,
        ];
        persistDiet(next, waterGlassesRef.current);
        return next;
      });
      setMealName("");
      mealNameRef.current = "";
      setPhotoDataUrl("");
      photoDataUrlRef.current = "";
      setSelectedGalleryImage("");
      selectedGalleryImageRef.current = "";
      setMealPage(1);
      return true;
    },
    [persistDiet]
  );

  const attachPhotoFile = useCallback((file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Please choose an image file (JPG, PNG, WEBP).");
      return;
    }
    setFormError("");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoDataUrl(reader.result);
        photoDataUrlRef.current = reader.result;
        setVoiceFeedback("Photo uploaded automatically! Say 'save meal' or tap Save Meal.");
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    attachPhotoFile(file);
  };

  // Tap a gallery picture -> fills the meal name and selects its meal slot.
  const handlePickMeal = (item, slot) => {
    clearAutoSaveTimer();
    setMealSlot(slot);
    mealSlotRef.current = slot;
    setMealName(item.label);
    mealNameRef.current = item.label;
    setPhotoDataUrl("");
    photoDataUrlRef.current = "";
    setSelectedGalleryImage(item.image);
    selectedGalleryImageRef.current = item.image;
    setFormError("");
    setVoiceFeedback(`${item.label} selected for ${slot}. Tap Save Meal.`);
  };

  const processSpokenCommand = useCallback(
    (transcriptText) => {
      const cleaned = String(transcriptText || "").trim();
      if (!cleaned) return;

      const lower = cleaned.toLowerCase();
      const wantsUpload =
        /\b(upload photo|upload image|add photo|attach photo|photo upload|image upload)\b/.test(lower) ||
        /ఫోటో అప్‌లోడ్|ఫోటో వేయి|ఫోటో చేర్చు|फ़ोटो अपलोड|फोटो अपलोड|फोटो जोड़ो/.test(cleaned);

      const wantsSave =
        /\b(save meal|save it|save now|submit meal|record meal)\b/.test(lower) ||
        /సేవ్ చేయి|భోజనం సేవ్|मील सेव|खाना सेव|सेव करो/.test(cleaned);

      const detectedSlot = detectMealSlotFromSpeech(cleaned, mealSlotRef.current);
      if (detectedSlot !== mealSlotRef.current) {
        setMealSlot(detectedSlot);
        mealSlotRef.current = detectedSlot;
      }

      if (wantsUpload) {
        clearAutoSaveTimer();
        const stripped = cleanSpokenFood(
          stripSlotWordsFromMealText(
            cleaned
              .replace(/\b(upload photo|upload image|add photo|attach photo|photo upload|image upload)\b/gi, "")
              .replace(/ఫోటో అప్‌లోడ్|ఫోటో వేయి|ఫోటో చేర్చు|फ़ोटो अपलोड|फोटो अपलोड|फोटो जोड़ो/g, "")
          )
        );
        if (stripped) {
          setMealName(stripped);
          mealNameRef.current = stripped;
        }
        setVoiceFeedback(
          `Slot set to ${detectedSlot}. Opening photo picker—choose your meal image to upload automatically.`
        );
        photoInputRef.current?.click();
        return;
      }

      if (wantsSave) {
        if (voiceSaveLockRef.current) return;
        clearAutoSaveTimer();
        const stripped = cleanSpokenFood(
          stripSlotWordsFromMealText(
            cleaned
              .replace(/\b(save meal|save it|save now|submit meal|record meal)\b/gi, "")
              .replace(/సేవ్ చేయి|భోజనం సేవ్|मील सेव|खाना सेव|सेव करो/g, "")
          )
        );
        const candidateName = stripped || mealNameRef.current.trim();
        if (!candidateName) {
          setFormError("Tell me what food you ate first, then say 'save meal'.");
          return;
        }

        // Lock before saving so repeated browser speech events cannot add the same meal twice.
        voiceSaveLockRef.current = true;
        const currentSlot = mealSlotRef.current;
        const saved = saveMealEntry(candidateName, currentSlot, photoDataUrlRef.current);
        if (saved) {
          stopVoiceCapture();
          setVoiceFeedback(`Saved "${candidateName}" under ${currentSlot}!`);
        } else {
          voiceSaveLockRef.current = false;
        }
        return;
      }

      // Plain food sentence. Only final speech results reach this function.
      const foodOnly = cleanSpokenFood(stripSlotWordsFromMealText(cleaned)) || cleaned;
      setMealName(foodOnly);
      mealNameRef.current = foodOnly;

      clearAutoSaveTimer();
      const slotNow = mealSlotRef.current;
      const matched = findMealGalleryItem(slotNow, foodOnly);

      if (matched) {
        setVoiceFeedback(`Picked "${matched.label}" photo for ${slotNow}. Saving automatically…`);
        autoSaveTimerRef.current = setTimeout(() => {
          autoSaveTimerRef.current = null;
          if (voiceSaveLockRef.current) return;
          const name = mealNameRef.current.trim();
          const currentSlot = mealSlotRef.current;
          if (!name) return;

          // Set the lock synchronously before calling saveMealEntry.
          voiceSaveLockRef.current = true;
          const saved = saveMealEntry(name, currentSlot, photoDataUrlRef.current);
          if (saved) {
            setVoiceFeedback(`Saved "${name}" under ${currentSlot} with its photo. You can say your next meal.`);
            restartRecognitionSession();
          } else {
            voiceSaveLockRef.current = false;
          }
        }, AUTO_SAVE_DELAY_MS);
      }
    },
    [saveMealEntry, stopVoiceCapture, clearAutoSaveTimer, restartRecognitionSession]
  );

  const spawnMealRecognitionSession = useCallback(() => {
    const SpeechRecognition =
      typeof window !== "undefined" &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition || !listeningActiveRef.current) return;

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = SPEECH_LOCALE_MAP[profileRef.current?.language || "en"] || "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      // Browsers may resend the full results list and interim hypotheses.
      // Process only newly-added FINAL results, never interim/cumulative text.
      const finalParts = [];
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result?.[0]?.transcript?.trim();
        if (result?.isFinal && transcript) finalParts.push(transcript);
      }
      const finalTranscript = finalParts.join(" ").trim();
      if (finalTranscript && !voiceSaveLockRef.current) {
        processSpokenCommand(finalTranscript);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        stopVoiceCapture();
        setVoiceFeedback("");
        setFormError("Microphone permission was denied. Please allow mic access or type below.");
      }
    };

    recognition.onend = () => {
      if (listeningActiveRef.current) {
        setTimeout(() => {
          if (listeningActiveRef.current) {
            spawnMealRecognitionSession();
          }
        }, 200);
      }
    };

    try {
      recognition.start();
    } catch {
      // Retry on next cycle if still active
    }
  }, [processSpokenCommand, stopVoiceCapture]);

  useEffect(() => {
    spawnSessionRef.current = spawnMealRecognitionSession;
  }, [spawnMealRecognitionSession]);

  // 5-Minute Speech Recognition for Meal Entry
  const handleStartVoiceRecognition = useCallback(() => {
    if (listeningActiveRef.current) {
      stopVoiceCapture();
      setVoiceFeedback(
        mealNameRef.current.trim()
          ? `Speech captured ("${mealNameRef.current.trim()}"). Tap Save Meal when ready.`
          : "Voice listening stopped."
      );
      return;
    }

    const SpeechRecognition =
      typeof window !== "undefined" &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognition) {
      setFormError(
        "Voice recognition is not supported in this browser. Please type your meal manually below."
      );
      return;
    }

    setFormError("");
    voiceSaveLockRef.current = false;
    listeningActiveRef.current = true;
    setIsListening(true);
    setSecondsLeft(VOICE_LIMIT_SECONDS);
    setVoiceFeedback(
      "Tell what food you are taking (for example: today I ate idli sambar). I will pick the photo and save it. You can also say 'upload photo' or 'save meal'."
    );

    let remaining = VOICE_LIMIT_SECONDS;
    voiceTimerRef.current = setInterval(() => {
      remaining -= 1;
      setSecondsLeft(Math.max(0, remaining));
      if (remaining <= 0) {
        stopVoiceCapture();
        setVoiceFeedback("5-minute voice session ended. Tap Save Meal to record your meal.");
      }
    }, 1000);

    spawnMealRecognitionSession();
  }, [spawnMealRecognitionSession, stopVoiceCapture]);

  const handleAskWhatFood = useCallback(() => {
    const lang = profileRef.current?.language || "en";
    const typed = mealNameRef.current.trim();
    const currentSlot = mealSlotRef.current;
    const askText =
      lang === "te"
        ? typed
          ? `మీరు "${typed}" ${currentSlot} లో తింటున్నారా? ఫోటో అప్‌లోడ్ చేయాలన్నా సేవ్ చేయాలన్నా చెప్పండి.`
          : `ఈరోజు ${currentSlot} లో ఏ ఆహారం తీసుకుంటున్నారు? చెప్పండి.`
        : lang === "hi"
        ? typed
          ? `क्या आप "${typed}" ${currentSlot} में खा रही हैं? फ़ोटो अपलोड करना हो या सेव करना हो तो बताइए।`
          : `आज ${currentSlot} में आप क्या खाना खा रही हैं? बताइए।`
        : typed
        ? `Are you taking "${typed}" for ${currentSlot}? Say upload photo or save meal when ready.`
        : `What food are you taking for ${currentSlot} today? Tell me what you ate.`;

    speakHumanConversational({
      text: askText,
      lang,
      onStart: () => setIsSpeaking(true),
      onEnd: () => {
        setIsSpeaking(false);
        if (!listeningActiveRef.current) {
          handleStartVoiceRecognition();
        }
      },
    });
  }, [handleStartVoiceRecognition]);

  // Automatic human voice motto + spoken question + auto 5-minute voice recognition on page open
  useEffect(() => {
    if (!profile?.fullMotherPhone || !autoVoiceOn) return;

    const { script, promptText } = getPageMottoAndQuestion(
      "diet",
      profile.language || "en",
      profile.motherName || ""
    );

    let listenTimeoutId = null;

    const cleanupSpeech = speakHumanConversational({
      text: script,
      lang: profile.language || "en",
      onStart: () => {
        setIsSpeaking(true);
        setVoiceFeedback(promptText);
      },
      onEnd: () => {
        setIsSpeaking(false);
        listenTimeoutId = setTimeout(() => {
          handleStartVoiceRecognition();
        }, 350);
      },
    });

    return () => {
      if (listenTimeoutId) clearTimeout(listenTimeoutId);
      cleanupSpeech();
    };
  }, [profile?.fullMotherPhone, autoVoiceOn, handleStartVoiceRecognition]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    stopVoiceCapture();
    if (saveMealEntry(mealName, mealSlot, photoDataUrl)) {
      setVoiceFeedback("");
    }
  };

  const handleRemoveMeal = (id) => {
    const next = meals.filter((m) => m.id !== id);
    setMeals(next);
    persistDiet(next, waterGlasses);
  };

  const handleWaterChange = (delta) => {
    const nextWater = Math.max(0, Math.min(16, waterGlasses + delta));
    setWaterGlasses(nextWater);
    waterGlassesRef.current = nextWater;
    persistDiet(meals, nextWater);
  };

  const handleSpeakDiet = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    const lang = profile?.language || "en";
    const text =
      lang === "te"
        ? `ఈరోజు మీరు తీసుకున్న ఆహారం ద్వారా ${totals.totalCalories} కేలరీలు మరియు ${totals.totalProtein} గ్రాముల ప్రోటీన్ నమోదయ్యాయి.`
        : lang === "hi"
        ? `आज आपके भोजन से ${totals.totalCalories} कैलोरी और ${totals.totalProtein} ग्राम प्रोटीन दर्ज हुआ है।`
        : `From the meals you logged today, ${totals.totalCalories} calories and ${totals.totalProtein} grams of protein have been calculated.`;

    speakText(
      text,
      lang,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-100 flex items-center justify-center p-4">
        <div className="bg-white border border-pink-200 rounded-3xl p-8 max-w-md text-center shadow-lg">
          <Loader2 className="w-7 h-7 text-pink-600 animate-spin mx-auto mb-3" />
          <p className="text-pink-950 font-semibold mb-4">
            Load or create a mother profile to track daily meals.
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

  const caloriePercent = Math.min(
    100,
    Math.round((totals.totalCalories / targets.dailyCalories) * 100)
  );

  const totalMealPages = Math.max(1, Math.ceil(meals.length / MEALS_PER_PAGE));
  const safeMealPage = Math.min(mealPage, totalMealPages);
  const mealStartIdx = (safeMealPage - 1) * MEALS_PER_PAGE;
  const paginatedMeals = meals.slice(mealStartIdx, mealStartIdx + MEALS_PER_PAGE);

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
                <Utensils className="w-4 h-4 text-pink-600" />
                <span>My Daily Meals (Voice & Manual)</span>
              </h1>
              <p className="text-xs text-pink-600 font-medium">
                {profile.motherName} • Up to 5:00 Min Clear Voice or Manual Entry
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
              onClick={handleSpeakDiet}
              className="inline-flex items-center gap-1.5 bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
            >
              {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isSpeaking ? "Stop" : "Listen Summary"}</span>
            </button>
          </div>
        </header>
        <motion.section
  initial={{ opacity: 0, y: 16 }}
  animate={{ opacity: 1, y: 0 }}
  className="grid md:grid-cols-2 items-center gap-5 p-5 sm:p-8 rounded-[32px] bg-gradient-to-br from-purple-800 via-pink-600 to-rose-500 text-white shadow-xl"
>
  <div className="text-center md:text-left">
    <span className="inline-flex items-center gap-1.5 bg-white/20 rounded-full px-4 py-1.5 text-xs font-bold">
      <Heart className="w-3.5 h-3.5 fill-white" />
      బామ్మ ప్రేమతో
    </span>

    <h2 className="mt-4 text-2xl sm:text-4xl font-extrabold leading-snug">
      అమ్మా, భోజనం చేశావా తల్లీ?
    </h2>
    <p className="mt-2 text-sm sm:text-base text-pink-50">
      Eat on time, for you and your little one.
    </p>

    <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-2 text-sm font-semibold">
      <span className="bg-white/15 rounded-2xl px-4 py-2">
        🍽️ Meals today: {meals.filter((m) => new Date(m.id).toDateString() === new Date().toDateString()).length}
      </span>
      <span className="bg-white/15 rounded-2xl px-4 py-2">
        💧 Water: {waterGlasses} glasses
      </span>
    </div>

    <button
      type="button"
      onClick={handleAskWhatFood}
      className="mt-5 inline-flex items-center gap-2 bg-white text-pink-700 rounded-full px-6 py-3 text-sm font-bold shadow-lg hover:scale-105 transition cursor-pointer"
    >
      <Mic className="w-4 h-4" />
      Tell Amma what you ate
    </button>
  </div>

  <img
    src="/images/home/bonding.jpeg"
    alt="Grandmother lovingly caring for her pregnant granddaughter"
    className="w-full rounded-3xl border-4 border-white/40 shadow-2xl"
  />
</motion.section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-pink-200 rounded-3xl p-5 shadow-xs"
          >
            <div className="flex items-center justify-between text-pink-600 text-xs font-bold uppercase">
              <span>Auto Calories</span>
              <Flame className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-pink-950 mt-2">
              {totals.totalCalories}{" "}
              <span className="text-xs font-medium text-pink-600">
                / {targets.dailyCalories} kcal
              </span>
            </p>
            <div className="w-full h-2.5 bg-pink-100 rounded-full overflow-hidden mt-3">
              <div
                style={{ width: `${caloriePercent}%` }}
                className="h-full bg-gradient-to-r from-pink-500 to-rose-600 rounded-full transition-all"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
            className="bg-white border border-pink-200 rounded-3xl p-5 shadow-xs"
          >
            <div className="flex items-center justify-between text-pink-600 text-xs font-bold uppercase">
              <span>Auto Protein</span>
              <Sparkles className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-pink-950 mt-2">
              {totals.totalProtein}g{" "}
              <span className="text-xs font-medium text-pink-600">
                / {targets.proteinGoal}g goal
              </span>
            </p>
            <p className="text-xs text-pink-800/75 mt-2">
              Calculated automatically from the meals you log today.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="bg-gradient-to-br from-pink-500 to-rose-600 text-white rounded-3xl p-5 shadow-md flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-xs font-bold uppercase">
              <span>Hydration Tracker</span>
              <Droplets className="w-4 h-4 text-pink-100" />
            </div>
            <div className="flex items-center justify-between mt-3">
              <div>
                <p className="text-2xl font-bold">{waterGlasses} Glasses</p>
                <p className="text-xs text-pink-50">Target: 8–10 glasses daily</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleWaterChange(-1)}
                  className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 font-bold text-base cursor-pointer"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => handleWaterChange(1)}
                  className="w-8 h-8 rounded-xl bg-white text-pink-600 hover:bg-pink-50 font-bold text-base cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-pink-200 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="mb-1">
                <h2 className="text-base sm:text-lg font-bold text-pink-950">
                  Record What You Ate
                </h2>
              </div>
              <p className="text-xs text-pink-700/80 mb-3">
                Speak what you are eating, for example{" "}
                <strong>“today I ate idli sambar”</strong> — the matching meal photo is picked
                and saved automatically when it is in the selected gallery. You can also say <strong>“upload photo”</strong> or{" "}
                <strong>“save meal”</strong>, or type manually.
              </p>

              <AmmaMealGuide
                isSpeaking={isSpeaking}
                lang={profile.language || "en"}
                typedFood={mealName}
                slot={mealSlot}
                onAskFood={handleAskWhatFood}
              />

              <div className="bg-gradient-to-r from-pink-50 to-rose-50 border border-pink-200 rounded-2xl p-4 mb-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-center sm:text-left">
                  <p className="text-xs font-bold text-pink-950">
                    {isListening
                      ? `Listening — ${formatCountdown(secondsLeft)} left`
                      : "Hands-Free Voice Meal Entry (Up to 5:00 Mins)"}
                  </p>
                  <p className="text-[11px] text-pink-700/85 mt-0.5">
                    Say breakfast/lunch/snacks/dinner + food, “upload photo”, or
                    “save meal”
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleStartVoiceRecognition}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-sm transition shrink-0 cursor-pointer ${
                    isListening
                      ? "bg-rose-600 text-white animate-pulse"
                      : "bg-pink-600 hover:bg-pink-700 text-white"
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>
                    {isListening ? `Stop (${formatCountdown(secondsLeft)})` : "Tap & Speak (5m)"}
                  </span>
                </button>
              </div>

              {voiceFeedback && (
                <div className="mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800 px-3.5 py-2 rounded-xl text-xs font-medium">
                  {voiceFeedback}
                </div>
              )}

              <form onSubmit={handleManualSubmit} className="space-y-3.5 mb-5">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <select
                    value={mealSlot}
                    onChange={(e) => {
                      setMealSlot(e.target.value);
                      mealSlotRef.current = e.target.value;
                      setSelectedGalleryImage("");
                      selectedGalleryImageRef.current = "";
                    }}
                    className="sm:col-span-4 px-3 py-2.5 text-xs font-semibold rounded-xl border border-pink-200 bg-pink-50/40 focus:bg-white focus:outline-none focus:border-pink-500"
                  >
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Snacks">Snacks</option>
                    <option value="Dinner">Dinner</option>
                  </select>

                  <input
                    type="text"
                    placeholder="Spoken text appears here or type manually (e.g., Idli, Dal Rice)"
                    value={mealName}
                    onChange={(e) => {
                      setMealName(e.target.value);
                      mealNameRef.current = e.target.value;
                      setSelectedGalleryImage("");
                      selectedGalleryImageRef.current = "";
                    }}
                    className="sm:col-span-8 px-3.5 py-2.5 text-sm rounded-xl border border-pink-200 bg-pink-50/40 focus:bg-white focus:outline-none focus:border-pink-500"
                  />
                </div>

                {/* Meal picture gallery changes with Breakfast, Lunch, Snacks, or Dinner. */}
                {mealSlot && MEAL_GALLERIES[mealSlot] && (
                  <div className="bg-pink-50/60 border border-pink-200 rounded-2xl p-3">
                    <p className="text-xs font-bold text-pink-800 mb-2">
                      {mealSlot} Photos — tap one or say the food name
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-72 overflow-y-auto pr-1">
                      {MEAL_GALLERIES[mealSlot].map((item) => {
                        const selected = autoMealItem?.id === item.id || selectedGalleryImage === item.image;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handlePickMeal(item, mealSlot)}
                            className={`relative rounded-xl overflow-hidden border-2 text-left transition cursor-pointer bg-white ${
                              selected
                                ? "border-pink-600 ring-2 ring-pink-300"
                                : "border-pink-100 hover:border-pink-400"
                            }`}
                          >
                            <img
                              src={item.image}
                              alt={item.label}
                              loading="lazy"
                              onError={(e) => { e.currentTarget.style.visibility = "hidden"; }}
                              className="w-full h-16 sm:h-20 object-cover"
                            />
                            <span className="block px-1.5 py-1 text-[10px] sm:text-[11px] font-semibold text-pink-900 leading-tight">
                              {item.label}
                            </span>
                            {selected && (
                              <CheckCircle2 className="absolute top-1 right-1 w-4 h-4 text-white bg-pink-600 rounded-full" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 bg-pink-50/60 border border-pink-200 rounded-2xl p-3">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-pink-800 cursor-pointer">
                    <Camera className="w-4 h-4 text-pink-600" />
                    <span>{photoDataUrl ? "Change Meal Photo" : "Upload Meal Photo (Optional)"}</span>
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>

                  <div className="flex items-center gap-2 text-xs font-semibold text-pink-700 bg-white px-3 py-1.5 rounded-xl border border-pink-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-pink-600" />
                    <span>
                      Auto Calc: <strong>{autoPreview.calories} kcal</strong> •{" "}
                      <strong>{autoPreview.protein}g</strong> protein
                    </span>
                  </div>
                </div>

                {/* Auto-picked meal photo preview */}
                {!photoDataUrl && (selectedGalleryImage || autoMealItem) && (
                  <div className="flex items-center gap-3 bg-emerald-50/70 p-2.5 rounded-2xl border border-emerald-200">
                    <img
                      src={selectedGalleryImage || autoMealItem.image}
                      alt={autoMealItem?.label || mealName || "Selected meal"}
                      className="w-16 h-16 rounded-xl object-cover border border-emerald-200"
                    />
                    <div className="flex-1 text-xs text-emerald-900">
                      <p className="font-semibold">Photo selected: {autoMealItem?.label || mealName}</p>
                      <p className="text-emerald-800/80 mt-0.5">
                        It will be saved with your meal. Upload your own photo to replace it.
                      </p>
                    </div>
                  </div>
                )}

                {photoDataUrl && (
                  <div className="flex items-center gap-3 bg-pink-50/50 p-2.5 rounded-2xl border border-pink-200">
                    <img
                      src={photoDataUrl}
                      alt="Meal preview"
                      className="w-16 h-16 rounded-xl object-cover border border-pink-200"
                    />
                    <div className="flex-1 text-xs text-pink-900">
                      <p className="font-semibold">Meal photo uploaded</p>
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoDataUrl("");
                          photoDataUrlRef.current = "";
                        }}
                        className="text-rose-600 font-semibold mt-1 cursor-pointer"
                      >
                        Remove Photo
                      </button>
                    </div>
                  </div>
                )}

                {formError && <p className="text-xs text-rose-600">{formError}</p>}

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-semibold py-3 rounded-2xl shadow-md transition flex items-center justify-center gap-2 text-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Save Meal</span>
                </button>
              </form>

              <h3 className="text-xs font-bold text-pink-700 uppercase mb-2.5">
                Today's Meals Taken ({meals.length})
              </h3>

              {meals.length === 0 ? (
                <div className="text-center py-8 bg-pink-50/50 border border-dashed border-pink-200 rounded-2xl text-xs text-pink-700">
                  No meals recorded yet today. Tap <strong>Tap & Speak (5m)</strong> or enter what
                  you ate above.
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {paginatedMeals.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-pink-50/50 border border-pink-100"
                    >
                      <div className="flex items-center gap-3">
                        {item.photoUrl ? (
                          <img
                            src={item.photoUrl}
                            alt={item.meal}
                            className="w-12 h-12 rounded-xl object-cover border border-pink-200 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-white border border-pink-200 flex items-center justify-center text-pink-400 shrink-0">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-bold text-pink-950">{item.meal}</p>
                          <p className="text-xs text-pink-700/80">
                            {item.slot} {item.loggedAt ? `(${item.loggedAt})` : ""} •{" "}
                            <strong>{item.calories} kcal</strong> • {item.protein}g protein
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveMeal(item.id)}
                        aria-label="Remove meal"
                        className="p-2 text-pink-400 hover:text-rose-600 rounded-lg transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {meals.length > MEALS_PER_PAGE && (
              <div className="mt-4 pt-3 border-t border-pink-100 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setMealPage((p) => Math.max(1, p - 1))}
                  disabled={safeMealPage === 1}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-pink-200 bg-pink-50/60 text-pink-800 font-semibold disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
                <span className="font-semibold text-pink-900">
                  Page {safeMealPage} of {totalMealPages}
                </span>
                <button
                  type="button"
                  onClick={() => setMealPage((p) => Math.min(totalMealPages, p + 1))}
                  disabled={safeMealPage === totalMealPages}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-pink-200 bg-pink-50/60 text-pink-800 font-semibold disabled:opacity-40 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </section>

          <section className="lg:col-span-5 bg-white border border-pink-200 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-pink-950 mb-1">
                Calories by Meal Slot
              </h2>
              <p className="text-xs text-pink-700/75 mb-4">
                Breakdown across Breakfast, Lunch, Snacks, and Dinner
              </p>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#fbcfe8" />
                    <XAxis dataKey="slot" tick={{ fontSize: 11, fill: "#831843" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#831843" }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "14px",
                        borderColor: "#f9a8d4",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="calories" fill="#ec4899" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="mt-4 bg-pink-50/70 border border-pink-100 rounded-2xl p-3.5 text-xs text-pink-900">
              <p className="font-bold text-pink-700">Voice Shortcuts</p>
              <p className="mt-1 leading-relaxed">
                Say <strong>“today I ate idli sambar”</strong> — the matching meal photo is picked and the
                meal is saved automatically when it is in the selected gallery. Say{" "}
                <strong>Breakfast, Lunch, Snacks, or Dinner</strong> with your food to switch the
                dropdown, say <strong>“upload photo”</strong> to pick your own image, or say{" "}
                <strong>“save meal”</strong> to save right away.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}