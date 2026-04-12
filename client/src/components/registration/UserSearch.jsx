import React, { useState } from 'react';
import { Search } from 'lucide-react';

const UserSearch = ({ onSelect, disabled }) => {
  const [query, setQuery] = useState('');
  
  // Hardcoded for now so you can test immediately
  const mockData = [
    { id: '2024-001', firstName: 'Dhan', lastName: 'Tamparong', name: 'Dhan Tamparong', dept: 'Machine Learning', clientId: 'BANK-09' },
    { id: '2024-002', firstName: 'Juan', lastName: 'Dela Cruz', name: 'Juan Dela Cruz', dept: 'Operations', clientId: 'BANK-01' }
  ];

  const results = query.length > 1 
    ? mockData.filter(u => u.name.toLowerCase().includes(query.toLowerCase()) || u.id.includes(query)) 
    : [];

  return (
    <div className="relative w-full">
      <div className={`flex items-center bg-white/10 border border-white/10 rounded-full px-6 py-4 transition-all focus-within:ring-2 focus-within:ring-bank-light focus-within:bg-white/15 ${disabled ? 'opacity-50 grayscale' : ''}`}>
        <Search className="text-bank-light mr-4" size={24} />
        <input 
          type="text"
          className="bg-transparent border-none outline-none text-xl text-bank-cream placeholder:text-white/20 w-full"
          placeholder="Enter Employee ID or Full Name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={disabled}
        />
      </div>

      {results.length > 0 && !disabled && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-bank-mid/90 backdrop-blur-xl border border-white/10 rounded-[28px] overflow-hidden shadow-2xl z-40">
          {results.map(user => (
            <button 
              key={user.id}
              onClick={() => { onSelect(user); setQuery(''); }}
              className="w-full p-6 text-left hover:bg-bank-light hover:text-bank-dark transition-all flex justify-between items-center group"
            >
              <div>
                <p className="text-lg font-bold">{user.name}</p>
                <p className="text-xs opacity-70 italic">{user.dept} • {user.id}</p>
              </div>
              <Search size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserSearch;