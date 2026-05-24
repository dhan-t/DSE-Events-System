import React, { useState, useEffect } from "react";
import { Search } from "lucide-react";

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
    <div
      style={{ fontFamily: "'Roboto', sans-serif" }}
      className="relative w-full"
    >
      {/* SEARCH INPUT */}
      <div
        className={`flex items-center bg-ky-bg border-2 border-ky-border rounded-[24px] px-6 py-4 transition-all focus-within:border-ky-button-primary focus-within:shadow-sm ${
          disabled ? "opacity-50 grayscale" : ""
        }`}
      >
        <Search className="text-ky-muted mr-4 flex-shrink-0" size={24} />
        <input
          type="text"
          className="bg-transparent border-none outline-none text-lg text-ky-text font-bold placeholder:text-ky-muted placeholder:font-bold placeholder:uppercase w-full"
          placeholder="Search for your name or Employee ID to begin"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          autoFocus
        />
      </div>

      {/* DROPDOWN RESULTS */}
      {results.length > 0 && !disabled && (
        <div className="absolute top-full left-0 right-0 mt-3 bg-ky-surface border border-ky-border rounded-[24px] overflow-hidden shadow-xl z-40">
          {results.map((user, index) => {
            const isClaimed = user.attended === 1;
            const isActive = index === activeIndex;

            return (
              <button
                key={user.clientId}
                onClick={() => {
                  if (!isClaimed) {
                    onSelect(user);
                    setQuery("");
                  }
                }}
                onMouseEnter={() => !isClaimed && setActiveIndex(index)}
                disabled={isClaimed}
                className={`w-full p-5 text-left transition-all flex justify-between items-center group border-b border-ky-border last:border-none
                  ${
                    isClaimed
                      ? "bg-ky-bg/40 opacity-60 cursor-not-allowed text-ky-muted"
                      : isActive
                        ? "bg-ky-button-primary text-white"
                        : "hover:bg-ky-bg text-ky-text"
                  }`}
              >
                <div>
                  <p
                    className={`text-sm font-black uppercase tracking-tight ${
                      isClaimed ? "line-through opacity-70" : ""
                    }`}
                  >
                    {user.name}
                  </p>

                  <p
                    className={`text-[10px] font-bold uppercase tracking-widest mt-1 ${
                      isActive && !isClaimed ? "text-white/80" : "text-ky-muted"
                    }`}
                  >
                    {user.dept} <span className="mx-1 opacity-50">•</span>{" "}
                    {user.id || "NON-EMPLOYEE"}
                  </p>
                </div>

                {isClaimed ? (
                  <span className="text-[10px] font-black uppercase tracking-widest bg-red-500/10 text-red-500 px-3 py-1.5 rounded-lg border border-red-500/20">
                    Claimed
                  </span>
                ) : isActive ? (
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-90">
                    ↵ Select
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
