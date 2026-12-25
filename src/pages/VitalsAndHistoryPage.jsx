import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, HeartPulse, Scale, Droplet, Trash2, Plus } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { AmmaTalk, DeviceSync } from "../components/AmmaCare";

const STORE = "amma_dynamic_vitals_history";

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

const fields = [
  { key: "date", label: "Date", type: "date" },
  { key: "systolic", label: "BP top number", type: "number", min: 60, max: 260 },
  { key: "diastolic", label: "BP bottom number", type: "number", min: 30, max: 180 },
  { key: "weightKg", label: "Weight (kg)", type: "number", min: 30, max: 200, step: 0.1 },
  { key: "bloodSugar", label: "Sugar mg/dL (optional)", type: "number", min: 30, max: 600, optional: true },
  { key: "note", label: "Note (optional)", type: "text", optional: true }
];

const emptyForm = () => ({
  date: new Date().toLocaleDateString("en-CA"),
  systolic: "", diastolic: "", weightKg: "", bloodSugar: "", note: ""
});

const card = "bg-white rounded-3xl border border-pink-200 p-5 shadow-sm";

export default function VitalsAndHistoryPage() {
  const phone =
    localStorage.getItem("amma_active_phone") || localStorage.getItem("amamma_phone") || "default";
  const profile = read("amma_user_profile", null);

  const [logs, setLogs] = useState(() => read(STORE, {})[phone] || []);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const latest = logs[logs.length - 1];
  const high = latest && (latest.systolic >= 140 || latest.diastolic >= 90);
  const veryHigh = latest && (latest.systolic >= 160 || latest.diastolic >= 110);

  const saveLogs = (next) => {
    try {
      localStorage.setItem(STORE, JSON.stringify({ ...read(STORE, {}), [phone]: next }));
      setLogs(next);
      setError("");
      return true;
    } catch {
      setError("Could not save on this phone.");
      return false;
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const entry = {
      id: Date.now(),
      date: form.date,
      systolic: Number(form.systolic),
      diastolic: Number(form.diastolic),
      weightKg: Number(form.weightKg),
      bloodSugar: Number(form.bloodSugar) || null,
      note: form.note.trim()
    };
    if (saveLogs([...logs, entry].sort((a, b) => a.date.localeCompare(b.date)))) setForm(emptyForm());
  };

  const stats = [
    ["Blood pressure", latest ? `${latest.systolic}/${latest.diastolic}` : "--", "mmHg", HeartPulse],
    ["Weight", latest?.weightKg ?? "--", "kg", Scale],
    ["Blood sugar", latest?.bloodSugar ?? "--", "mg/dL", Droplet]
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-100 via-white to-purple-100 p-4">
      <div className="max-w-5xl mx-auto space-y-5">
        <header className="flex items-center gap-3">
          <Link to="/home" aria-label="Back to Home" className="p-3 bg-white rounded-xl text-pink-700 shadow-sm">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-xl font-extrabold text-purple-950">Health Tracker</h1>
            <p className="text-sm text-pink-700">{profile?.motherName || profile?.fullName || ""}</p>
          </div>
        </header>

        <section className="grid md:grid-cols-2 items-center gap-5 rounded-[32px] p-5 sm:p-8 bg-gradient-to-br from-purple-800 to-pink-500 text-white shadow-xl">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-snug">
              అమ్మా, నీ ఆరోగ్యమే మాకు ముఖ్యం ❤️
            </h2>
            <p className="mt-3 text-sm">Note your readings and show them to your doctor.</p>
          </div>
          <img src="/images/home/bonding.jpeg" alt="Amma caring for her pregnant daughter"
            className="w-full rounded-3xl border-4 border-white/40 shadow-2xl" />
        </section>

        <AmmaTalk latest={latest} />
        <DeviceSync onBloodPressure={(systolic, diastolic) =>
          setForm((f) => ({ ...f, systolic: String(systolic), diastolic: String(diastolic) }))} />

        {high && (
          <p role="alert" className="bg-red-50 border-2 border-red-400 text-red-800 rounded-2xl p-4 font-bold">
            {veryHigh
              ? "Your latest BP is very high. Go to hospital now or call emergency services."
              : "Your latest BP is high. Contact your doctor today."}
          </p>
        )}

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {stats.map(([label, value, unit, Icon]) => (
            <div key={label} className={card}>
              <p className="flex justify-between text-xs font-bold uppercase text-pink-600">{label}<Icon size={18} /></p>
              <p className="text-3xl font-extrabold text-purple-950 mt-2">
                {value} <span className="text-xs text-pink-600">{unit}</span>
              </p>
            </div>
          ))}
        </section>

        <div className="grid lg:grid-cols-2 gap-5">
          <form onSubmit={submit} className={`${card} space-y-3`}>
            <h2 className="font-bold text-lg text-purple-950">Add new reading</h2>
            {fields.map(({ key, label, optional, ...input }) => (
              <label key={key} className="block text-sm font-semibold text-pink-900">
                {label}
                <input {...input} value={form[key]} required={!optional}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="mt-1 w-full border border-pink-200 rounded-xl p-3 bg-pink-50/40 font-normal" />
              </label>
            ))}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button className="w-full flex justify-center gap-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-2xl py-3 font-bold">
              <Plus size={20} /> Save reading
            </button>
          </form>

          <section className={card}>
            <h2 className="font-bold text-lg text-purple-950 mb-3">My history</h2>
            {!logs.length ? (
              <p className="text-sm text-gray-500">No readings yet.</p>
            ) : (
              <>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={logs}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#fce7f3" />
                      <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} fontSize={11} />
                      <YAxis fontSize={11} />
                      <Tooltip />
                      <Legend />
                      <Line dataKey="systolic" name="BP top" stroke="#db2777" />
                      <Line dataKey="diastolic" name="BP bottom" stroke="#9333ea" />
                      <Line dataKey="weightKg" name="Weight" stroke="#f59e0b" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <ul className="mt-4 max-h-60 overflow-y-auto space-y-2">
                  {[...logs].reverse().map((log) => (
                    <li key={log.id} className="flex justify-between gap-2 bg-pink-50 rounded-xl p-3 text-sm">
                      <span>
                        <b>{log.date}</b> • BP {log.systolic}/{log.diastolic} • {log.weightKg} kg
                        {log.bloodSugar ? ` • Sugar ${log.bloodSugar}` : ""}
                        {log.note ? ` • ${log.note}` : ""}
                        {log.note?.startsWith("Synced via") && (
                          <b className="block text-red-700">Made by the test sync. Please delete.</b>
                        )}
                      </span>
                      <button aria-label="Delete reading" className="text-red-500"
                        onClick={() => window.confirm("Delete this reading?") && saveLogs(logs.filter((l) => l.id !== log.id))}>
                        <Trash2 size={18} />
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
