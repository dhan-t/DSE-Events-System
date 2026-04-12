import React from 'react';
import { Camera, PenTool, Check } from 'lucide-react';

const RegistrationForm = ({ user, onSubmit }) => {
  if (!user) return null;

  return (
    <div className="bg-white/[0.03] border border-white/[0.08] rounded-[28px] p-6 shadow-2xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h3 className="text-bank-light font-bold text-xs uppercase tracking-widest mb-4">Guest Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <ReadOnlyField label="Employee ID" value={user.id} />
            <ReadOnlyField label="Client ID" value={user.clientId} />
            <ReadOnlyField label="First Name" value={user.firstName} />
            <ReadOnlyField label="Last Name" value={user.lastName} />
            <div className="col-span-2">
              <ReadOnlyField label="Department" value={user.dept} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <HardwareBox icon={Camera} label="Take Photo" />
          <HardwareBox icon={PenTool} label="Sign Here" />
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-white/10 flex justify-end">
        <button 
          onClick={onSubmit}
          className="bg-bank-light text-bank-dark px-10 py-4 rounded-full font-bold flex items-center gap-2 hover:bg-bank-cream transition-all shadow-lg active:scale-95"
        >
          Confirm & Complete <Check size={20} />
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

const HardwareBox = ({ icon: Icon, label }) => (
  <div className="aspect-square bg-white/5 rounded-2xl border border-dashed border-white/20 flex flex-col items-center justify-center group hover:border-bank-light transition-colors cursor-pointer">
    <Icon className="text-white/20 group-hover:text-bank-light mb-2" />
    <span className="text-[10px] text-white/40 group-hover:text-bank-light">{label}</span>
  </div>
);

export default RegistrationForm;