import React, { useState } from "react";
import { Monitor, Save, Calendar, Info } from "lucide-react";
import M3Button from "../common/Button";

const EventForm = ({ initialData, onSave, guestCount }) => {
  const [form, setForm] = useState(initialData);

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4">
      <div className="bg-bank-surface border border-bank-border rounded-[32px] p-8 shadow-2xl">
        <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
          <Info className="text-bank-accent" /> Event Details
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Left: Metadata */}
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-bank-muted uppercase tracking-widest">
                Event Name
              </label>
              <input
                className="w-full bg-bank-bg border border-bank-border rounded-2xl p-4 outline-none focus:border-bank-accent transition-all"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ex: Q3 Shareholder Meeting"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-bank-muted uppercase tracking-widest">
                Scheduled Date
              </label>
              <input
                type="date"
                className="w-full bg-bank-bg border border-bank-border rounded-2xl p-4 outline-none focus:border-bank-accent transition-all text-white [color-scheme:dark]"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
          </div>

          {/* Right: Workstations */}
          <div className="bg-bank-bg/50 p-6 rounded-[24px] border border-bank-border">
            <h3 className="text-[10px] font-bold text-bank-muted mb-4 flex items-center gap-2 uppercase tracking-widest">
              <Monitor size={14} /> Active Workstations
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-3 bg-bank-surface rounded-xl border border-bank-border">
                <span className="text-xs font-mono">SERVER-MAIN (Host)</span>
                <div className="w-2 h-2 rounded-full bg-green-500" />
              </div>
              <p className="text-[10px] text-bank-muted mt-4 italic">
                Other laptops on the network will appear here automatically once
                they connect.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex items-center justify-between border-t border-bank-border pt-8">
          <div className="text-xs text-bank-muted">
            Ready to process{" "}
            <span className="text-bank-accent font-bold">{guestCount}</span>{" "}
            records.
          </div>
          <M3Button size="lg" onClick={() => onSave(form)}>
            Initialize Dashboard
          </M3Button>
        </div>
      </div>
    </div>
  );
};

export default EventForm;
