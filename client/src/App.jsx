import React, { useState } from 'react';
import Register from './pages/Register';
import Admin from './pages/Admin';
import { Sun, Moon } from 'lucide-react';

function App() {
  const [view, setView] = useState('register');
  const [isLight, setIsLight] = useState(false);

  const toggleTheme = () => {
    setIsLight(!isLight);
    document.documentElement.classList.toggle('light-mode');
  };

  return (
    <div className="min-h-screen selection:bg-bank-accent selection:text-bank-dark">
      {/* Dev Navigation */}
      <nav className="fixed bottom-6 right-6 flex items-center gap-2 bg-bank-surface/80 p-2 rounded-full backdrop-blur-md z-50 border border-bank-border shadow-2xl">
        <button onClick={toggleTheme} className="p-2 hover:bg-bank-hover rounded-full transition-colors text-bank-muted hover:text-bank-accent">
          {isLight ? <Moon size={18} /> : <Sun size={18} />}
        </button>
        <div className="w-[1px] h-4 bg-bank-border mx-1" />
        <button onClick={() => setView('register')} className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${view === 'register' ? 'bg-bank-accent text-bank-bg' : 'text-bank-muted'}`}>REGISTRATION</button>
        <button onClick={() => setView('admin')} className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${view === 'admin' ? 'bg-bank-accent text-bank-bg' : 'text-bank-muted'}`}>ADMIN</button>
      </nav>

      {view === 'register' ? <Register /> : <Admin />}
    </div>
  );
}

export default App;