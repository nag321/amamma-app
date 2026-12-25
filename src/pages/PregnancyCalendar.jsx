import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getUser, getAppointments, toDate, toKey, nice } from "../services/appointmentsApi";

const milestones = [
  [11, "First trimester (NT) scan, weeks 11–14"],
  [18, "Anomaly scan, weeks 18–22"],
  [24, "Glucose test, weeks 24–28"],
  [32, "Growth check, weeks 32–36"],
  [37, "Full term begins"],
  [40, "Estimated due date"]
];

const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);

export default function PregnancyCalendar() {
  const [user] = useState(getUser);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selected, setSelected] = useState(() => toKey(new Date()));

  useEffect(() => {
    if (user) getAppointments(user.fullMotherPhone).then(setItems).catch((e) => setError(e.message));
  }, [user]);

  if (!user?.pregnancyStartDate) return <p className="p-8 text-center">Please log in to see your calendar. <Link to="/" className="text-pink-600 underline">Go to login</Link></p>;

  const start = toDate(user.pregnancyStartDate);
  const weekOf = (d) => Math.floor(Math.round((d - start) / 86400000) / 7);
  const blanks = (month.getDay() + 6) % 7;
  const count = addDays(new Date(month.getFullYear(), month.getMonth() + 1, 1), -1).getDate();
  const move = (n) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const dayItems = items.filter((a) => a.date === selected);
  const selectedWeek = weekOf(toDate(selected));

  return (
    <main className="min-h-screen bg-gradient-to-b from-pink-50 to-purple-50 p-4">
      <div className="max-w-lg mx-auto space-y-4">
        <header className="flex items-center gap-4 rounded-3xl p-5 text-white bg-gradient-to-br from-purple-700 to-pink-500 shadow-lg">
          <div className="flex-1">
            <Link to="/" className="text-sm underline">Home</Link>
            <h1 className="text-2xl font-extrabold mt-2">Pregnancy Calendar</h1>
            <p className="text-sm">Week {Math.max(0, weekOf(toDate(toKey(new Date()))))} of 40</p>
          </div>
          <img src="/images/meditation.png" alt="" className="w-24 h-24 rounded-full object-cover border-4 border-white/40" />
        </header>

        <section className="bg-white rounded-3xl p-4 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <button onClick={() => move(-1)} aria-label="Previous month" className="px-4 py-2 bg-pink-100 rounded-xl">‹</button>
            <h2 className="font-bold text-purple-950">{month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h2>
            <button onClick={() => move(1)} aria-label="Next month" className="px-4 py-2 bg-pink-100 rounded-xl">›</button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-sm">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <b key={d} className="text-purple-700">{d}</b>)}
            {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
            {Array.from({ length: count }, (_, i) => {
              const key = toKey(addDays(month, i));
              const has = items.some((a) => a.date === key);
              return (
                <button key={key} onClick={() => setSelected(key)}
                  className={`h-11 rounded-xl ${key === selected ? "bg-purple-600 text-white" : key === toKey(new Date()) ? "bg-pink-200" : "hover:bg-pink-50"}`}>
                  {i + 1}
                  <span className={`block mx-auto w-1.5 h-1.5 rounded-full ${has ? "bg-pink-500" : ""}`} />
                </button>
              );
            })}
          </div>
        </section>

        <section className="bg-white rounded-3xl p-5 shadow-sm">
          <h2 className="font-bold text-purple-950">{nice(toDate(selected))}</h2>
          {selectedWeek >= 0 && selectedWeek <= 42 && <p className="text-sm text-gray-500">Pregnancy week {selectedWeek}</p>}
          {error && <p className="text-sm text-red-600 mt-2">Could not load appointments: {error}</p>}
          {dayItems.map((a) => <p key={a.id} className="mt-2 bg-pink-50 rounded-xl p-3 text-sm">{a.time} with {a.doctor}</p>)}
          {!error && !dayItems.length && <p className="text-sm mt-2">No appointments on this day.</p>}
          <Link to={`/appointments?date=${selected}`} className="inline-block mt-3 bg-pink-600 text-white rounded-full px-5 py-2 text-sm font-bold">Book appointment</Link>
        </section>

        <section className="bg-white rounded-3xl p-5 shadow-sm">
          <h2 className="font-bold text-purple-950 mb-2">Your milestones</h2>
          {milestones.map(([week, label]) => (
            <div key={week} className="border-l-4 border-pink-300 pl-3 py-2">
              <p className="text-sm font-semibold">{label}</p>
              <p className="text-xs text-gray-500">Week {week} starts {nice(addDays(start, week * 7))}</p>
            </div>
          ))}
          <p className="text-xs text-gray-500 mt-2">These are typical timings. Your doctor’s schedule comes first.</p>
        </section>
      </div>
    </main>
  );
}