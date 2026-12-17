CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mother_name TEXT NOT NULL,
  mother_phone TEXT NOT NULL UNIQUE,
  mother_dial TEXT NOT NULL DEFAULT '+91',
  husband_name TEXT NOT NULL,
  husband_phone TEXT NOT NULL,
  husband_dial TEXT NOT NULL DEFAULT '+91',
  relative_name TEXT NOT NULL,
  relative_phone TEXT NOT NULL,
  relative_dial TEXT NOT NULL DEFAULT '+91',
  pregnancy_start_date TEXT NOT NULL,
  current_month INTEGER NOT NULL DEFAULT 1,
  current_week INTEGER NOT NULL DEFAULT 1,
  language TEXT NOT NULL DEFAULT 'te',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_mother_phone ON users(mother_phone);

CREATE TABLE IF NOT EXISTS routines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mother_phone TEXT NOT NULL,
  title TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Care',
  completed INTEGER NOT NULL DEFAULT 0,
  routine_date TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_routines_phone_date ON routines(mother_phone, routine_date);

CREATE TABLE IF NOT EXISTS sos_alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mother_phone TEXT NOT NULL,
  husband_phone TEXT,
  relative_phone TEXT,
  latitude REAL,
  longitude REAL,
  message TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS diet_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mother_phone TEXT NOT NULL,
  meal_name TEXT NOT NULL,
  meal_slot TEXT NOT NULL,
  calories INTEGER NOT NULL DEFAULT 0,
  protein INTEGER NOT NULL DEFAULT 0,
  water_glasses INTEGER NOT NULL DEFAULT 0,
  log_date TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_diet_phone_date ON diet_logs(mother_phone, log_date);

CREATE TABLE IF NOT EXISTS vitals_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mother_phone TEXT NOT NULL,
  recorded_date TEXT NOT NULL,
  systolic INTEGER NOT NULL,
  diastolic INTEGER NOT NULL,
  weight_kg REAL NOT NULL,
  blood_sugar INTEGER,
  note TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_vitals_phone_date ON vitals_logs(mother_phone, recorded_date);