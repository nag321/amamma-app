import React from "react";
import { Link } from "react-router-dom";
import { Volume2, Home as HomeIcon, CalendarDays, User } from "lucide-react";
import { speak } from "../components/AmmaVoice";

// Pictures: public/images/home/
const cards = [
  { id: "food", title: "భోజనం", text: "Food and diet plan", path: "/diet-plan" },
  { id: "yoga", title: "యోగా", text: "Gentle yoga", path: "/pregnancy-yoga" },
  { id: "medicine", title: "డాక్టర్ & మందులు", text: "Appointments. Take medicines only as your doctor advises", path: "/appointments" },
  { id: "care", title: "ఆరోగ్యం", text: "Health tracker", path: "/vitals" },
  { id: "bonding", title: "బిడ్డ పెరుగుదల", text: "Baby growth", path: "/baby-growth" },
  { id: "story", title: "బామ్మ కథలు", text: "Voice stories", path: "/amma-voice-stories" },
  { id: "sleep", title: "విశ్రాంతి", text: "Rest and relaxation", path: "/pregnancy-yoga" }
];

function getDates() {
  try {
    const phone = localStorage.getItem("amamma_phone");
    const users = JSON.parse(localStorage.getItem("amma_dynamic_users")) || [];
    const user = users.find((u) => u.fullMotherPhone === phone) ||
      JSON.parse(localStorage.getItem("amma_user_profile"));
    const start = new Date(`${user.pregnancyStartDate}T00:00:00`);
    if (isNaN(start)) return null;
    const week = Math.min(42, Math.max(1, Math.floor((Date.now() - start) / 604800000)));
    start.setDate(start.getDate() + 280);
    return { week, due: start.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) };
  } catch {
    return null;
  }
}

function Listen({ id }) {
  return (
    <button onClick={() => speak(id)} className="flex items-center gap-2 bg-purple-100 text-purple-800 rounded-full px-4 py-2 text-sm font-bold">
      <Volume2 size={18} /> వినండి
    </button>
  );
}

export default function Home() {
  const dates = getDates();

  return (
    <main className="min-h-screen bg-gradient-to-b from-pink-50 to-purple-50 pb-24">
      <div className="max-w-5xl mx-auto p-4 space-y-6">
        <header className="text-center">
          <h1 className="text-3xl font-extrabold text-purple-900">Amamma</h1>
          <p className="text-pink-600 text-sm">బామ్మ ప్రేమతో, మీ కోసం ❤️</p>
        </header>

        <section className="bg-white rounded-3xl p-4 shadow-lg text-center space-y-3">
          <img src="/images/home/welcome.jpeg" alt="బామ్మకు స్వాగతం" className="w-full max-w-md mx-auto rounded-3xl" />
          <p className="font-bold text-purple-950">
            {dates ? `మీకు ${dates.week}వ వారం. ప్రసవ అంచనా తేదీ: ${dates.due}` : "మీ వారం చూడటానికి లాగిన్ అవ్వండి"}
          </p>
          <div className="flex justify-center gap-3">
            <Listen id="welcome" />
            <Link to={dates ? "/calendar" : "/login"} className="bg-pink-600 text-white rounded-full px-5 py-2 text-sm font-bold">
              {dates ? "క్యాలెండర్" : "లాగిన్"}
            </Link>
          </div>
        </section>

        <h2 className="text-xl font-extrabold text-purple-950">మీకు ఏం కావాలి? బొమ్మను నొక్కండి</h2>

        <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card) => (
            <article key={card.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-pink-100">
              <Link to={card.path} className="block">
                <img src={`/images/home/${card.id}.jpeg`} alt={card.title} loading="lazy" className="w-full aspect-[3/2] object-cover" />
                <div className="p-4 pb-2">
                  <h3 className="text-lg font-extrabold text-purple-950">{card.title} →</h3>
                  <p className="text-sm text-gray-600">{card.text}</p>
                </div>
              </Link>
              <div className="px-4 pb-4"><Listen id={card.id} /></div>
            </article>
          ))}
        </section>
      </div>

      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-pink-100 flex justify-around py-2 text-xs text-purple-900">
        {[["/home", "హోమ్", HomeIcon], ["/calendar", "క్యాలెండర్", CalendarDays], ["/profile", "ప్రొఫైల్", User]].map(([to, label, Icon]) => (
          <Link key={to} to={to} className="flex flex-col items-center px-4 py-1">
            <Icon size={22} />
            {label}
          </Link>
        ))}
      </nav>
    </main>
  );
}