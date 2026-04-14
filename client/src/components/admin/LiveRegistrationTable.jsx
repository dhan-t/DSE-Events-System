import React from 'react';

const LiveRegistrationTable = ({ registrations = [] }) => {
  // Defensive check: If registrations isn't an array, make it one
  const safeData = Array.isArray(registrations) ? registrations : [];

  return (
    <div className="bg-bank-surface border border-bank-border rounded-[32px] overflow-hidden shadow-2xl">
      <table className="w-full text-left border-collapse">
        <thead className="bg-white/5 text-bank-muted">
          <tr>
            <th className="p-5 text-[10px] font-black uppercase tracking-widest">Guest Details</th>
            <th className="p-5 text-[10px] font-black uppercase tracking-widest">Department</th>
            <th className="p-5 text-[10px] font-black uppercase tracking-widest text-right">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {safeData.length === 0 ? (
            <tr>
              <td colSpan="3" className="p-20 text-center text-bank-muted italic">
                No active registrations found.
              </td>
            </tr>
          ) : (
            safeData.map((guest) => (
              <tr key={guest.id || Math.random()} className="hover:bg-white/[0.02] transition-colors">
                <td className="p-5">
                  <p className="text-bank-cream font-bold text-lg">{guest.firstName || 'Unknown'} {guest.lastName || ''}</p>
                  <p className="text-[10px] text-bank-muted font-mono uppercase">{guest.id}</p>
                </td>
                <td className="p-5 text-bank-muted text-sm">{guest.dept || 'N/A'}</td>
                <td className="p-5 text-right">
                   <span className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase bg-bank-accent/10 text-bank-accent">
                    {guest.isProxy ? 'Proxy' : 'Present'}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default LiveRegistrationTable;