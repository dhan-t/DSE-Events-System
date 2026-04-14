import React from 'react';

const LiveRegistrationTable = ({ registrations, onRowClick }) => {
  return (
    <div className="bg-bank-surface border border-bank-border rounded-[24px] overflow-hidden shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead className="bg-bank-hover/30 border-b border-bank-border">
          <tr>
            <th className="p-5 text-[10px] font-black uppercase tracking-widest text-bank-muted">Guest</th>
            <th className="p-5 text-[10px] font-black uppercase tracking-widest text-bank-muted">Department</th>
            <th className="p-5 text-[10px] font-black uppercase tracking-widest text-bank-muted text-right">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-bank-border">
          {registrations.length === 0 ? (
            <tr>
              <td colSpan="3" className="p-20 text-center text-bank-muted italic font-medium">
                No active registrations in the stream...
              </td>
            </tr>
          ) : (
            registrations.map((guest) => (
              <tr 
                key={guest.id} 
                onClick={() => onRowClick(guest)}
                className="hover:bg-bank-hover/20 transition-colors cursor-pointer group"
              >
                <td className="p-5">
                  <p className="text-bank-cream font-bold text-lg leading-tight">{guest.firstName} {guest.lastName}</p>
                  <p className="text-[11px] text-bank-muted font-mono mt-0.5">{guest.id}</p>
                </td>
                <td className="p-5 text-bank-muted text-sm font-medium">{guest.dept}</td>
                <td className="p-5 text-right">
                  <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase 
                    ${guest.isProxy 
                      ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' 
                      : 'bg-bank-accent/10 text-bank-accent border border-bank-accent/20'}`}>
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