import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Baby, Heart, ArrowLeft, ArrowRight, Sparkles, Ruler, Weight, ShieldCheck } from "lucide-react";

const IMG = "/images/";

const month = (month, weeks, title, size, weight, development, telugu) =>
  ({ month, weeks, title, size, weight, development, telugu, image: `month-0${month}.png` });

const BABY_MONTHS = [
  month(1, "Weeks 1–4", "A Beautiful Beginning", "Tiny embryo", "Too tiny to measure",
    ["Fertilisation takes place.", "The embryo begins developing.", "Early placenta development begins.", "The early nervous system starts forming."],
    "అమ్మా! నీ బిడ్డ ఎదుగుదల ప్రయాణం మొదలవుతోంది."),
  month(2, "Weeks 5–8", "Little Heartbeat", "Around 1.5–2 cm", "A few grams or less",
    ["The heart and circulatory system develop.", "The brain and spinal cord develop.", "Tiny arms and legs begin forming.", "Facial features start taking shape."],
    "నీ బిడ్డ చిన్న చేతులు, కాళ్లు మరియు ముఖ లక్షణాలు రూపుదిద్దుకుంటున్నాయి."),
  month(3, "Weeks 9–13", "Growing Little Baby", "Around 7–9 cm", "Around 20–30 g",
    ["Your baby is now called a fetus.", "Fingers and toes become more defined.", "Facial features continue developing.", "Small movements begin."],
    "నీ బిడ్డ వేళ్లు, కాళ్లు మరియు ముఖ లక్షణాలు మరింత స్పష్టంగా అభివృద్ధి చెందుతున్నాయి."),
  month(4, "Weeks 14–17", "Little Movements", "Around 12–15 cm", "Around 100–150 g",
    ["Arms and legs continue growing.", "Facial muscles become more developed.", "Bones continue strengthening.", "The baby moves arms and legs."],
    "నీ బిడ్డ చేతులు, కాళ్లు కదుపుతూ ఎదుగుతోంది."),
  month(5, "Weeks 18–22", "A Growing Little Star", "Around 25–28 cm", "Around 300–450 g",
    ["Baby movements may become noticeable.", "Hearing structures continue developing.", "Skin develops a protective coating.", "Hair and eyebrows become visible."],
    "అమ్మా! ఈ సమయంలో నీ బిడ్డ కదలికలు కొన్నిసార్లు నీకు అనిపించవచ్చు."),
  month(6, "Weeks 23–27", "Little Kicks", "Around 30–36 cm", "Around 600–900 g",
    ["Hearing continues developing.", "The lungs continue developing.", "Breathing movements are practised.", "Sleep and activity patterns emerge."],
    "నీ బిడ్డ కదలికలు మరింత గుర్తించవచ్చు. నీ ఆరోగ్యాన్ని కూడా జాగ్రత్తగా చూసుకో అమ్మా!"),
  month(7, "Weeks 28–31", "Little Dreamer", "Around 36–42 cm", "Around 1–1.7 kg",
    ["The brain develops rapidly.", "The eyes can open and close.", "The baby responds to sounds.", "Body fat begins increasing."],
    "నీ బిడ్డ మెదడు మరియు ఇంద్రియాలు మరింత అభివృద్ధి చెందుతున్నాయి."),
  month(8, "Weeks 32–35", "Almost Ready", "Around 42–47 cm", "Around 1.8–2.7 kg",
    ["The baby continues gaining weight.", "The brain and lungs continue maturing.", "Bones are developed but remain flexible.", "The baby may move into a head-down position."],
    "నీ బిడ్డ పుట్టడానికి సిద్ధమవుతున్న ప్రయాణంలో ఉంది."),
  month(9, "Weeks 36–40", "Waiting to Meet You", "Around 46–51 cm", "Around 2.5–4 kg",
    ["The baby continues gaining weight.", "The lungs and brain continue maturing.", "Most babies settle into a head-down position.", "Your healthcare team monitors readiness for birth."],
    "అమ్మా! నీ బిడ్డను కలుసుకునే అందమైన సమయం దగ్గరపడుతోంది.")
];

const ammaCards = [
  ["amma-pregnant.png", "Beautiful Motherhood", "Your motherhood journey is precious."],
  ["amma-happy.png", "Happy Amma", "Take time to relax and smile."],
  ["amma-care.png", "Take Care of Amma", "Eat balanced meals, stay hydrated, rest well and attend antenatal appointments."],
  ["amma-love.png", "Amma and Baby Bond", "Talk, sing and relax. A beautiful bond begins before birth."]
];

const fallback = (e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = `${IMG}home/bonding.jpeg`;
};

const card = "bg-white rounded-3xl border border-pink-100 shadow-sm";

export default function BabyGrowth() {
  const [selected, setSelected] = useState(1);
  const active = BABY_MONTHS[selected - 1];

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 pb-12">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-pink-100">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link to="/home" aria-label="Back to Home" className="p-2 rounded-xl bg-pink-100 text-pink-600">
            <ArrowLeft size={20} />
          </Link>
          <div className="flex-1">
            <h1 className="text-lg font-extrabold text-purple-950">Amamma Baby Growth</h1>
            <p className="text-xs text-pink-600 font-semibold">Your little one's journey ❤️</p>
          </div>
          <Baby className="text-pink-600" size={28} />
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-7">
        {/* Banner */}
        <section className="rounded-[32px] bg-gradient-to-br from-purple-900 via-purple-700 to-pink-500 shadow-2xl">
          <div className="grid md:grid-cols-2 items-center gap-6 p-5 sm:p-8">
            <div className="text-white text-center md:text-left">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold">
                <Sparkles size={15} /> Beautiful Motherhood Journey
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold mt-5 leading-snug">
                అమ్మా... నీ బిడ్డ<br />ఎదుగుదల ప్రయాణం ❤️
              </h2>
              <p className="text-sm text-pink-50 mt-4 leading-relaxed">
                Discover your baby's beautiful development, month by month,
                from a tiny beginning to a wonderful new life.
              </p>
              <button onClick={() => scrollTo("months")}
                className="mt-6 inline-flex items-center gap-2 bg-white text-purple-800 rounded-full px-6 py-3 text-sm font-bold shadow-lg hover:scale-105 transition">
                <Heart size={17} className="fill-pink-500 text-pink-500" /> నా బిడ్డను చూద్దాం
              </button>
            </div>
            <img src={`${IMG}home/bonding.jpeg`} alt="Grandmother lovingly touching her pregnant granddaughter's belly"
              className="w-full rounded-3xl border-4 border-white/40 shadow-2xl" />
          </div>
        </section>

        {/* Month selector */}
        <section id="months" className={`${card} scroll-mt-20 p-5 sm:p-6`}>
          <h2 className="text-lg font-bold text-purple-950">Your 9-Month Journey</h2>
          <p className="text-xs text-gray-500 mt-1 mb-4">Select a month to discover your baby's development.</p>
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
            {BABY_MONTHS.map((item) => (
              <button key={item.month} onClick={() => setSelected(item.month)}
                className={`rounded-2xl border p-3 transition ${
                  selected === item.month
                    ? "bg-gradient-to-br from-pink-500 to-purple-600 text-white border-transparent shadow-lg scale-105"
                    : "bg-pink-50 text-purple-950 border-pink-100 hover:bg-pink-100"
                }`}>
                <Baby size={21} className="mx-auto mb-1" />
                <span className="block text-xs font-bold">Month {item.month}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Selected month */}
        <section id="detail" className={`${card} scroll-mt-20 overflow-hidden`}>
          <div className="bg-gradient-to-r from-purple-600 to-pink-500 p-6 text-white">
            <p className="text-xs font-semibold">MONTH {active.month} • {active.weeks}</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2">{active.title}</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-5 p-5 sm:p-7">
            <img key={active.image} src={`${IMG}${active.image}`} onError={fallback}
              alt={`Baby development month ${active.month}`}
              className="w-full h-[380px] object-cover rounded-2xl bg-pink-50" />

            <div className="space-y-4">
              <div className="bg-pink-50 rounded-2xl p-4">
                <h3 className="font-bold text-purple-950 mb-3">Baby Development</h3>
                <ol className="space-y-3">
                  {active.development.map((detail, i) => (
                    <li key={detail} className="flex gap-3 text-sm text-purple-950">
                      <span className="w-6 h-6 shrink-0 rounded-full bg-pink-200 text-pink-700 flex items-center justify-center text-xs font-bold">{i + 1}</span>
                      {detail}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[["Approximate size", active.size, Ruler], ["Approximate weight", active.weight, Weight]].map(([label, value, Icon]) => (
                  <div key={label} className="bg-purple-50 rounded-2xl p-4">
                    <Icon className="text-purple-600 mb-2" size={22} />
                    <p className="text-xs text-gray-500">{label}</p>
                    <p className="font-bold text-purple-950 text-sm mt-1">{value}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-gradient-to-r from-pink-100 to-purple-100 p-4">
                <p className="text-pink-700 font-bold text-sm">అమ్మ మాట ❤️</p>
                <p className="text-sm text-purple-950 mt-2 leading-relaxed">{active.telugu}</p>
              </div>
            </div>
          </div>

          <div className="border-t border-pink-100 p-4 flex justify-between items-center text-sm font-bold text-pink-600">
            <button disabled={selected === 1} onClick={() => setSelected(selected - 1)} className="flex items-center gap-2 disabled:opacity-30">
              <ArrowLeft size={17} /> Previous
            </button>
            <span className="text-xs text-gray-500">{selected} / 9 Months</span>
            <button disabled={selected === 9} onClick={() => setSelected(selected + 1)} className="flex items-center gap-2 disabled:opacity-30">
              Next <ArrowRight size={17} />
            </button>
          </div>
        </section>

        {/* All nine months */}
        <section>
          <h2 className="text-xl font-extrabold text-purple-950 mb-4">Watch Your Baby Grow 🌸</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {BABY_MONTHS.map((item) => (
              <button key={item.month}
                onClick={() => { setSelected(item.month); scrollTo("detail"); }}
                className={`${card} overflow-hidden text-left hover:shadow-lg transition ${selected === item.month ? "ring-4 ring-pink-200" : ""}`}>
                <img src={`${IMG}${item.image}`} onError={fallback} alt={`Pregnancy month ${item.month}`}
                  loading="lazy" className="w-full h-40 object-cover" />
                <div className="p-3">
                  <h3 className="text-sm font-bold text-purple-950">{item.title}</h3>
                  <p className="text-xs text-gray-500 mt-1">Month {item.month} • {item.weeks}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Amma's journey */}
        <section>
          <h2 className="text-xl font-extrabold text-purple-950 mb-4">Amma's Beautiful Journey 🌸</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {ammaCards.map(([image, title, text]) => (
              <article key={image} className={`${card} overflow-hidden`}>
                <img src={`${IMG}${image}`} onError={fallback} alt={title} loading="lazy" className="w-full h-40 object-cover" />
                <div className="p-3">
                  <h3 className="text-sm font-bold text-purple-950">{title}</h3>
                  <p className="text-xs text-gray-500 mt-1">{text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-purple-50 border border-purple-100 p-5 flex gap-3">
          <ShieldCheck className="text-purple-600 shrink-0" size={25} />
          <p className="text-xs text-gray-600 leading-relaxed">
            Every baby grows at their own pace. Measurements are approximate
            educational references. Consult your healthcare professional for
            individual pregnancy assessments and advice.
          </p>
        </section>

        <div className="flex justify-center">
          <Link to="/home" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-white px-7 py-3 font-bold text-sm shadow-lg">
            <Heart size={17} /> Back to Amamma Home
          </Link>
        </div>
      </div>
    </main>
  );
}