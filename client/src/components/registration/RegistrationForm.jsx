import React, { useState } from 'react';
import { Camera, PenTool, Check, Users } from 'lucide-react';

const RegistrationForm = ({ user, onSubmit }) => {
  const [isProxy, setIsProxy] = useState(false); // New state for proxy logic

  if (!user) return null;

  return (
    <div className="bg-white/[0.03] border border-white/[0.08] rounded-[28px] p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-300">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          {/* Header with Proxy Toggle */}
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-bank-light font-bold text-xs uppercase tracking-widest">Guest Information</h3>
            
            {/* MD3 Style Switch */}
            <label className="flex items-center gap-2 cursor-pointer group">
              <span className={`text-[10px] font-bold transition-colors ${isProxy ? 'text-bank-light' : 'text-white/30'}`}>
                CLAIMING FOR ANOTHER?
              </span>
              <div 
                onClick={() => setIsProxy(!isProxy)}
                className={`w-10 h-5 rounded-full relative transition-colors ${isProxy ? 'bg-bank-light' : 'bg-white/10'}`}
              >
                <div className={`absolute top-1 transition-all duration-300 w-3 h-3 rounded-full ${isProxy ? 'left-6 bg-bank-dark' : 'left-1 bg-white/40'}`} />
              </div>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <ReadOnlyField label="Employee ID" value={user.id} />
            <ReadOnlyField label="Client ID" value={user.clientId} />
            <ReadOnlyField label="First Name" value={user.firstName} />
            <ReadOnlyField label="Last Name" value={user.lastName} />
            <div className="col-span-2">
              <ReadOnlyField label="Department" value={user.dept} />
            </div>
          </div>

          {/* Visual Indicator for Proxy Mode */}
          {isProxy && (
            <div className="flex items-center gap-2 p-3 bg-bank-light/10 border border-bank-light/20 rounded-xl animate-in slide-in-from-left-2">
              <Users size={16} className="text-bank-light" />
              <p className="text-[10px] text-bank-light font-medium uppercase italic">Proxy Mode: capturing claimant details</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Labels now update dynamically based on isProxy state */}
          <HardwareBox 
            icon={Camera} 
            label={isProxy ? "Claimant Photo" : "Take Photo"} 
            active={isProxy}
          />
          <HardwareBox 
            icon={PenTool} 
            label={isProxy ? "Claimant Signature" : "Sign Here"} 
            active={isProxy}
          />
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-white/10 flex justify-end">
        <button 
          onClick={() => onSubmit({ ...user, isProxy })} // Passes proxy status to backend
          className="bg-bank-light text-bank-dark px-10 py-4 rounded-full font-bold flex items-center gap-2 hover:bg-bank-cream transition-all shadow-lg active:scale-95"
        >
          {isProxy ? 'Confirm Proxy Claim' : 'Confirm & Complete'} <Check size={20} />
        </button>
      </div>
    </div>
  );
};

const ReadOnlyField = ({ label, value }) => (
  <div className="bg-white/5 p-3 rounded-xl border border-white/5">
    <label className="block text-[10px] text-bank-light font-bold uppercase mb-1">{label}</label>
    <p className="text-bank-cream text-sm font-medium">{value || '---'}</p>
  </div>
);

const HardwareBox = ({ icon: Icon, label, active }) => (
  <div className={`aspect-square rounded-2xl border border-dashed flex flex-col items-center justify-center group transition-all cursor-pointer
    ${active ? 'bg-bank-light/5 border-bank-light' : 'bg-white/5 border-white/20 hover:border-bank-light'}`}>
    <Icon className={`mb-2 transition-colors ${active ? 'text-bank-light' : 'text-white/20 group-hover:text-bank-light'}`} />
    <span className={`text-[10px] px-2 text-center transition-colors ${active ? 'text-bank-light font-bold' : 'text-white/40 group-hover:text-bank-light'}`}>
      {label}
    </span>
  </div>
);

export default RegistrationForm;