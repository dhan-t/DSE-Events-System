// src/App.jsx
import React, { useState, useEffect } from 'react';
import Register from './pages/Register';
import Admin from './pages/Admin';
import Machine from './pages/Machine'; // 👈 NEW: Import the Machine component
import { Sun, Moon, Layout, ShieldCheck, Monitor } from 'lucide-react';


function App() {
  // --- 1. PATH-BASED INITIAL VIEW ---
  // Detect if the URL is /machine, /admin, or /register on load
  const getInitialView = () => {
    const path = window.location.pathname;
    if (path === '/machine') return 'machine';
    if (path === '/register') return 'register';
    return 'admin'; // Default to admin for dev
  };

  const [view, setView] = useState(getInitialView());
  const [isLight, setIsLight] = useState(false);

  // --- PERSISTENT ADMIN STATE ---
  const [adminState, setAdminState] = useState({
    configStep: 1,
    masterList: [],
    eventDetails: { name: '', date: '', connectedPCs: [] }
  });

  const toggleTheme = () => {
    setIsLight(!isLight);
    document.documentElement.classList.toggle('light-mode');
  };

  return (
    <div className="min-h-screen selection:bg-bank-accent selection:text-bank-dark bg-bank-bg text-bank-cream">
      
      {/* 2. UPDATED VIEW SWITCHER */}
      <nav className="fixed bottom-6 right-6 flex items-center gap-2 bg-bank-surface/80 p-2 rounded-full backdrop-blur-md z-50 border border-bank-border shadow-2xl">
        <button onClick={toggleTheme} className="p-2 hover:bg-bank-hover rounded-full transition-colors text-bank-muted">
          {isLight ? <Moon size={18} /> : <Sun size={18} />}
        </button>
        <div className="w-[1px] h-4 bg-bank-border mx-1" />
        
        {/* MACHINE BUTTON (For Volunteers) */}
        <button 
          onClick={() => setView('machine')} 
          className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 transition-all 
            ${view === 'machine' ? 'bg-bank-accent text-bank-bg' : 'text-bank-muted'}`}
        >
          <Monitor size={14} /> MACHINE
        </button>

        <button 
          onClick={() => setView('register')} 
          className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 transition-all 
            ${view === 'register' ? 'bg-bank-accent text-bank-bg' : 'text-bank-muted'}`}
        >
          <Layout size={14} /> REGISTER
        </button>

        <button 
          onClick={() => setView('admin')} 
          className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 transition-all 
            ${view === 'admin' ? 'bg-bank-accent text-bank-bg' : 'text-bank-muted'}`}
        >
          <ShieldCheck size={14} /> ADMIN
        </button>
      </nav>

      {/* 3. CONDITIONAL RENDERING (Including Machine) */}
      <main>
        {view === 'machine' ? (
          <Machine />
        ) : view === 'register' ? (
          <Register />
        ) : (
          <Admin 
            adminState={adminState} 
            setAdminState={setAdminState} 
          />
        )}
      </main>
    </div>
  );
}

export default App;