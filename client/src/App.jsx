import React, { useState } from "react";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { Sun, Moon } from "lucide-react";
import Landing from "./pages/Landing";
import Admin from "./pages/Admin";
import Register from "./pages/Register";
import Machine from "./pages/Machine";
import CreateAdmin from "./pages/CreateAdmin";
import ResetPass from "./pages/ResetPass";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import EventDashboard from "./pages/EventDashboard";
import AdminSetup from "./pages/AdminSetup";
import TerminalSetup from "./pages/TerminalSetup";

function App() {
  const [isLight, setIsLight] = useState(false);

  const toggleTheme = () => {
    setIsLight(!isLight);
    document.documentElement.classList.toggle("light-mode");
  };

  return (
    <div
      className="min-h-screen selection:bg-ky-accent selection:text-ky-text bg-ky-bg text-ky-text"
      style={{ WebkitAppRegion: "no-drag" }} // Ensure entire app content is clickable
    >
      <HashRouter>
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="fixed bottom-6 left-6 p-3 rounded-full bg-ky-surface border border-ky-border hover:border-ky-button-primary transition-all z-50 hover:scale-110 active:scale-95"
          style={{ WebkitAppRegion: "no-drag" }} // CRITICAL FIX: Prevent Electron drag blocking
        >
          {isLight ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/register" element={<Register />} />
          <Route path="/terminal-setup" element={<TerminalSetup />} />
          <Route path="/machine" element={<Machine />} />
          <Route path="/createadmin" element={<CreateAdmin />} />
          <Route path="/resetpass" element={<ResetPass />} />
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/event-monitor" element={<EventDashboard />} />
          <Route path="/admin/setup" element={<AdminSetup />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </div>
  );
}

export default App;
