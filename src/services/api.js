const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

const LOCAL_USERS_KEY = "amma_dynamic_users";
const LOCAL_ROUTINES_KEY = "amma_dynamic_routines";
const LOCAL_SOS_KEY = "amma_dynamic_sos";
const LOCAL_DIET_KEY = "amma_dynamic_diet_logs";
const LOCAL_VITALS_KEY = "amma_dynamic_vitals_history";

function computeStage(startDateStr) {
  const start = new Date(`${startDateStr}T00:00:00`);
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

function buildLocalJourney(startDateStr) {
  const start = new Date(`${startDateStr}T00:00:00`);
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

  const stage = computeStage(startDateStr);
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

function readJsonStore(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

function writeJsonStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function readLocalUsers() {
  return readJsonStore(LOCAL_USERS_KEY, []);
}

function writeLocalUser(user) {
  const users = readLocalUsers();
  const idx = users.findIndex((u) => u.fullMotherPhone === user.fullMotherPhone);
  if (idx >= 0) users[idx] = user;
  else users.push(user);
  writeJsonStore(LOCAL_USERS_KEY, users);
}

function getActiveLocalProfile(fullMotherPhone) {
  const users = readLocalUsers();
  return (
    users.find((u) => u.fullMotherPhone === fullMotherPhone) ||
    readJsonStore("amma_user_profile", null)
  );
}

// --- PAGES 1-3: REGISTER, LOGIN & WELCOME ---
export async function registerUserDynamic(payload) {
  const stage = computeStage(payload.pregnancyStartDate);
  const fullMotherPhone = `${payload.motherDial}${payload.motherPhone}`;
  const fullHusbandPhone = `${payload.husbandDial}${payload.husbandPhone}`;
  const fullRelativePhone = `${payload.relativeDial}${payload.relativePhone}`;

  if (API_BASE) {
    const response = await fetch(`${API_BASE}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        fullMotherPhone,
        fullHusbandPhone,
        fullRelativePhone,
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Registration failed on server.");
    const syncedUser = { ...data.user, synced: true };
    writeLocalUser(syncedUser);
    return syncedUser;
  }

  const localUser = {
    id: Date.now(),
    ...payload,
    fullMotherPhone,
    fullHusbandPhone,
    fullRelativePhone,
    currentMonth: stage.currentMonth,
    currentWeek: stage.currentWeek,
    trimester: stage.trimester,
    registeredAt: new Date().toISOString(),
    synced: false,
  };
  writeLocalUser(localUser);
  return localUser;
}

export async function loginUserDynamic({ motherDial = "+91", motherPhone = "" }) {
  const cleanPhone = String(motherPhone).replace(/\D/g, "");
  const fullMotherPhone = cleanPhone.startsWith("+") ? cleanPhone : `${motherDial}${cleanPhone}`;

  if (API_BASE) {
    const response = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ motherDial, motherPhone: cleanPhone, fullMotherPhone }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Login failed.");
    const syncedUser = { ...data.user, synced: true };
    writeLocalUser(syncedUser);
    return syncedUser;
  }

  const users = readLocalUsers();
  const found = users.find(
    (u) =>
      u.fullMotherPhone === fullMotherPhone ||
      (u.motherPhone === cleanPhone && u.motherDial === motherDial)
  );
  if (!found) {
    throw new Error("No Amma profile found for this number. Please register first.");
  }

  const updatedUser = {
    ...found,
    ...computeStage(found.pregnancyStartDate),
    lastLoginAt: new Date().toISOString(),
  };
  writeLocalUser(updatedUser);
  return updatedUser;
}

export async function fetchWelcomeJourneyDynamic(fullMotherPhone) {
  if (API_BASE && fullMotherPhone) {
    const response = await fetch(
      `${API_BASE}/api/welcome?phone=${encodeURIComponent(fullMotherPhone)}`
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to load welcome journey.");
    return data;
  }

  const activeProfile = getActiveLocalProfile(fullMotherPhone);
  if (!activeProfile) {
    throw new Error("No active mother profile found. Please register or log in.");
  }

  return {
    user: { ...activeProfile, ...computeStage(activeProfile.pregnancyStartDate) },
    journey: buildLocalJourney(activeProfile.pregnancyStartDate),
  };
}

// --- PAGE 4: DASHBOARD, ROUTINES & SOS ---
function buildWeeklyAdherence(phone, currentAdherence) {
  const store = readJsonStore(LOCAL_ROUTINES_KEY, {});
  const userRoutines = store[phone] || [];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const todayIndex = (new Date().getDay() + 6) % 7;

  return days.map((day, idx) => {
    const dayItems = userRoutines.filter((r) => r.dayOfWeek === idx);
    let score = 0;
    if (idx === todayIndex) {
      score = currentAdherence;
    } else if (dayItems.length > 0) {
      score = Math.round(
        (dayItems.filter((item) => item.completed).length / dayItems.length) * 100
      );
    }
    return { day, score, goal: 100 };
  });
}

export async function fetchDashboardDataDynamic(fullMotherPhone) {
  if (API_BASE && fullMotherPhone) {
    const response = await fetch(
      `${API_BASE}/api/dashboard?phone=${encodeURIComponent(fullMotherPhone)}`
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to load dashboard.");
    return data;
  }

  const profile = getActiveLocalProfile(fullMotherPhone);
  if (!profile) {
    throw new Error("No active profile found. Please register or log in.");
  }

  const store = readJsonStore(LOCAL_ROUTINES_KEY, {});
  const routines = store[profile.fullMotherPhone] || [];
  const completedCount = routines.filter((r) => r.completed).length;
  const adherenceRate = routines.length
    ? Math.round((completedCount / routines.length) * 100)
    : 0;

  return {
    user: { ...profile, ...computeStage(profile.pregnancyStartDate) },
    routines,
    adherenceRate,
    completedCount,
    totalCount: routines.length,
    weeklyAdherence: buildWeeklyAdherence(profile.fullMotherPhone, adherenceRate),
  };
}

export async function addRoutineDynamic({ motherPhone, title, timeSlot, category }) {
  const cleanTitle = String(title || "").trim();
  if (!motherPhone || !cleanTitle) {
    throw new Error("Please enter a routine title.");
  }

  const routineDate = new Date().toISOString().split("T")[0];
  const dayOfWeek = (new Date().getDay() + 6) % 7;

  if (API_BASE) {
    const response = await fetch(`${API_BASE}/api/routines`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        motherPhone,
        title: cleanTitle,
        timeSlot: timeSlot || "08:30 AM",
        category: category || "Care",
        routineDate,
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to add routine.");
    return data.routine;
  }

  const store = readJsonStore(LOCAL_ROUTINES_KEY, {});
  const list = store[motherPhone] || [];
  const item = {
    id: Date.now(),
    motherPhone,
    title: cleanTitle,
    timeSlot: timeSlot || "08:30 AM",
    category: category || "Care",
    completed: false,
    routineDate,
    dayOfWeek,
  };
  store[motherPhone] = [...list, item];
  writeJsonStore(LOCAL_ROUTINES_KEY, store);
  return item;
}

export async function toggleRoutineDynamic(motherPhone, routineId, completed) {
  if (API_BASE) {
    const response = await fetch(`${API_BASE}/api/routines/${routineId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to update routine.");
    return data.routine;
  }

  const store = readJsonStore(LOCAL_ROUTINES_KEY, {});
  const list = store[motherPhone] || [];
  let updated = null;
  store[motherPhone] = list.map((item) => {
    if (item.id === routineId) {
      updated = { ...item, completed };
      return updated;
    }
    return item;
  });
  writeJsonStore(LOCAL_ROUTINES_KEY, store);
  return updated;
}

export async function deleteRoutineDynamic(motherPhone, routineId) {
  if (API_BASE) {
    const response = await fetch(`${API_BASE}/api/routines/${routineId}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to remove routine.");
    return { deleted: true, id: routineId };
  }

  const store = readJsonStore(LOCAL_ROUTINES_KEY, {});
  store[motherPhone] = (store[motherPhone] || []).filter((item) => item.id !== routineId);
  writeJsonStore(LOCAL_ROUTINES_KEY, store);
  return { deleted: true, id: routineId };
}

export async function triggerSosAlertDynamic(payload) {
  if (API_BASE) {
    const response = await fetch(`${API_BASE}/api/sos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to log SOS alert.");
    return data.alert;
  }

  const alerts = readJsonStore(LOCAL_SOS_KEY, []);
  const entry = { id: Date.now(), ...payload, createdAt: new Date().toISOString() };
  alerts.unshift(entry);
  writeJsonStore(LOCAL_SOS_KEY, alerts);
  return entry;
}

// --- PAGE 5: DIET PLAN & HYDRATION ---
export async function fetchDietLogsDynamic(motherPhone) {
  if (API_BASE && motherPhone) {
    const response = await fetch(
      `${API_BASE}/api/diet?phone=${encodeURIComponent(motherPhone)}`
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to fetch diet logs.");
    return data;
  }

  const store = readJsonStore(LOCAL_DIET_KEY, {});
  return store[motherPhone] || { meals: [], waterGlasses: 0 };
}

export async function addDietMealDynamic(motherPhone, mealPayload) {
  const date = new Date().toISOString().split("T")[0];
  if (API_BASE) {
    const response = await fetch(`${API_BASE}/api/diet/meals`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ motherPhone, ...mealPayload, date }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to log meal.");
    return data;
  }

  const store = readJsonStore(LOCAL_DIET_KEY, {});
  const current = store[motherPhone] || { meals: [], waterGlasses: 0 };
  const newMeal = { id: Date.now(), ...mealPayload, date };
  store[motherPhone] = { ...current, meals: [...current.meals, newMeal] };
  writeJsonStore(LOCAL_DIET_KEY, store);
  return newMeal;
}

export async function deleteDietMealDynamic(motherPhone, mealId) {
  if (API_BASE) {
    const response = await fetch(`${API_BASE}/api/diet/meals/${mealId}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to remove meal.");
    return { deleted: true, id: mealId };
  }

  const store = readJsonStore(LOCAL_DIET_KEY, {});
  const current = store[motherPhone] || { meals: [], waterGlasses: 0 };
  store[motherPhone] = {
    ...current,
    meals: (current.meals || []).filter((m) => m.id !== mealId),
  };
  writeJsonStore(LOCAL_DIET_KEY, store);
  return { deleted: true, id: mealId };
}

export async function updateWaterIntakeDynamic(motherPhone, waterGlasses) {
  if (API_BASE) {
    const response = await fetch(`${API_BASE}/api/diet/water`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ motherPhone, waterGlasses }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to update water intake.");
    return data;
  }

  const store = readJsonStore(LOCAL_DIET_KEY, {});
  const current = store[motherPhone] || { meals: [], waterGlasses: 0 };
  store[motherPhone] = { ...current, waterGlasses };
  writeJsonStore(LOCAL_DIET_KEY, store);
  return { waterGlasses };
}

// --- PAGE 6: VITALS & HEALTH HISTORY ---
export async function fetchVitalsLogsDynamic(motherPhone) {
  if (API_BASE && motherPhone) {
    const response = await fetch(
      `${API_BASE}/api/vitals?phone=${encodeURIComponent(motherPhone)}`
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to fetch vitals.");
    return data.logs || [];
  }

  const store = readJsonStore(LOCAL_VITALS_KEY, {});
  return store[motherPhone] || [];
}

export async function addVitalLogDynamic(motherPhone, vitalPayload) {
  if (API_BASE) {
    const response = await fetch(`${API_BASE}/api/vitals`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ motherPhone, ...vitalPayload }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to save vitals.");
    return data.entry;
  }

  const store = readJsonStore(LOCAL_VITALS_KEY, {});
  const list = store[motherPhone] || [];
  const entry = { id: Date.now(), ...vitalPayload };
  const next = [...list, entry].sort((a, b) => a.date.localeCompare(b.date));
  store[motherPhone] = next;
  writeJsonStore(LOCAL_VITALS_KEY, store);
  return entry;
}

export async function deleteVitalLogDynamic(motherPhone, vitalId) {
  if (API_BASE) {
    const response = await fetch(`${API_BASE}/api/vitals/${vitalId}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete vital entry.");
    return { deleted: true, id: vitalId };
  }

  const store = readJsonStore(LOCAL_VITALS_KEY, {});
  store[motherPhone] = (store[motherPhone] || []).filter((v) => v.id !== vitalId);
  writeJsonStore(LOCAL_VITALS_KEY, store);
  return { deleted: true, id: vitalId };
}



// yoga api


const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "https://amma-worker.amamma.workers.dev";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `API error: ${response.status}`);
  }

  return data;
}

export const getProfile = (phone) =>
  request(`/api/profile?phone=${encodeURIComponent(phone)}`);

export const saveProfile = (profile) =>
  request("/api/profile", {
    method: "PUT",
    body: JSON.stringify(profile),
  });

export const getYogaSessions = (phone) =>
  request(`/api/yoga?phone=${encodeURIComponent(phone)}`);

export const saveYogaSession = (session) =>
  request("/api/yoga/sessions", {
    method: "POST",
    body: JSON.stringify(session),
  });
