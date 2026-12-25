import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Camera, Pencil, Phone, LogOut, Heart, CalendarHeart, User } from "lucide-react";
import { saveProfile } from "../services/api";

const USERS_KEY = "amma_dynamic_users";

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function loadUser() {
  const phone = localStorage.getItem("amamma_phone");
  if (phone === "") return null; // logged out
  const users = read(USERS_KEY, []);
  if (phone) return users.find((u) => u.fullMotherPhone === phone) || null;
  return read("amma_user_profile", null) || users[users.length - 1] || null;
}

function getJourney(startDate) {
  const start = new Date(`${startDate}T00:00:00`);
  if (!startDate || isNaN(start)) return null;
  const days = Math.max(0, Math.floor((Date.now() - start) / 86400000));
  const week = Math.max(1, Math.floor(days / 7));
  const due = new Date(start);
  due.setDate(due.getDate() + 280);
  return {
    week: Math.min(week, 42),
    month: Math.min(9, Math.ceil(week / 4.33)),
    trimester: week <= 13 ? 1 : week <= 27 ? 2 : 3,
    daysLeft: Math.max(0, 280 - days),
    percent: Math.min(100, Math.round((days / 280) * 100)),
    due: due.toLocaleDateString("te-IN", { day: "numeric", month: "long", year: "numeric" })
  };
}

// Shrink the photo so it fits in browser storage
function resizePhoto(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 400;
      canvas.getContext("2d").drawImage(
        img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 400, 400
      );
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = reject;
    img.src = url;
  });
}

const fields = [
  { key: "fullName", label: "మీ పేరు", type: "text" },
  { key: "pregnancyStartDate", label: "గర్భధారణ ప్రారంభ తేదీ", type: "date" },
  { key: "husbandPhone", label: "భర్త ఫోన్ నంబర్", type: "tel" },
  { key: "relativePhone", label: "బంధువు ఫోన్ నంబర్", type: "tel" }
];

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(loadUser);
  const [form, setForm] = useState(null); // not null while editing
  const [message, setMessage] = useState("");
  const photoKey = `amma_photo_${user?.fullMotherPhone}`;
  const [photo, setPhoto] = useState(() => localStorage.getItem(photoKey) || "");

  if (!user) {
    return (
      <main className="min-h-screen grid place-content-center text-center gap-4 p-6 bg-pink-50">
        <p className="text-purple-950 font-bold">ప్రొఫైల్ చూడటానికి లాగిన్ అవ్వండి</p>
        <Link to="/" className="bg-pink-600 text-white px-6 py-3 rounded-full font-bold">లాగిన్</Link>
      </main>
    );
  }

  const name = user.fullName || user.motherName || user.name || "అమ్మ";
  const journey = getJourney(user.pregnancyStartDate);

  const changePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await resizePhoto(file);
      localStorage.setItem(photoKey, data);
      setPhoto(data);
      setMessage("ఫోటో సేవ్ అయింది ❤️");
    } catch {
      setMessage("ఈ ఫోటో సేవ్ కాలేదు. వేరే ఫోటో ప్రయత్నించండి.");
    }
  };

  const startEdit = () => {
    setMessage("");
    setForm(Object.fromEntries(fields.map((f) => [f.key, user[f.key] || (f.key === "fullName" ? name : "")])));
  };

  const save = async (e) => {
    e.preventDefault();
    const updated = { ...user, ...form };
    ["husband", "relative"].forEach((who) => {
      updated[`full${who[0].toUpperCase()}${who.slice(1)}Phone`] =
        form[`${who}Phone`] ? `${user[`${who}Dial`] || "+91"}${form[`${who}Phone`]}` : "";
    });
    const users = read(USERS_KEY, []).filter((u) => u.fullMotherPhone !== user.fullMotherPhone);
    localStorage.setItem(USERS_KEY, JSON.stringify([...users, updated]));
    localStorage.setItem("amma_user_profile", JSON.stringify(updated));
    setUser(updated);
    setForm(null);
    setMessage("సేవ్ అవుతోంది...");
    try {
      await saveProfile({ ...updated, phone: updated.fullMotherPhone });
      setMessage("మీ వివరాలు సేవ్ అయ్యాయి ❤️");
    } catch {
      setMessage("ఈ ఫోన్‌లో సేవ్ అయింది, కానీ సర్వర్‌కు పంపలేకపోయాము.");
    }
  };

  const logout = () => {
    if (!window.confirm("లాగ్ అవుట్ చేయాలా?")) return;
    localStorage.setItem("amamma_phone", "");
    localStorage.removeItem("amma_user_profile");
    navigate("/");
  };

  const card = "bg-white rounded-3xl p-5 shadow-sm border border-pink-100";

  return (
    <main className="min-h-screen bg-gradient-to-b from-pink-50 to-purple-50 pb-10">
      <header className="bg-gradient-to-br from-purple-700 to-pink-500 rounded-b-[40px] pt-4 pb-8 px-4 text-center text-white">
        <Link to="/" aria-label="వెనుకకు" className="inline-block float-left p-2 bg-white/20 rounded-xl">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-extrabold text-lg pr-9 pt-1">నా ప్రొఫైల్</h1>

        <div className="relative w-32 h-32 mx-auto mt-6">
          {photo ? (
            <img src={photo} alt={name} className="w-full h-full rounded-full object-cover border-4 border-yellow-300" />
          ) : (
            <div className="w-full h-full rounded-full bg-pink-100 border-4 border-yellow-300 grid place-items-center text-pink-500">
              <User size={56} />
            </div>
          )}
          <label className="absolute bottom-0 right-0 bg-white text-purple-700 p-2 rounded-full shadow cursor-pointer focus-within:ring-4 ring-yellow-300">
            <Camera size={18} />
            <span className="sr-only">ఫోటో మార్చండి</span>
            <input type="file" accept="image/*" onChange={changePhoto} className="sr-only" />
          </label>
        </div>

        <h2 className="text-2xl font-extrabold mt-3">{name} ❤️</h2>
        <p className="text-sm text-white/90">{user.fullMotherPhone}</p>
      </header>

      <div className="max-w-lg mx-auto px-4 mt-5 space-y-4">
        {message && (
          <p role="status" className="bg-purple-100 text-purple-900 rounded-2xl p-3 text-sm text-center">{message}</p>
        )}

        {journey && (
          <section className={card}>
            <div className="flex items-center gap-3">
              <CalendarHeart className="text-pink-500" size={36} />
              <div>
                <p className="text-2xl font-extrabold text-purple-950">{journey.week} వారాలు</p>
                <p className="text-sm text-gray-500">{journey.month}వ నెల, {journey.trimester}వ త్రైమాసికం</p>
              </div>
            </div>
            <div className="h-3 bg-pink-100 rounded-full mt-4 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-pink-500 to-purple-600" style={{ width: `${journey.percent}%` }} />
            </div>
            <div className="flex justify-between gap-3 mt-3 text-sm text-purple-900">
              <span>ప్రసవ అంచనా తేదీ: <b>{journey.due}</b></span>
              <span className="text-right">ఇంకా <b>{journey.daysLeft}</b> రోజులు</span>
            </div>
          </section>
        )}

        {form ? (
          <form onSubmit={save} className={`${card} space-y-4`}>
            {fields.map((f) => (
              <label key={f.key} className="block text-sm font-bold text-purple-950">
                {f.label}
                <input
                  type={f.type}
                  value={form[f.key]}
                  required={f.key === "fullName" || f.key === "pregnancyStartDate"}
                  max={f.type === "date" ? new Date().toLocaleDateString("en-CA") : undefined}
                  pattern={f.type === "tel" ? "[0-9]{10}" : undefined}
                  title={f.type === "tel" ? "10 అంకెలు" : undefined}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className="mt-1 w-full border border-pink-200 rounded-xl p-3 font-normal"
                />
              </label>
            ))}
            <div className="flex gap-3">
              <button type="submit" className="flex-1 bg-pink-600 text-white rounded-xl py-3 font-bold">సేవ్ చేయండి</button>
              <button type="button" onClick={() => setForm(null)} className="flex-1 bg-pink-100 text-pink-700 rounded-xl py-3 font-bold">రద్దు</button>
            </div>
          </form>
        ) : (
          <button onClick={startEdit} className="w-full flex justify-center items-center gap-2 bg-purple-600 text-white rounded-2xl py-3 font-bold">
            <Pencil size={18} /> వివరాలు మార్చండి
          </button>
        )}

        <section className={card}>
          <h3 className="font-extrabold text-purple-950 flex items-center gap-2">
            <Heart size={18} className="text-pink-500" /> అత్యవసర పరిచయాలు
          </h3>
          {[["భర్త", user.fullHusbandPhone], ["బంధువు", user.fullRelativePhone]].map(([who, number]) => (
            <div key={who} className="flex justify-between items-center mt-4">
              <div>
                <p className="font-bold text-sm">{who}</p>
                <p className="text-sm text-gray-500">{number?.length > 5 ? number : "నంబర్ లేదు"}</p>
              </div>
              {number?.length > 5 && (
                <a href={`tel:${number}`} className="flex items-center gap-2 bg-green-600 text-white rounded-full px-4 py-2 text-sm font-bold">
                  <Phone size={16} /> కాల్
                </a>
              )}
            </div>
          ))}
        </section>

        <button onClick={logout} className="w-full flex justify-center items-center gap-2 border border-red-200 bg-white text-red-600 rounded-2xl py-3 font-bold">
          <LogOut size={18} /> లాగ్ అవుట్
        </button>
      </div>
    </main>
  );
}
