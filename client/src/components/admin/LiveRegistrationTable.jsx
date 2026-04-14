import React, { useState } from 'react';
import { Search, UserCheck, Users, Clock, Monitor } from 'lucide-react';

const LiveRegistrationTable = ({ registrations = [] }) => {
  const [filter, setFilter] = useState('');

  // Filtering logic so admin can find a specific registration quickly
  const filteredData = registrations.filter(reg => 
    reg.name.toLowerCase().includes(filter.toLowerCase()) || 
    reg.id.includes(filter)
  );

  return (
    <div className="bg-bank-surface border border-bank-border rounded-[32px] overflow-hidden flex flex-col h-[500px]">
      {/* Table Header / Toolbar */}
      <div className="p-6 border-b border-bank-border flex flex-col md:flex-row justify-between items-center gap-4 bg-bank-surface/50 backdrop-blur-md">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-bank-light">Live Registration Feed</h3>
          <p className="text-[10px] text-bank-muted uppercase tracking-tighter">Real-time data from all connected workstations</p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-bank-muted" size={14} />
          <input 
            type="text"
            placeholder="Search logs (ID or Name)..."
            className="w-full bg-bank-bg border border-bank-border rounded-full py-2 pl-10 pr-4 text-xs outline-none focus:border-bank-accent transition-all"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
      </div>

      {/* The Table Content */}
      <div className="overflow-auto custom-scrollbar flex-1">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-bank-surface z-10 shadow-sm">
            <tr className="border-b border-bank-border">
              <th className="p-4 text-[10px] font-black text-bank-muted uppercase tracking-widest">Guest Info</th>
              <th className="p-4 text-[10px] font-black text-bank-muted uppercase tracking-widest text-center">Workstation</th>
              <th className="p-4 text-[10px] font-black text-bank-muted uppercase tracking-widest text-center">Method</th>
              <th className="p-4 text-[10px] font-black text-bank-muted uppercase tracking-widest text-right">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredData.map((reg, index) => (
              <tr 
                key={`${reg.id}-${index}`} 
                className="hover:bg-bank-hover/30 transition-colors animate-in fade-in slide-in-from-left-2 duration-500"
              >
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-bank-bg border border-bank-border flex items-center justify-center">
                      <UserCheck size={14} className="text-bank-accent" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-bank-cream">{reg.name}</p>
                      <p className="text-[10px] text-bank-muted font-mono">{reg.id}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-center">
                  <div className="inline-flex items-center gap-1.5 bg-bank-bg px-2 py-1 rounded-md border border-bank-border">
                    <Monitor size={10} className="text-bank-muted" />
                    <span className="text-[10px] font-mono text-bank-muted">{reg.stationId || 'WS-01'}</span>
                  </div>
                </td>
                <td className="p-4 text-center">
                  {reg.isProxy ? (
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-orange-500/10 text-orange-400 px-2 py-1 rounded-full border border-orange-500/20">
                      <Users size={10} /> PROXY
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-bank-accent/10 text-bank-accent px-2 py-1 rounded-full border border-bank-accent/20">
                      DIRECT
                    </span>
                  )}
                </td>
                <td className="p-4 text-right">
                  <div className="flex flex-col items-end">
                    <span className="text-xs font-medium text-bank-cream">{reg.timestamp}</span>
                    <span className="text-[9px] text-bank-muted flex items-center gap-1">
                      <Clock size={8} /> Just now
                    </span>
                  </div>
                </td>
              </tr>
            ))}
            {filteredData.length === 0 && (
              <tr>
                <td colSpan="4" className="p-20 text-center text-bank-muted italic text-sm">
                  Waiting for incoming registrations...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LiveRegistrationTable;