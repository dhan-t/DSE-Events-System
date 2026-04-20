import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Sun, Moon } from "lucide-react";
import Landing from "./pages/Landing";
import Admin from "./pages/Admin";
import Register from "./pages/Register";

function App() {
  const [isLight, setIsLight] = useState(false);

  const toggleTheme = () => {
    setIsLight(!isLight);
    document.documentElement.classList.toggle("light-mode");
  };

  return (
    <div className="min-h-screen selection:bg-bank-accent selection:text-bank-dark bg-bank-bg text-bank-cream">
      <BrowserRouter>
        {/* Theme Toggle - Always visible */}
        <button
          onClick={toggleTheme}
          className="fixed top-6 right-6 p-3 rounded-full bg-bank-surface border border-bank-border hover:border-bank-accent transition-all z-50"
        >
          {isLight ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        {/* Router */}
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
