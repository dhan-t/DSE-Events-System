import React, { useState } from 'react';
import { Monitor, Save, Palette, Calendar } from 'lucide-react';
import M3Button from '../common/Button';

const EventForm = ({ initialData, onSave, guestCount }) => {
  const [form, setForm] = useState(initialData);

  // Mock "Connected PCs" discovery
  const mockAvailablePCs = [
    { id: 'LT-BK-001', ip: '192.168.1.12', status: 'online' },
    { id: 'LT-BK-005', ip: '192.168.1.15', status: 'online' },
    { id: 'LT-BK-009', ip: '192.168.1.20', status: 'offline' },
  ];

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-8">
      <div className="bg-white/5 border border-white/10 rounded-[32px] p-8 shadow-2xl">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
          <Palette className="text-bank-light" /> Event Configuration
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Side: General Info */}
          <div className="space-y-6">
            <div>
              <label className="text-[10px] font-bold text-bank-light uppercase tracking-widest block mb-2">Event Name</label>
              <input 
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-bank-light"
                value={form.name}
                onChange={e => setForm({...form, name: e.target.value})}
                placeholder="e.g., Annual General Assembly 2026"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-bank-light uppercase tracking-widest block mb-2">Event Date</label>
              <input 
                type="date"
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-bank-light"
                value={form.date}
                onChange={e => setForm({...form, date: e.target.value})}
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-bank-light uppercase tracking-widest block mb-2">Primary Theme Color</label>
              <div className="flex gap-4 items-center bg-white/5 p-4 rounded-2xl border border-white/10">
                <input 
                  type="color"
                  className="w-12 h-12 rounded-lg cursor-pointer bg-transparent border-none"
                  value={form.primaryColor}
                  onChange={e => setForm({...form, primaryColor: e.target.value})}
                />
                <span className="font-mono text-sm opacity-60 uppercase">{form.primaryColor}</span>
              </div>
            </div>
          </div>

          {/* Right Side: Network Discovery */}
          <div className="bg-black/20 p-6 rounded-[24px] border border-white/5">
            <h3 className="text-xs font-bold text-bank-light mb-4 flex items-center gap-2">
              <Monitor size={14} /> CONNECTED WORKSTATIONS ({mockAvailablePCs.length})
            </h3>
            <div className="space-y-3">
              {mockAvailablePCs.map(pc => (
                <div key={pc.id} className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
                  <div>
                    <p className="text-xs font-bold">{pc.id}</p>
                    <p className="text-[10px] opacity-40">{pc.ip}</p>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${pc.status === 'online' ? 'bg-green-500 shadow-[0_0_8px_green]' : 'bg-red-500'}`} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex items-center justify-between border-t border-white/10 pt-8">
          <div className="text-sm">
            <span className="text-bank-light font-bold">{guestCount}</span> Guests Loaded from Masterlist
          </div>
          <M3Button size="lg" icon={Save} onClick={() => onSave(form)}>
            Save & Launch Dashboard
          </M3Button>
        </div>
      </div>
    </div>
  );
};

export default EventForm;