import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import { MotionConfig } from "framer-motion";

import LandingPage from "./pages/LandingPage";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import WelcomePage from "./pages/WelcomePage";
import DashboardPage from "./pages/DashboardPage";
import DietPlanPage from "./pages/DietPlanPage";
import VitalsAndHistoryPage from "./pages/VitalsAndHistoryPage";
import BondingStoriesPage from "./pages/BondingStoriesPage";

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          {/* Default route -> Landing Page (with 2s round intro) */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/landing" element={<LandingPage />} />

          {/* Page 1: Registration */}
          <Route path="/register" element={<RegisterPage />} />

          {/* Page 2: Login */}
          <Route path="/login" element={<LoginPage />} />

          {/* Page 3: Welcome */}
          <Route path="/welcome" element={<WelcomePage />} />

          {/* Page 4: Daily Care Dashboard & SOS */}
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Page 5: Trimester Diet & Hydration Plan */}
          <Route path="/diet-plan" element={<DietPlanPage />} />

          {/* Page 6: Vitals & Health History */}
          <Route path="/vitals" element={<VitalsAndHistoryPage />} />

          {/* Page 7: Amma Bonding Voice Stories */}
          <Route path="/bonding-stories" element={<BondingStoriesPage />} />
          <Route path="/stories" element={<Navigate to="/bonding-stories" replace />} />
          <Route path="/vault-stories" element={<Navigate to="/bonding-stories" replace />} />

          {/* Fallback for any unknown path */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;