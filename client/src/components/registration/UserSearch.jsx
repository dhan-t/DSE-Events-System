import React, { useState, useEffect } from "react";
import { Search } from "lucide-react";

// ❗ Make sure 'searchProvider' is added to this list of props:
const UserSearch = ({ onSelect, disabled, searchProvider }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  // Handle live search from API
  useEffect(() => {
    const fetchResults = async () => {
      if (query.length > 1 && searchProvider) {
        const data = await searchProvider(query);
        setResults(data);
        setActiveIndex(data.length > 0 ? 0 : -1);
      } else {
        setResults([]);
        setActiveIndex(-1);
      }
    };

    const timer = setTimeout(fetchResults, 300); // Debounce
    return () => clearTimeout(timer);
  }, [query, searchProvider]);

  const handleKeyDown = (e) => {
    if (results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === "Enter" && activeIndex !== -1) {
      e.preventDefault();
      onSelect(results[activeIndex]);
      setQuery("");
    }
  };

  return (
    <div className="relative w-full">
      <div
        className={`flex items-center bg-bank-surface border border-bank-border rounded-full px-6 py-4 transition-all focus-within:ring-2 focus-within:ring-bank-accent focus-within:bg-bank-hover ${disabled ? "opacity-50 grayscale" : ""}`}
      >
        <Search className="text-bank-muted mr-4" size={24} />
        <input
          type="text"
          className="bg-transparent border-none outline-none text-xl text-bank-cream placeholder:text-bank-muted w-full"
          placeholder="Enter ID or Name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
      </div>

      {results.length > 0 && !disabled && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-bank-surface border border-bank-border rounded-[28px] overflow-hidden shadow-2xl z-40">
          {results.map((user, index) => {
            const isClaimed = user.attended === 1;
            return (
              <button
                key={user.clientId}
                onClick={() => {
                  if (!isClaimed) {
                    onSelect(user);
                    setQuery("");
                  }
                }}
                onMouseEnter={() => setActiveIndex(index)}
                disabled={isClaimed}
                className={`w-full p-6 text-left transition-all flex justify-between items-center group
                  ${isClaimed ? "bg-bank-bg/50 opacity-50 cursor-not-allowed text-bank-muted" : index === activeIndex ? "bg-bank-accent text-bank-bg shadow-inner" : "hover:bg-bank-hover text-bank-cream"}`}
              >
                <div>
                  <p
                    className={`text-lg font-bold ${isClaimed ? "line-through" : ""}`}
                  >
                    {user.name}
                  </p>

                  <p
                    className={`text-xs italic ${index === activeIndex && !isClaimed ? "text-bank-bg/70" : "text-bank-muted"}`}
                  >
                    {user.dept} • {user.id || "NON-EMPLOYEE"}
                  </p>
                </div>

                {isClaimed ? (
                  <span className="text-[10px] font-black uppercase tracking-tighter bg-red-500/20 text-red-400 px-3 py-1 rounded-full">
                    Already Claimed
                  </span>
                ) : index === activeIndex ? (
                  <span className="text-[10px] font-black uppercase tracking-tighter opacity-80">
                    Press Enter to Select
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UserSearch;
