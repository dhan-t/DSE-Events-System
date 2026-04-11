import React, { useState } from 'react';
import Register from './pages/Register';
import Admin from './pages/Admin';
import Analytics from './pages/Analytics';
import TheDump from './pages/TheDump';
import './styles/globals.css';

function App() {
  const [view, setView] = useState('register'); // register, admin, analytics

  return (
    <div className="min-h-screen">
      {/* Dev Navigation Overlay */}
      <nav className="fixed bottom-4 left-4 flex gap-2 bg-black/50 p-2 rounded-full backdrop-blur-md z-50 border border-white/10">
        <button 
          onClick={() => setView('register')}
          className={`px-4 py-1 rounded-full text-xs ${view === 'register' ? 'bg-[#a7c957] text-black' : 'text-white'}`}
        >
          Registration View
        </button>
        <button 
          onClick={() => setView('admin')}
          className={`px-4 py-1 rounded-full text-xs ${view === 'admin' ? 'bg-[#a7c957] text-black' : 'text-white'}`}
        >
          Admin Panel
        </button>
        <button 
          onClick={() => setView('analytics')}
          className={`px-4 py-1 rounded-full text-xs ${view === 'analytics' ? 'bg-[#a7c957] text-black' : 'text-white'}`}
        >
          Analytics
        </button>
        <button 
          onClick={() => setView('dump')}
          className={`px-4 py-1 rounded-full text-xs ${view === 'dump' ? 'bg-[#a7c957] text-black' : 'text-white'}`}
        >
          The Dump (UI Kit)
        </button>

      </nav>

      {/* Main Content Area */}
      {view === 'register' && <Register />}
      {view === 'admin' && <Admin />}
      {view === 'analytics' && <Analytics />}
      {view === 'dump' && <TheDump />}
    </div>
  );
}

export default App;