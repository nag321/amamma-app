import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import "./App.css";
import PageReader from "./components/PageReader";

// Landing and authentication
import LandingPage from "./pages/LandingPage";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";

// Welcome and home
import WelcomePage from "./pages/WelcomePage";
import Home from "./pages/Home";
import DashboardPage from "./pages/DashboardPage";

// Pregnancy and baby care
import BabyGrowth from "./pages/BabyGrowth";
import DietPlanPage from "./pages/DietPlanPage";
import PregnancyYoga from "./pages/PregnancyYoga";
import PregnancyCalendar from "./pages/PregnancyCalendar";

// Health management
import VitalsAndHistoryPage from "./pages/VitalsAndHistoryPage";
import DoctorAppointments from "./pages/DoctorAppointments";

// Profile and voice stories
import Profile from "./pages/Profile";
import AmmaVoiceStories from "./pages/AmmaVoiceStories";

const pages = [
  ["/", LandingPage],
  ["/register", RegisterPage],
  ["/login", LoginPage],
  ["/welcome", WelcomePage],
  ["/home", Home],
  ["/dashboard", DashboardPage],
  ["/baby-growth", BabyGrowth],
  ["/diet-plan", DietPlanPage],
  ["/pregnancy-yoga", PregnancyYoga],
  ["/calendar", PregnancyCalendar],
  ["/vitals", VitalsAndHistoryPage],
  ["/appointments", DoctorAppointments],
  ["/profile", Profile],
  ["/amma-voice-stories", AmmaVoiceStories],
];

// Other addresses used in links: [from, to]
const redirects = [
  ["/landing", "/"],
  ["/nutrition", "/diet-plan"],
  ["/health-tracker", "/vitals"],
  ["/VitalsAndHistoryPage", "/vitals"],
  ["/pregnancy-dashboard", "/dashboard"],
  ["/AmmaVoiceStories", "/amma-voice-stories"],
];

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <PageReader />
        <Routes>
          {pages.map(([path, Page]) => (
            <Route key={path} path={path} element={<Page />} />
          ))}
          {redirects.map(([from, to]) => (
            <Route key={from} path={from} element={<Navigate to={to} replace />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;