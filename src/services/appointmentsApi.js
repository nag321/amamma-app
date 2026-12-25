// Put in src/services/
const BASE = (import.meta.env.VITE_API_URL || "https://amma-worker.amamma.workers.dev").replace(/\/$/, "");

async function request(path, options) {
  const res = await fetch(`${BASE}${path}`, { headers: { "Content-Type": "application/json" }, ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `API error: ${res.status}`);
  return data;
}

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

export function getUser() {
  const phone = localStorage.getItem("amamma_phone");
  const users = read("amma_dynamic_users") || [];
  return users.find((u) => u.fullMotherPhone === phone) || read("amma_user_profile");
}

export const getAppointments = async (phone) =>
  (await request(`/api/appointments?phone=${encodeURIComponent(phone)}`)).appointments || [];
export const addAppointment = (item) =>
  request("/api/appointments", { method: "POST", body: JSON.stringify(item) });
export const deleteAppointment = (id, phone) =>
  request(`/api/appointments?id=${id}&phone=${encodeURIComponent(phone)}`, { method: "DELETE" });

export const toDate = (s) => new Date(`${s}T00:00:00`);
export const toKey = (d) => d.toLocaleDateString("en-CA"); // YYYY-MM-DD, local time
export const nice = (d) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });