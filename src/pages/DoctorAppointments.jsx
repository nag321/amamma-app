import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock, MapPin, Stethoscope, Trash2 } from "lucide-react";
import { getUser, getAppointments, addAppointment, deleteAppointment, toDate, toKey, nice } from "../services/appointmentsApi";

const inputs = [
  ["doctor", "Doctor name", "text"],
  ["hospital", "Hospital or clinic", "text"],
  ["date", "Date", "date"],
  ["time", "Time", "time"],
  ["notes", "Questions for the doctor", "text"]
];

export default function DoctorAppointments() {
  const [params] = useSearchParams();
  const [user] = useState(getUser);
  const phone = user?.fullMotherPhone;
  const empty = { doctor: "", hospital: "", date: params.get("date") || "", time: "", notes: "" };
  const [form, setForm] = useState(empty);
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("Loading...");
  const [busy, setBusy] = useState(false);

  const load = () =>
    getAppointments(phone)
      .then((list) => { setItems(list); setStatus(""); })
      .catch((e) => setStatus(e.message));

  useEffect(() => { if (phone) load(); }, [phone]);

  if (!phone)
    return <p className="p-8 text-center">Please log in first. <Link to="/login" className="text-pink-600 underline">Go to login</Link></p>;

  const run = async (action) => {
    setBusy(true);
    try { await action(); await load(); } catch (e) { setStatus(e.message); }
    setBusy(false);
  };

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      await addAppointment({ ...form, phone });
      setForm({ ...empty, date: "" });
    });
  };

  const today = toKey(new Date());
  const upcoming = items.filter((a) => a.date >= today);
  const past = items.filter((a) => a.date < today).reverse();
  const next = upcoming[0];

  const card = (a) => (
    <article key={a.id} className="bg-white rounded-3xl p-4 shadow-sm border-l-8 border-pink-400 flex gap-3 justify-between">
      <div className="text-sm space-y-1">
        <p className="flex items-center gap-2 font-bold text-base text-purple-950"><Stethoscope size={18} />{a.doctor}</p>
        {a.hospital && <p className="flex items-center gap-2"><MapPin size={16} />{a.hospital}</p>}
        <p className="flex items-center gap-2 text-pink-600 font-semibold"><Clock size={16} />{nice(toDate(a.date))}, {a.time}</p>
        {a.notes && <p className="text-gray-500">{a.notes}</p>}
      </div>
      <button disabled={busy} aria-label="Delete appointment" className="self-start p-2 text-red-500"
        onClick={() => window.confirm("Delete this appointment?") && run(() => deleteAppointment(a.id, phone))}>
        <Trash2 size={18} />
      </button>
    </article>
  );

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-100 via-white to-purple-100 p-4">
      <div className="max-w-5xl mx-auto space-y-5">
        <nav className="flex justify-between">
          <Link to="/home" className="flex items-center gap-2 bg-white rounded-full px-4 py-2 text-sm font-bold text-purple-800 shadow-sm">
            <ArrowLeft size={16} /> Home
          </Link>
          <Link to="/calendar" className="flex items-center gap-2 bg-white rounded-full px-4 py-2 text-sm font-bold text-purple-800 shadow-sm">
            <CalendarDays size={16} /> Calendar
          </Link>
        </nav>

        <header className="grid md:grid-cols-2 items-center gap-5 p-5 sm:p-8 rounded-[32px] bg-gradient-to-br from-purple-800 via-purple-600 to-pink-500 text-white shadow-xl">
          <div className="text-center md:text-left">
            <h1 className="text-3xl sm:text-4xl font-extrabold">Doctor Appointments</h1>
            <p className="mt-3 text-lg font-semibold">అమ్మా, డాక్టర్ దగ్గరకు వెళ్లడం మర్చిపోకు తల్లీ ❤️</p>
            <p className="mt-2 text-sm text-pink-100">Take medicines only as your doctor advises.</p>
            <div className="mt-5 bg-white/15 rounded-2xl p-4">
              <p className="text-xs uppercase font-bold text-pink-100">Next visit</p>
              <p className="font-bold">
                {next ? `${nice(toDate(next.date))}, ${next.time} with ${next.doctor}` : status || "Nothing booked yet"}
              </p>
            </div>
          </div>
          <img src="/images/home/medicine.jpeg" alt="Grandmother giving medicine to her pregnant granddaughter"
            className="w-full rounded-3xl border-4 border-white/40 shadow-2xl" />
        </header>

        {status && <p role="status" className="text-center text-sm text-purple-900">{status}</p>}

        <div className="grid lg:grid-cols-2 gap-5 items-start">
          <form onSubmit={submit} className="bg-white rounded-3xl p-5 shadow-sm space-y-3">
            <h2 className="font-extrabold text-lg text-purple-950">Add a visit</h2>
            {inputs.map(([key, label, type]) => (
              <label key={key} className="block text-sm font-semibold text-purple-950">
                {label}
                <input type={type} value={form[key]} required={key !== "notes" && key !== "hospital"}
                  min={key === "date" ? today : undefined}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="mt-1 w-full border border-pink-200 rounded-xl p-3 font-normal bg-pink-50/40" />
              </label>
            ))}
            <button disabled={busy} className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-2xl py-3 font-bold disabled:opacity-50">
              {busy ? "Please wait..." : "Save appointment"}
            </button>
            <p className="text-xs text-gray-500">This saves a record only. Call the clinic to confirm your booking.</p>
          </form>

          <section className="space-y-3">
            <h2 className="font-extrabold text-lg text-purple-950">Upcoming</h2>
            {upcoming.length ? upcoming.map(card) : <p className="bg-white rounded-3xl p-5 text-sm">No upcoming appointments.</p>}
            {past.length > 0 && (
              <>
                <h2 className="font-extrabold text-lg text-purple-950 pt-2">Past</h2>
                {past.map(card)}
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}