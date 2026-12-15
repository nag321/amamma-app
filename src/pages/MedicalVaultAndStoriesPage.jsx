import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Sparkles,
  BookOpen,
  Heart,
  RefreshCw,
  X,
  Loader2,
  Mic,
  MicOff,
} from "lucide-react";
import { speakText, stopSpeech } from "../utils/countryAndSpeech";

/* -------------------------------------------------------------------------- */
/*  DATA                                                                      */
/* -------------------------------------------------------------------------- */

const CATEGORIES = [
  { id: "All", emoji: "🌸" },
  { id: "Mythology", emoji: "🪔" },
  { id: "Pride Leaders", emoji: "👑" },
  { id: "Chinna Kathalu", emoji: "🌿" },
  { id: "Moral Stories", emoji: "🕊️" },
  { id: "Motivational", emoji: "🌟" },
];

const CATEGORY_EMOJI = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c.emoji])
);

const LANGS = [
  { code: "en", label: "English" },
  { code: "te", label: "తెలుగు" },
  { code: "hi", label: "हिंदी" },
];

const SPEECH_LOCALE_MAP = {
  en: "en-IN",
  te: "te-IN",
  hi: "hi-IN",
};

const STORY_BANK = [
  {
    id: "myth-abhimanyu",
    category: "Mythology",
    en: {
      title: "Abhimanyu Listens in the Womb",
      summary: "A baby who heard a story before being born.",
      script:
        "Dear mother and little one, long ago in the Mahabharata, Subhadra rested while Arjuna spoke of brave strategies. Tiny Abhimanyu listened quietly inside her womb. Babies hear love, voices and stories even before they see the world. So listen with me, little one. Amma's voice is your first home.",
    },
    te: {
      title: "కడుపులోనే విన్న అభిమన్యుడు",
      summary: "పుట్టకముందే కథ విన్న పసిబిడ్డ.",
      script:
        "నా చిన్ని తల్లి, కడుపులో పాపాయి—మహాభారతంలో సుభద్ర విశ్రాంతి తీసుకుంటుండగా అర్జునుడు వీరత్వపు కథలు చెప్పాడు. చిన్ని అభిమన్యుడు కడుపులోనే నిశ్శబ్దంగా విన్నాడు. పుట్టకముందే బిడ్డలు ప్రేమను, మాటలను వింటారు. అమ్మ గొంతు నీ మొదటి ఇల్లు, ప్రశాంతంగా విను.",
    },
    hi: {
      title: "गर्भ में कहानी सुनता अभिमन्यु",
      summary: "जन्म से पहले कहानी सुनने वाला नन्हा बालक।",
      script:
        "प्यारी माँ और नन्हे शिशु, महाभारत में सुभद्रा आराम कर रही थीं और अर्जुन वीरता की बातें सुना रहे थे। नन्हा अभिमन्यु गर्भ में चुपचाप सुन रहा था। बच्चे जन्म से पहले ही प्यार और आवाज़ें महसूस करते हैं। इसलिए शांति से सुनिए, माँ की आवाज़ आपका पहला घर है।",
    },
  },
  {
    id: "myth-prahlada",
    category: "Mythology",
    en: {
      title: "Little Prahlada and Narada's Blessing",
      summary: "Gentle words that reach a baby's heart.",
      script:
        "Sweet daughter and baby, the sage Narada once spoke softly of kindness and devotion to Prahlada's mother. Little Prahlada, resting within, grew up with a heart full of faith and courage. Gentle words are seeds, my dear. Today Amma plants them in you both.",
    },
    te: {
      title: "చిన్ని ప్రహ్లాదుడు – నారదుని ఆశీస్సు",
      summary: "మృదువైన మాటలు బిడ్డ మనసును చేరే కథ.",
      script:
        "చిన్ని అమ్మాయి, పసిబిడ్డ—ప్రహ్లాదుని తల్లికి నారద మహర్షి దయ, భక్తి గురించి మెల్లగా చెప్పారు. కడుపులో ఉన్న ప్రహ్లాదుడు విశ్వాసం, ధైర్యంతో నిండిన హృదయంతో పెరిగాడు. మంచి మాటలు విత్తనాల్లాంటివి తల్లీ. ఈ రోజు అమ్మ ఆ విత్తనాలను మీ ఇద్దరిలో నాటుతోంది.",
    },
    hi: {
      title: "नन्हे प्रह्लाद और नारद जी का आशीर्वाद",
      summary: "कोमल बातें जो शिशु के मन तक पहुँचती हैं।",
      script:
        "प्यारी बेटी और नन्हे बच्चे, नारद मुनि ने प्रह्लाद की माता को प्रेम से दया और भक्ति की बातें सुनाई थीं। गर्भ में सुनता नन्हा प्रह्लाद विश्वास और साहस से भरा हृदय लेकर बड़ा हुआ। अच्छी बातें बीज की तरह होती हैं। आज माँ वही बीज आप दोनों में बो रही है।",
    },
  },
  {
    id: "leader-savitribai",
    category: "Pride Leaders",
    en: {
      title: "Savitribai Phule's Courage",
      summary: "Standing tall with wisdom, dignity and gentle strength.",
      script:
        "My dear daughter and little one listening safely inside, today Amma tells you about Savitribai Phule. With calm courage and kindness, she opened doors of learning for every girl and family. You are never alone on this journey. The strength of brave mothers lives in you too.",
    },
    te: {
      title: "సావిత్రిబాయి పూలే ధైర్యం",
      summary: "జ్ఞానం, ప్రేమ, ఆత్మగౌరవంతో నిలిచిన గొప్ప స్ఫూర్తి కథ.",
      script:
        "నా చిన్ని అమ్మాయి మరియు కడుపులో వింటున్న పసిబిడ్డకు అమ్మ చెబుతున్న కథ ఇది. సావిత్రిబాయి పూలే ఎంతో ప్రేమ, ధైర్యంతో అందరికీ చదువు వెలుగు పంచారు. అమ్మ తోడుగా ఉంది, నువ్వు ఎప్పుడూ ఒంటరి కాదు. నీలో గొప్ప మాతృత్వ శక్తి ఉంది.",
    },
    hi: {
      title: "सावित्रीबाई फुले की प्रेरणा",
      summary: "करुणा, साहस और आत्मसम्मान से भरी प्रेरणादायी कहानी।",
      script:
        "मेरी प्यारी बेटी और कोख में सुन रहे नन्हे बच्चे के लिए माँ यह कहानी सुना रही हैं। सावित्रीबाई फुले ने प्यार और हिम्मत से सबको शिक्षा की रोशनी दी। आप अकेली नहीं हैं, माँ और हर पीढ़ी की ताकत आपके साथ है।",
    },
  },
  {
    id: "leader-kalpana",
    category: "Pride Leaders",
    en: {
      title: "Kalpana Chawla's Starry Dream",
      summary: "Looking up with wonder and nurturing a bright future.",
      script:
        "My dear daughter and tiny one, Kalpana Chawla reached for the stars while staying rooted in humility. As you care for your little baby today, Amma holds your hand in spirit. You are strong, cherished, and never alone.",
    },
    te: {
      title: "కల్పనా చావ్లా ఆకాశ కల",
      summary: "కలలు, కృషి మరియు ఆశను నింపే స్ఫూర్తి కథ.",
      script:
        "నా బంగారు తల్లి, పసిబిడ్డ—కల్పనా చావ్లా ఆకాశంలోని తారలను చేరుకున్నారు. నీ కడుపులో పెరుగుతున్న బిడ్డతో పాటు నువ్వు కూడా ఎంతో విలువైనదానివి. అమ్మ తోడు ఎల్లప్పుడూ ఉంటుంది.",
    },
    hi: {
      title: "कल्पना चावला की उड़ान",
      summary: "सपनों, शांति और आगे बढ़ने की प्रेरणा।",
      script:
        "मेरी लाड़ली बेटी और नन्हे बच्चे, कल्पना चावला ने ऊँचाइयों को छुआ। आज आप अपने बच्चे को प्यार दे रही हैं। याद रखिए, आप अकेली नहीं हैं, माँ हर पल आपके साथ हैं।",
    },
  },
  {
    id: "chinna-banyan",
    category: "Chinna Kathalu",
    en: {
      title: "The Tender Banyan Shade",
      summary: "A short, soothing tale of shelter, warmth and belonging.",
      script:
        "Sweet daughter and little baby, in a quiet village stood a wide banyan tree giving cool shade to birds and travelers alike. Just like that loving shade, Amma holds you close with warmth and care. Rest easy. You belong to a circle of love.",
    },
    te: {
      title: "చల్లని మర్రి చెట్టు నీడ",
      summary: "ఆప్యాయత, ఓదార్పు మరియు తోడును తెలిపే చిన్న కథ.",
      script:
        "చిన్ని అమ్మాయి, కడుపులో ఉన్న పసిబిడ్డ—ఒక ఊరిలో పెద్ద మర్రి చెట్టు అందరికీ చల్లని నీడనిచ్చేది. ఆ నీడలాగే అమ్మ నీకు ఎల్లప్పుడూ అండగా ఉంటుంది. నువ్వు ఒంటరివి కాదమ్మా, ప్రతి క్షణం ప్రేమ నీతోనే ఉంది.",
    },
    hi: {
      title: "बरगद की मीठी छाँव",
      summary: "अपनापन, सुकून और साथ का एहसास कराने वाली छोटी कहानी।",
      script:
        "प्यारी बेटी और नन्हे शिशु, एक शांत गाँव का बरगद सबको ठंडी छाँव देता था। उसी ममता की तरह माँ भी हर कदम पर आपके साथ हैं। आप अकेली नहीं हैं, प्यार और सहारा हमेशा आपके पास है।",
    },
  },
  {
    id: "chinna-dew",
    category: "Chinna Kathalu",
    en: {
      title: "The Morning Dew & Baby Bird",
      summary: "Gentle beginnings and warm protection every dawn.",
      script:
        "Dear daughter and little baby, each morning a tiny drop of dew refreshes a green leaf while a mother bird sings softly nearby. You and your baby are wrapped in that same gentle care. You are never alone.",
    },
    te: {
      title: "ఉదయపు మంచు బిందువు",
      summary: "ప్రతి ఉదయం కొత్త ఆశను, తోడును పంచే చిన్న కథ.",
      script:
        "చిన్ని అమ్మాయి, పసిబిడ్డ—ఉదయం పూట మంచు బిందువు ఆకును చల్లగా పలకరిస్తుంది. అలాగే అమ్మ ప్రేమ ప్రతి ఉదయం నిన్ను, నీ బిడ్డను వెన్నంటి కాపాడుతుంది. నువ్వు ఒంటరి కాదు.",
    },
    hi: {
      title: "सुबह की ओस की बूँद",
      summary: "हर सुबह कोमल साथ और सुकून देने वाली छोटी कहानी।",
      script:
        "प्यारी बेटी और नन्हे बच्चे, सुबह की ओस की बूँद पत्तों को शीतलता देती है। माँ का प्यार भी हर दिन आपके और आपके बच्चे के साथ है। आप अकेली नहीं हैं।",
    },
  },
  {
    id: "moral-lantern",
    category: "Moral Stories",
    en: {
      title: "The Lantern of Patience",
      summary: "Small steady steps bring peace to both mother and child.",
      script:
        "Dear mother and little one, a gentle lamp does not rush the night. It simply glows softly until morning arrives. Take each breath slowly, my child. You are doing wonderfully, and Amma is right here beside you.",
    },
    te: {
      title: "ఓపిక అనే చిన్న దీపం",
      summary: "ప్రశాంతత, నమ్మకం మరియు మాతృత్వ ఆనందాన్ని పంచే నీతి కథ.",
      script:
        "నా చిన్ని తల్లి, కడుపులో పాపాయి—చిన్న దీపం చీకటిని తొందరపడకుండా మెల్లగా వెలిగిస్తుంది. అలాగే ప్రతి రోజును ప్రశాంతంగా స్వీకరించు. అమ్మ నీతోనే ఉంది, నువ్వు ఎప్పటికీ ఒంటరివి కాదు.",
    },
    hi: {
      title: "धैर्य का नन्हा दीपक",
      summary: "शांति, विश्वास और मातृत्व के जुड़ाव की सीख देने वाली कहानी।",
      script:
        "प्यारी माँ और नन्हे बच्चे, एक छोटा सा दीपक बिना जल्दबाज़ी किए कोमल रोशनी फैलाता है। धीरे-धीरे साँस लीजिए और मुस्कुराइए। आप अकेली नहीं हैं, माँ का प्यार और साथ हमेशा आपके साथ है।",
    },
  },
  {
    id: "moral-kindwords",
    category: "Moral Stories",
    en: {
      title: "Kind Words Like Warm Milk",
      summary: "Gentleness toward yourself nurtures both mother and baby.",
      script:
        "My dear daughter and little one, speak kindly to yourself today, just as a loving mother speaks to her child. Caring for yourself is caring for your baby. And Amma is right here with you.",
    },
    te: {
      title: "ప్రేమతో కూడిన మాటలు",
      summary: "నిన్ను నువ్వు ప్రేమించుకోవడం, బిడ్డను కాపాడుకోవడం గురించిన కథ.",
      script:
        "నా చిన్ని అమ్మాయి, పసిబిడ్డ—అమ్మ బిడ్డను ఎలా ప్రేమగా చూసుకుంటుందో, అలాగే నువ్వు కూడా నిన్ను నువ్వు ప్రేమగా చూసుకోవాలి. అమ్మ ఎల్లప్పుడూ నీ తోడుగా ఉంటుంది.",
    },
    hi: {
      title: "ममता भरे शब्द",
      summary: "खुद का ख्याल रखने और सुकून पाने की सीख।",
      script:
        "प्यारी बेटी और नन्हे बच्चे, जैसे माँ बच्चे से प्यार से बोलती है, वैसे ही खुद से भी प्यार से पेश आइए। आप अकेली नहीं हैं, माँ हमेशा आपके साथ हैं।",
    },
  },
  {
    id: "motive-seed",
    category: "Motivational",
    en: {
      title: "The Little Seed",
      summary: "Slow, quiet growth is still growth.",
      script:
        "Dear daughter and little one, a tiny seed sleeps in dark soil and thinks it is alone. But slowly it pushes upward, one patient day at a time, until it greets the sun. You are growing too, step by step. Amma believes in you both.",
    },
    te: {
      title: "చిన్న విత్తనం కథ",
      summary: "మెల్లగా ఎదగడం కూడా గొప్ప ఎదుగుదలే.",
      script:
        "నా బంగారు తల్లి, పసిబిడ్డ—చిన్న విత్తనం చీకటి మట్టిలో తనకు తానే ఒంటరినని అనుకుంటుంది. కానీ రోజు రోజుకూ మెల్లగా పైకి ఎదిగి సూర్యుని కలుస్తుంది. నువ్వు కూడా అడుగడుగునా ఎదుగుతున్నావు. అమ్మ మీ ఇద్దరినీ నమ్ముతోంది.",
    },
    hi: {
      title: "नन्हा बीज",
      summary: "धीरे-धीरे बढ़ना भी बढ़ना ही है।",
      script:
        "प्यारी बेटी और नन्हे बच्चे, एक छोटा बीज अँधेरी मिट्टी में खुद को अकेला समझता है। पर रोज़ धीरे-धीरे ऊपर बढ़कर वह सूरज से मिलता है। आप भी कदम-कदम बढ़ रही हैं। माँ को आप दोनों पर पूरा विश्वास है।",
    },
  },
  {
    id: "motive-ant",
    category: "Motivational",
    en: {
      title: "The Ant and the Hill",
      summary: "Strength is rising gently every time you fall.",
      script:
        "Sweet daughter and baby, a little ant carried a grain bigger than itself up a tall hill. It fell many times, yet it smiled and tried again. Strength is not never falling. It is rising gently every time. Amma is proud of you.",
    },
    te: {
      title: "చిన్న చీమ ఎక్కిన కొండ",
      summary: "పడినా ప్రతిసారీ లేవడమే నిజమైన బలం.",
      script:
        "చిన్ని అమ్మాయి, పాపాయి—ఒక చిన్న చీమ తన కంటే పెద్ద ధాన్యాన్ని ఎత్తైన కొండపైకి మోసింది. ఎన్నోసార్లు జారిపడింది, అయినా నవ్వుతూ మళ్లీ ప్రయత్నించింది. పడకపోవడం బలం కాదు, ప్రతిసారీ లేవడమే బలం. అమ్మకు నీ మీద గర్వంగా ఉంది.",
    },
    hi: {
      title: "नन्ही चींटी की चढ़ाई",
      summary: "हर बार गिरकर फिर उठना ही असली ताकत है।",
      script:
        "मेरी लाड़ली और नन्हे शिशु, एक छोटी चींटी अपने से बड़ा दाना लेकर ऊँचे टीले पर चढ़ रही थी। वह कई बार गिरी, फिर भी मुस्कुराकर फिर कोशिश की। ताकत गिरने से न डरना नहीं, हर बार उठ खड़े होना है। माँ को आप पर गर्व है।",
    },
  },
];

/* -------------------------------------------------------------------------- */
/*  HELPERS                                                                   */
/* -------------------------------------------------------------------------- */

const LANG_LABEL = Object.fromEntries(LANGS.map((l) => [l.code, l.label]));

function localize(story, lang) {
  const code = story[lang] ? lang : "en";
  return {
    id: story.id,
    category: story.category,
    langCode: code,
    languageLabel: LANG_LABEL[code],
    ...story[code],
  };
}

function splitSentences(text) {
  return (text.match(/[^.!?।]+[.!?।]*/g) || [text])
    .map((s) => s.trim())
    .filter(Boolean);
}

function dayNumber() {
  const d = new Date();
  return Math.floor(
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000
  );
}

function detectCategoryFromSpeech(spokenText, fallback = "Chinna Kathalu") {
  const text = String(spokenText || "").trim();
  const lower = text.toLowerCase();

  if (
    /\b(mythology|myth|abhimanyu|prahlada|mahabharata|purana)\b/.test(lower) ||
    /పురాణ|అభిమన్యు|ప్రహ్లాద|మహాభారత|पौराणिक|अभिमन्यु|प्रह्लाद|महाभारत/.test(text)
  ) {
    return "Mythology";
  }
  if (
    /\b(pride|leader|leaders|savitribai|kalpana|rani|freedom)\b/.test(lower) ||
    /నాయకు|సావిత్రిబాయి|కల్పన|రాణి|नेता|सावित्रीबाई|कल्पना|रानी/.test(text)
  ) {
    return "Pride Leaders";
  }
  if (
    /\b(chinna|small|short|banyan|dew|river|baby story)\b/.test(lower) ||
    /చిన్న కథ|చిన్న|మర్రి|మంచు|छोटी कहानी|छोटी|बरगद|ओस/.test(text)
  ) {
    return "Chinna Kathalu";
  }
  if (
    /\b(moral|kind|patience|lantern|lesson)\b/.test(lower) ||
    /నీతి|ఓపిక|దయ|నైతిక|सीख|धैर्य|दया|नैतिक/.test(text)
  ) {
    return "Moral Stories";
  }
  if (
    /\b(motivat|inspire|seed|ant|strong|courage|hope)\b/.test(lower) ||
    /స్ఫూర్తి|ధైర్యం|విత్తనం|చీమ|प्रेरणा|हिम्मत|बीज|चींटी/.test(text)
  ) {
    return "Motivational";
  }

  return fallback;
}

function getAskPrompt(lang, motherName) {
  const namePart = motherName ? `${motherName}, ` : "";
  if (lang === "te") {
    return `${namePart}చిన్ని తల్లి, నీకు మరియు కడుపులో పాపాయికి ఏ కథ వినాలని ఉంది? పురాణ కథలా, చిన్ని కథలా, నీతి కథలా, స్ఫూర్తి కథలా లేక నాయకుల కథలా చెప్పండి.`;
  }
  if (lang === "hi") {
    return `${namePart}प्यारी बेटी, आपको और नन्हे शिशु को कौन सी कहानी सुननी है? पौराणिक कथा, छोटी कहानी, नैतिक कहानी, प्रेरणादायक या महान हस्तियों की कहानी—बोलिए।`;
  }
  return `${namePart}sweet daughter, which story would you and your little baby love to hear? Tell me if you want Mythology, Pride Leaders, Chinna Kathalu, Moral Stories, or Motivational.`;
}

function buildFallbackStory(category, lang, topicHint = "", index = 0) {
  const safeCat =
    category && category !== "All" ? category : "Chinna Kathalu";
  const matching = STORY_BANK.filter((s) => s.category === safeCat);
  const bankPick =
    matching[index % Math.max(1, matching.length)] || STORY_BANK[0];
  const localized = localize(bankPick, lang);

  const cleanTopic = String(topicHint || "").trim();
  if (!cleanTopic) return localized;

  if (lang === "te") {
    return {
      ...localized,
      id: `custom-${Date.now()}`,
      title: `${localized.title} (${cleanTopic})`,
      summary: `"${cleanTopic}" కోసం అమ్మ ప్రేమతో చెప్పే కథ.`,
      script: `నా చిన్ని తల్లి, కడుపులో పాపాయి—నువ్వు "${cleanTopic}" గురించి అడిగావు కదా. అమ్మ ఎప్పుడూ నీ తోడుగా ఉంటుంది, నువ్వు ఒంటరివి కాదు. ${localized.script}`,
    };
  }
  if (lang === "hi") {
    return {
      ...localized,
      id: `custom-${Date.now()}`,
      title: `${localized.title} (${cleanTopic})`,
      summary: `"${cleanTopic}" पर माँ की प्यार भरी कहानी।`,
      script: `प्यारी बेटी और नन्हे शिशु—आपने "${cleanTopic}" के बारे में कहा। माँ हमेशा आपके साथ हैं, आप अकेली नहीं हैं। ${localized.script}`,
    };
  }
  return {
    ...localized,
    id: `custom-${Date.now()}`,
    title: `${localized.title} (${cleanTopic})`,
    summary: `A loving story shaped around "${cleanTopic}".`,
    script: `My dear daughter and little one, you asked about "${cleanTopic}". Amma is right here beside you, and you are never alone. ${localized.script}`,
  };
}

const fillBox = { transformBox: "fill-box", transformOrigin: "center" };

/* -------------------------------------------------------------------------- */
/*  ILLUSTRATION: Amma telling a story to a mother-to-be                      */
/* -------------------------------------------------------------------------- */

function StoryTimeIllustration({ isSpeaking }) {
  const skin = "#f2b48a";

  return (
    <svg
      viewBox="0 0 400 260"
      className="w-full h-auto rounded-2xl border border-pink-200"
      role="img"
      aria-label="Amma sits and tells a story to a pregnant woman. The baby inside listens."
    >
      <defs>
        <linearGradient id="roomBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdf2f8" />
          <stop offset="1" stopColor="#ffe4e6" />
        </linearGradient>
        <radialGradient id="lampGlow">
          <stop offset="0" stopColor="#fde68a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="wombGlow">
          <stop offset="0" stopColor="#fff7f7" />
          <stop offset="1" stopColor="#fecdd3" />
        </radialGradient>
      </defs>

      <rect width="400" height="260" fill="url(#roomBg)" />

      <path
        d="M165 88 V54 Q165 22 200 22 Q235 22 235 54 V88 Z"
        fill="#312e81"
        stroke="#f9a8d4"
        strokeWidth="4"
      />
      <circle cx="212" cy="46" r="9" fill="#fef9c3" />
      <circle cx="217" cy="43" r="8" fill="#312e81" />
      {[
        [183, 40, 0],
        [190, 64, 0.6],
        [222, 68, 1.2],
        [200, 32, 1.8],
      ].map(([x, y, d], i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r="1.8"
          fill="#fef9c3"
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: d }}
        />
      ))}

      <line x1="44" y1="0" x2="44" y2="40" stroke="#be185d" strokeWidth="1.5" />
      <motion.circle
        cx="44"
        cy="56"
        r="46"
        fill="url(#lampGlow)"
        animate={{ opacity: [0.75, 1, 0.75] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      <path
        d="M34 40 H54 L58 62 H30 Z"
        fill="#fbbf24"
        stroke="#b45309"
        strokeWidth="1.5"
      />

      <rect y="214" width="400" height="46" fill="#fce7f3" />
      <ellipse cx="200" cy="232" rx="178" ry="24" fill="#f9a8d4" />
      <ellipse
        cx="200"
        cy="232"
        rx="152"
        ry="16"
        fill="#fbcfe8"
        stroke="#f472b6"
        strokeDasharray="4 4"
      />

      {/* ------------------------------ AMMA ------------------------------ */}
      <ellipse cx="105" cy="222" rx="52" ry="14" fill="#9d174d" />
      <path
        d="M62 222 Q58 165 105 152 Q152 165 148 222 Z"
        fill="#db2777"
      />
      <path
        d="M105 152 Q135 170 150 215 L136 220 Q125 180 100 160 Z"
        fill="#fbcfe8"
        opacity="0.8"
      />

      <motion.g
        animate={isSpeaking ? { rotate: [-1.5, 1.5, -1.5] } : { rotate: 0 }}
        transition={{ duration: 2.4, repeat: isSpeaking ? Infinity : 0 }}
        style={fillBox}
      >
        <rect
          x="82"
          y="186"
          width="46"
          height="28"
          rx="3"
          fill="#fff7ed"
          stroke="#9d174d"
          strokeWidth="1.5"
        />
        <line x1="105" y1="186" x2="105" y2="214" stroke="#9d174d" strokeWidth="1.5" />
        <line x1="88" y1="194" x2="100" y2="194" stroke="#f9a8d4" strokeWidth="1.5" />
        <line x1="88" y1="200" x2="100" y2="200" stroke="#f9a8d4" strokeWidth="1.5" />
        <line x1="110" y1="194" x2="122" y2="194" stroke="#f9a8d4" strokeWidth="1.5" />
        <line x1="110" y1="200" x2="122" y2="200" stroke="#f9a8d4" strokeWidth="1.5" />
      </motion.g>

      <path
        d="M78 172 Q70 190 86 202"
        stroke={skin}
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />

      <motion.g
        animate={isSpeaking ? { rotate: [-6, 9, -6] } : { rotate: 0 }}
        transition={{
          duration: 1.8,
          repeat: isSpeaking ? Infinity : 0,
          ease: "easeInOut",
        }}
        style={{ transformBox: "view-box", transformOrigin: "132px 170px" }}
      >
        <path
          d="M132 170 Q150 178 158 192"
          stroke={skin}
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="158" cy="193" r="5.5" fill={skin} />
      </motion.g>

      <motion.g
        animate={
          isSpeaking
            ? { rotate: [-2.5, 2.5, -2.5], y: [0, -1.5, 0] }
            : { rotate: 0, y: 0 }
        }
        transition={{
          duration: 1.6,
          repeat: isSpeaking ? Infinity : 0,
          ease: "easeInOut",
        }}
        style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
      >
        <rect x="99" y="138" width="12" height="16" fill={skin} />
        <circle cx="105" cy="88" r="10" fill="#d1d5db" stroke="#9ca3af" />
        <circle cx="105" cy="122" r="22" fill={skin} />
        <path
          d="M82 120 Q82 92 105 92 Q128 92 128 120 Q118 104 105 104 Q92 104 82 120 Z"
          fill="#d1d5db"
        />
        <circle cx="105" cy="112" r="2.4" fill="#dc2626" />
        <circle
          cx="97"
          cy="122"
          r="6.5"
          fill="#fff"
          fillOpacity="0.35"
          stroke="#7c2d12"
          strokeWidth="1.4"
        />
        <circle
          cx="113"
          cy="122"
          r="6.5"
          fill="#fff"
          fillOpacity="0.35"
          stroke="#7c2d12"
          strokeWidth="1.4"
        />
        <line x1="103.5" y1="122" x2="106.5" y2="122" stroke="#7c2d12" strokeWidth="1.4" />
        <circle cx="97" cy="122" r="2" fill="#31102f" />
        <circle cx="113" cy="122" r="2" fill="#31102f" />
        <circle cx="92" cy="130" r="3" fill="#fda4af" opacity="0.6" />
        <circle cx="118" cy="130" r="3" fill="#fda4af" opacity="0.6" />
        <motion.ellipse
          cx="105"
          cy="134"
          rx="5"
          ry="1.8"
          fill="#be123c"
          animate={
            isSpeaking
              ? { ry: [1.6, 4.4, 2, 3.8, 1.6] }
              : { ry: 1.8 }
          }
          transition={{ duration: 0.6, repeat: isSpeaking ? Infinity : 0 }}
        />
      </motion.g>

      {/* ------------------------ MOTHER-TO-BE ---------------------------- */}
      <ellipse cx="292" cy="222" rx="52" ry="14" fill="#0f766e" />
      <path
        d="M248 222 Q244 168 292 154 Q340 168 336 222 Z"
        fill="#14b8a6"
      />

      <motion.g
        animate={{ scale: [1, 1.03, 1] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        style={fillBox}
      >
        <circle
          cx="292"
          cy="198"
          r="34"
          fill="#2dd4bf"
          stroke="#0f766e"
          strokeWidth="1.5"
        />
        <motion.circle
          cx="292"
          cy="198"
          r="25"
          fill="url(#wombGlow)"
          stroke="#fb7185"
          strokeWidth="1.5"
          strokeDasharray="3 3"
          animate={
            isSpeaking ? { scale: [1, 1.08, 1] } : { scale: [1, 1.03, 1] }
          }
          transition={{ duration: isSpeaking ? 0.9 : 2.4, repeat: Infinity }}
          style={fillBox}
        />
        <motion.g
          animate={
            isSpeaking
              ? { rotate: [-5, 5, -5], y: [0, -1.5, 0] }
              : { rotate: [-2, 2, -2] }
          }
          transition={{
            duration: isSpeaking ? 1.1 : 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={fillBox}
        >
          <ellipse cx="296" cy="206" rx="10" ry="8" fill="#fdba9a" />
          <circle cx="288" cy="193" r="8.5" fill="#fdba9a" />
          <circle cx="280" cy="203" r="3" fill="#fdba9a" />
          <circle cx="304" cy="214" r="3" fill="#fdba9a" />
          <path
            d="M284 193 q2.4 2.4 4.8 0"
            stroke="#7c2d12"
            strokeWidth="1.2"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M287 197 q2 1.6 4 0"
            stroke="#be123c"
            strokeWidth="1.1"
            fill="none"
            strokeLinecap="round"
          />
        </motion.g>
      </motion.g>

      <path
        d="M262 172 Q254 200 276 218"
        stroke={skin}
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M322 172 Q330 200 308 218"
        stroke={skin}
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="277" cy="218" r="5" fill={skin} />
      <circle cx="307" cy="218" r="5" fill={skin} />

      <motion.g
        animate={{ rotate: isSpeaking ? [0, -4, 0] : [0, -1.5, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
      >
        <rect x="286" y="138" width="12" height="16" fill={skin} />
        <path
          d="M312 118 Q327 150 316 182"
          stroke="#1f1235"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="316" cy="184" r="4" fill="#f472b6" />
        <circle cx="292" cy="122" r="21" fill={skin} />
        <path
          d="M270 122 Q270 96 292 96 Q314 96 314 122 Q302 106 292 106 Q280 106 270 122 Z"
          fill="#1f1235"
        />
        <circle cx="302" cy="99" r="6" fill="#f472b6" />
        <circle cx="302" cy="99" r="2.5" fill="#fde047" />
        <circle cx="292" cy="113" r="2.4" fill="#dc2626" />
        <path
          d="M282 124 Q286 119 290 124"
          stroke="#3b0a2e"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M294 124 Q298 119 302 124"
          stroke="#3b0a2e"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="281" cy="131" r="3" fill="#fda4af" opacity="0.7" />
        <circle cx="303" cy="131" r="3" fill="#fda4af" opacity="0.7" />
        <path
          d="M285 133 Q292 140 299 133"
          stroke="#be123c"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      </motion.g>

      {isSpeaking &&
        [0, 0.55, 1.1].map((delay) => (
          <motion.path
            key={delay}
            d="M168 118 Q178 130 168 142"
            stroke="#ec4899"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            initial={{ opacity: 0 }}
            animate={{
              x: [0, 118],
              y: [0, 62],
              opacity: [0, 1, 0],
              scale: [0.8, 1.25, 1.4],
            }}
            transition={{
              duration: 1.8,
              repeat: Infinity,
              delay,
              ease: "easeOut",
            }}
            style={fillBox}
          />
        ))}

      {[
        [270, 0],
        [292, 0.7],
        [314, 1.4],
      ].map(([x, d]) => (
        <motion.text
          key={x}
          x={x}
          y="170"
          fontSize="14"
          fill="#f43f5e"
          textAnchor="middle"
          initial={{ opacity: 0 }}
          animate={{
            y: [170, 135],
            opacity: isSpeaking ? [0, 1, 0] : [0, 0.5, 0],
          }}
          transition={{
            duration: isSpeaking ? 2.4 : 4,
            repeat: Infinity,
            delay: d,
          }}
        >
          ♥
        </motion.text>
      ))}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  STORY SCENE (opens when a story is tapped or dynamically requested)       */
/* -------------------------------------------------------------------------- */

function StoryScene({
  story,
  motherName,
  isSpeaking,
  isGenerating,
  activeSentence,
  onTogglePlay,
  onNext,
  onClose,
}) {
  const sentences = useMemo(() => splitSentences(story.script), [story.script]);
  const caption =
    activeSentence >= 0 && sentences[activeSentence]
      ? sentences[activeSentence]
      : story.summary;

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-pink-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={story.title}
        className="w-full max-w-2xl max-h-[96vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl border border-pink-200 shadow-2xl p-4 sm:p-5 space-y-4"
        initial={{ y: 48, scale: 0.97 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 48, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 bg-pink-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                <Heart className="w-3 h-3 fill-white" />
                Amma is telling a story
              </span>
              <span className="text-[11px] font-bold text-pink-800 bg-pink-50 border border-pink-200 px-2.5 py-0.5 rounded-full">
                {CATEGORY_EMOJI[story.category] || "🌸"} {story.category} •{" "}
                {story.languageLabel}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-pink-950 leading-snug">
              {story.title}
            </h2>
            <p className="text-xs text-pink-600 font-medium">
              For{" "}
              {motherName
                ? `${motherName} & Little One`
                : "Mother & Little One"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close story"
            className="p-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <StoryTimeIllustration isSpeaking={isSpeaking} />

        <div className="bg-pink-50 border border-pink-200 rounded-2xl px-4 py-3 min-h-[92px] flex items-center justify-center text-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={`${story.id}-${activeSentence}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="text-sm sm:text-base font-semibold text-pink-950 leading-relaxed"
            >
              “{caption}”
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition cursor-pointer ${
              isSpeaking
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-pink-600 hover:bg-pink-700"
            }`}
          >
            {isSpeaking ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>Listen with Baby</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white hover:bg-pink-100 disabled:opacity-70 text-pink-700 border border-pink-200 transition cursor-pointer"
          >
            {isGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            <span>{isGenerating ? "Amma is thinking…" : "New Story"}</span>
          </button>
        </div>

        <p className="text-xs sm:text-sm text-pink-900/80 leading-relaxed">
          {sentences.map((s, i) => (
            <span
              key={i}
              className={`transition-colors rounded px-0.5 ${
                i === activeSentence
                  ? "bg-pink-200 text-pink-950 font-semibold"
                  : ""
              }`}
            >
              {s}{" "}
            </span>
          ))}
        </p>
      </motion.div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  AI STORY SERVICE                                                          */
/* -------------------------------------------------------------------------- */

const STORY_API_URL = "/api/generate-story";
const STORAGE_KEY = "amma_generated_stories_v1";
const MAX_SAVED = 40;
const CATEGORY_IDS = CATEGORIES.filter((c) => c.id !== "All").map((c) => c.id);

function todayKey() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function loadSaved() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function persistSaved(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_SAVED)));
  } catch {
    /* storage full or blocked */
  }
}

async function requestStory({
  category,
  lang,
  daily,
  topic = "",
  avoidTitles = [],
}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch(STORY_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category,
        lang,
        daily,
        topic,
        dateKey: todayKey(),
        avoidTitles,
      }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Story service returned ${res.status}`);
    const data = await res.json();
    if (!data?.title || !data?.script) throw new Error("Incomplete story");
    return {
      title: String(data.title).trim(),
      summary: String(data.summary || "").trim(),
      script: String(data.script).trim(),
    };
  } finally {
    clearTimeout(timer);
  }
}

function makeStory({ category, lang, title, summary, script, id }) {
  const code = LANG_LABEL[lang] ? lang : "en";
  return {
    id: id || `gen-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    category,
    langCode: code,
    languageLabel: LANG_LABEL[code],
    title,
    summary,
    script,
  };
}

/* -------------------------------------------------------------------------- */
/*  PAGE                                                                      */
/* -------------------------------------------------------------------------- */

export default function BondingStoriesPage() {
  const [profile, setProfile] = useState(null);
  const [lang, setLang] = useState("en");
  const [category, setCategory] = useState("All");
  const [savedStories, setSavedStories] = useState(loadSaved);
  const [dailyStory, setDailyStory] = useState(null);
  const [openStoryId, setOpenStoryId] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSentence, setActiveSentence] = useState(-1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [notice, setNotice] = useState("");

  // Dynamic voice/text request state where Amma asks which story the user wants
  const [requestedTopic, setRequestedTopic] = useState("");
  const [isListeningRequest, setIsListeningRequest] = useState(false);

  const timersRef = useRef([]);
  const recognitionRef = useRef(null);
  const fallbackCursorRef = useRef(0);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const stopAll = useCallback(() => {
    clearTimers();
    stopSpeech();
    setIsSpeaking(false);
    setActiveSentence(-1);
  }, [clearTimers]);

  useEffect(() => {
    try {
      const user = JSON.parse(
        localStorage.getItem("amma_user_profile") || "null"
      );
      setProfile(user);
      if (user?.language && LANG_LABEL[user.language]) {
        setLang(user.language);
      }
    } catch {
      setProfile(null);
    }
    return () => {
      stopAll();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          /* ignore */
        }
      }
    };
  }, [stopAll]);

  const speakStory = useCallback(
    (story) => {
      stopAll();
      const sentences = splitSentences(story.script);
      let elapsed = 0;

      sentences.forEach((s, i) => {
        const t = setTimeout(() => setActiveSentence(i), elapsed);
        timersRef.current.push(t);
        const words = s.trim().split(/\s+/).length;
        elapsed += Math.max(1400, words * 360);
      });

      speakText(
        story.script,
        story.langCode,
        () => setIsSpeaking(true),
        () => {
          clearTimers();
          setIsSpeaking(false);
          setActiveSentence(-1);
        }
      );
    },
    [stopAll, clearTimers]
  );

  useEffect(() => {
    let cancelled = false;
    const dailyCategory = CATEGORY_IDS[dayNumber() % CATEGORY_IDS.length];

    requestStory({ category: dailyCategory, lang, daily: true })
      .then((g) => {
        if (cancelled) return;
        setDailyStory(
          makeStory({
            id: `daily-${todayKey()}-${lang}`,
            category: dailyCategory,
            lang,
            ...g,
          })
        );
      })
      .catch(() => {
        if (!cancelled) setDailyStory(null);
      });

    return () => {
      cancelled = true;
    };
  }, [lang]);

  const stories = useMemo(() => {
    const generated = savedStories
      .filter((s) => s.langCode === lang)
      .map((s) => ({ ...s, languageLabel: LANG_LABEL[lang] }));

    const builtins = STORY_BANK.map((s) => localize(s, lang));
    const fallbackDaily =
      dailyStory || builtins[dayNumber() % builtins.length];

    const list = [
      { ...fallbackDaily, isDaily: true },
      ...generated,
      ...builtins,
    ];

    return category === "All"
      ? list
      : list.filter((s) => s.category === category);
  }, [savedStories, lang, category, dailyStory]);

  const openStory = useMemo(
    () => (openStoryId ? stories.find((s) => s.id === openStoryId) || null : null),
    [openStoryId, stories]
  );

  const openAndPlay = useCallback(
    (story) => {
      setOpenStoryId(story.id);
      speakStory(story);
    },
    [speakStory]
  );

  const createAndOpenStory = useCallback(
    async ({ targetCategory, topicText = "" }) => {
      if (isGenerating) return;
      const chosenCategory =
        targetCategory && targetCategory !== "All"
          ? targetCategory
          : CATEGORY_IDS[fallbackCursorRef.current % CATEGORY_IDS.length];

      setIsGenerating(true);
      setNotice("");

      const avoidTitles = [
        ...savedStories.map((s) => s.title),
        ...STORY_BANK.map((s) => s[lang]?.title).filter(Boolean),
      ];

      try {
        const g = await requestStory({
          category: chosenCategory,
          lang,
          daily: false,
          topic: topicText,
          avoidTitles,
        });
        const story = makeStory({ category: chosenCategory, lang, ...g });
        setSavedStories((prev) => {
          const next = [story, ...prev].slice(0, MAX_SAVED);
          persistSaved(next);
          return next;
        });
        if (category !== "All" && category !== chosenCategory) {
          setCategory(chosenCategory);
        }
        openAndPlay(story);
      } catch {
        const fallback = buildFallbackStory(
          chosenCategory,
          lang,
          topicText,
          fallbackCursorRef.current
        );
        fallbackCursorRef.current += 1;
        setSavedStories((prev) => {
          const next = [fallback, ...prev].slice(0, MAX_SAVED);
          persistSaved(next);
          return next;
        });
        if (category !== "All" && category !== chosenCategory) {
          setCategory(chosenCategory);
        }
        setNotice(
          "Playing from Amma's warm story collection while offline."
        );
        openAndPlay(fallback);
      } finally {
        setIsGenerating(false);
      }
    },
    [isGenerating, savedStories, lang, category, openAndPlay]
  );

  const handleAmmaAskAndListen = useCallback(() => {
    const promptLine = getAskPrompt(lang, profile?.motherName || "");
    stopAll();
    setNotice(promptLine);

    const SpeechRecognition =
      typeof window !== "undefined" &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    speakText(
      promptLine,
      lang,
      () => setIsSpeaking(true),
      () => {
        setIsSpeaking(false);
        if (!SpeechRecognition) return;

        try {
          if (recognitionRef.current) {
            recognitionRef.current.stop();
          }
          const rec = new SpeechRecognition();
          recognitionRef.current = rec;
          rec.lang = SPEECH_LOCALE_MAP[lang] || "en-IN";
          rec.interimResults = false;
          rec.maxAlternatives = 1;
          setIsListeningRequest(true);

          rec.onresult = (event) => {
            const spoken = String(
              event.results?.[0]?.[0]?.transcript || ""
            ).trim();
            setIsListeningRequest(false);
            if (!spoken) return;

            setRequestedTopic(spoken);
            const detectedCat = detectCategoryFromSpeech(
              spoken,
              category === "All" ? "Chinna Kathalu" : category
            );
            setCategory(detectedCat);
            createAndOpenStory({
              targetCategory: detectedCat,
              topicText: spoken,
            });
          };

          rec.onerror = () => {
            setIsListeningRequest(false);
          };

          rec.onend = () => {
            setIsListeningRequest(false);
          };

          rec.start();
        } catch {
          setIsListeningRequest(false);
        }
      }
    );
  }, [
    lang,
    profile?.motherName,
    stopAll,
    category,
    createAndOpenStory,
  ]);

  const handleTopicSubmit = (e) => {
    e.preventDefault();
    const trimmed = requestedTopic.trim();
    const detectedCat = detectCategoryFromSpeech(
      trimmed,
      category === "All" ? "Chinna Kathalu" : category
    );
    setCategory(detectedCat);
    createAndOpenStory({
      targetCategory: detectedCat,
      topicText: trimmed,
    });
  };

  const handleNext = () => {
    const baseCategory =
      openStory?.category ||
      (category === "All" ? "Chinna Kathalu" : category);
    createAndOpenStory({
      targetCategory: baseCategory,
      topicText: requestedTopic.trim(),
    });
  };

  const handleClose = () => {
    stopAll();
    setOpenStoryId(null);
  };

  const motherName = profile?.motherName || "";
  const askQuestionText = getAskPrompt(lang, motherName);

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
                <BookOpen className="w-4 h-4 text-pink-600" />
                <span>Amma Bonding Voice Stories</span>
              </h1>
              <p className="text-xs text-pink-600 font-medium">
                {motherName ? `${motherName} & Baby • ` : ""}
                Warm Stories So You Never Feel Alone
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-pink-50 p-1 rounded-xl border border-pink-200 text-xs font-semibold">
            {LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => {
                  stopAll();
                  setLang(l.code);
                }}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  lang === l.code
                    ? "bg-pink-600 text-white"
                    : "text-pink-800 hover:bg-pink-100"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </header>

        <section className="bg-white border border-pink-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-5">
          {/* Amma Asking Dynamically Which Story You Want */}
          <div className="bg-gradient-to-r from-pink-50 via-rose-50/90 to-pink-50 border border-pink-200 rounded-3xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row items-center gap-4">
              <div className="w-full md:w-52 shrink-0">
                <StoryTimeIllustration isSpeaking={isSpeaking} />
              </div>

              <div className="flex-1 min-w-0 space-y-2.5 text-center md:text-left">
                <div className="flex flex-wrap items-center justify-center md:justify-between gap-2">
                  <span className="inline-flex items-center gap-1 bg-pink-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                    <Heart className="w-3 h-3 fill-white" />
                    Amma Asking What You Want
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAmmaAskAndListen}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        isListeningRequest
                          ? "bg-rose-600 text-white animate-pulse"
                          : "bg-pink-600 hover:bg-pink-700 text-white"
                      }`}
                    >
                      {isListeningRequest ? (
                        <>
                          <MicOff className="w-3.5 h-3.5" />
                          <span>Listening to You…</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-3.5 h-3.5" />
                          <span>Ask Amma & Speak</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        createAndOpenStory({
                          targetCategory:
                            category === "All" ? "Chinna Kathalu" : category,
                          topicText: requestedTopic.trim(),
                        })
                      }
                      disabled={isGenerating}
                      className="inline-flex items-center gap-1.5 bg-white hover:bg-pink-100 text-pink-700 border border-pink-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
                    >
                      {isGenerating ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5" />
                      )}
                      <span>Tell a Story Now</span>
                    </button>
                  </div>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-pink-950 leading-relaxed">
                  “{askQuestionText}”
                </p>

                <form
                  onSubmit={handleTopicSubmit}
                  className="flex flex-col sm:flex-row gap-2 pt-1"
                >
                  <input
                    type="text"
                    value={requestedTopic}
                    onChange={(e) => setRequestedTopic(e.target.value)}
                    placeholder="Speak or type which story you want (e.g., Chinna Kathalu, Savitribai, Moral story)"
                    className="flex-1 px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-pink-200 bg-white focus:outline-none focus:border-pink-500 text-pink-950"
                  />
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold transition cursor-pointer shrink-0"
                  >
                    Play Story
                  </button>
                </form>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-pink-600 text-xs font-bold uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Motherhood Warmth & Baby Bonding</span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-pink-950 mt-0.5">
                Choose a Category & Listen with Your Baby
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    stopAll();
                    setCategory(c.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    category === c.id
                      ? "bg-pink-600 text-white border-pink-600"
                      : "bg-pink-50/70 text-pink-900 border-pink-200 hover:bg-pink-100"
                  }`}
                >
                  {c.emoji} {c.id}
                </button>
              ))}
            </div>
          </div>

          {notice && (
            <p className="text-xs text-pink-800 bg-pink-50 border border-pink-200 rounded-xl px-3.5 py-2">
              {notice}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stories.map((story) => {
              const playing = isSpeaking && openStoryId === story.id;

              return (
                <motion.div
                  key={story.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-2xl border bg-pink-50/50 border-pink-100 flex flex-col justify-between gap-4 transition"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
                      <span className="text-[11px] font-bold text-pink-700 bg-white px-2.5 py-0.5 rounded-full border border-pink-200">
                        {CATEGORY_EMOJI[story.category] || "🌸"} {story.category}
                      </span>
                      <span className="text-[11px] font-bold text-rose-600 bg-white px-2.5 py-0.5 rounded-full border border-pink-200">
                        {story.isDaily ? "Today • " : ""}
                        {story.languageLabel}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-pink-950">
                      {story.title}
                    </h3>
                    <p className="text-xs text-pink-800/80 mt-1.5 leading-relaxed">
                      {story.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openAndPlay(story)}
                    className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                      playing
                        ? "bg-rose-600 text-white"
                        : "bg-white hover:bg-pink-600 text-pink-700 hover:text-white border border-pink-200"
                    }`}
                  >
                    {playing ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        <span>Listening with Baby</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Play Voice Story</span>
                      </>
                    )}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>

      <AnimatePresence>
        {openStory && (
          <StoryScene
            story={openStory}
            motherName={motherName}
            isSpeaking={isSpeaking}
            isGenerating={isGenerating}
            activeSentence={activeSentence}
            onTogglePlay={() =>
              isSpeaking ? stopAll() : speakStory(openStory)
            }
            onNext={handleNext}
            onClose={handleClose}
          />
        )}
      </AnimatePresence>
    </div>
  );
}