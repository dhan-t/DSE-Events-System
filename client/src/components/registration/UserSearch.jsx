import React, { useState } from 'react';

const UserSearch = ({ guestList, onSelect }) => {
  const [query, setQuery] = useState('');

  // The "Fuzzy" filter logic
  const filteredResults = query.length < 2 
    ? [] 
    : guestList.filter(user => 
        user.name.toLowerCase().includes(query.toLowerCase()) || 
        user.id.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 5); // Limit to 5 results for clean UI on small screens

  return (
    <div className="space-y-4">
      <div className="flex flex-col">
        <label className="mb-2 text-sm font-medium">Search by Name or Employee ID</label>
        <input
          type="text"
          className="p-3 rounded-lg bg-white/10 border border-white/20 focus:border-[#a7c957] outline-none transition-all"
          placeholder="e.g. 2021-0001 or Dhan..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        {filteredResults.map(user => (
          <button
            key={user.id}
            onClick={() => onSelect(user)}
            className="w-full p-4 text-left rounded-lg bg-white/5 hover:bg-[#6a994e] transition-colors flex justify-between items-center"
          >
            <div>
              <p className="font-bold">{user.name}</p>
              <p className="text-xs opacity-60">{user.id} • {user.dept}</p>
            </div>
            <span className="text-[#a7c957]">Select →</span>
          </button>
        ))}
        {query.length >= 2 && filteredResults.length === 0 && (
          <p className="text-center py-4 opacity-50 text-sm">No matches found. Check your spelling or ID.</p>
        )}
      </div>
    </div>
  );
};

export default UserSearch;