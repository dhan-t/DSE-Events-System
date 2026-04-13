import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';

const UserSearch = ({ onSelect, disabled }) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  
  // Mock data - replace with your actual fetch later
  const mockData = [
    { id: '2024-001', firstName: 'Dhan', lastName: 'Tamparong', name: 'Dhan Tamparong', dept: 'Machine Learning', clientId: 'BANK-09' },
    { id: '2024-002', firstName: 'Juan', lastName: 'Dela Cruz', name: 'Juan Dela Cruz', dept: 'Operations', clientId: 'BANK-01' }
  ];

  const results = query.length > 1 
    ? mockData.filter(u => u.name.toLowerCase().includes(query.toLowerCase()) || u.id.includes(query)) 
    : [];

  // Reset highlight when query changes
  useEffect(() => {
    setActiveIndex(results.length > 0 ? 0 : -1);
  }, [query, results.length]);

  const handleKeyDown = (e) => {
    if (results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === 'Enter' && activeIndex !== -1) {
      e.preventDefault();
      onSelect(results[activeIndex]);
      setQuery('');
    }
  };

  return (
    <div className="relative w-full">
      <div className={`flex items-center bg-white/10 border border-white/10 rounded-full px-6 py-4 transition-all focus-within:ring-2 focus-within:ring-bank-light focus-within:bg-white/15 ${disabled ? 'opacity-50 grayscale' : ''}`}>
        <Search className="text-bank-light mr-4" size={24} />
        <input 
          type="text"
          className="bg-transparent border-none outline-none text-xl text-bank-cream placeholder:text-white/20 w-full"
          placeholder="ID or Name (Use Arrow Keys + Enter)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          autoFocus
        />
      </div>

      {results.length > 0 && !disabled && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-bank-mid/90 backdrop-blur-xl border border-white/10 rounded-[28px] overflow-hidden shadow-2xl z-40">
          {results.map((user, index) => (
            <button 
              key={user.id}
              onClick={() => { onSelect(user); setQuery(''); }}
              onMouseEnter={() => setActiveIndex(index)}
              className={`w-full p-6 text-left transition-all flex justify-between items-center group
                ${index === activeIndex ? 'bg-bank-light text-bank-dark shadow-inner' : 'hover:bg-white/5 text-bank-cream'}`}
            >
              <div>
                <p className="text-lg font-bold">{user.name}</p>
                <p className={`text-xs italic ${index === activeIndex ? 'text-bank-dark/70' : 'opacity-70'}`}>
                  {user.dept} • {user.id}
                </p>
              </div>
              {index === activeIndex && <span className="text-xs font-bold uppercase tracking-tighter">Enter to Select</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserSearch;