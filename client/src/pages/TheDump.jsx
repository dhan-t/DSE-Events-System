import React from 'react';
import { Search, User, CheckCircle, ArrowRight, Download, BarChart3 } from 'lucide-react';

// --- ATOMIC COMPONENTS ---

const M3Button = ({ variant = 'primary', size = 'md', children, icon: Icon }) => {
  const base = "inline-flex items-center justify-center font-medium transition-all active:scale-95 rounded-full gap-2";
  
  const variants = {
    primary: "bg-[#a7c957] text-[#386641] hover:bg-[#f2e8cf] shadow-lg",
    secondary: "bg-white/10 text-[#f2e8cf] hover:bg-white/20 border border-white/10",
    ghost: "text-[#a7c957] hover:bg-[#a7c957]/10",
    danger: "bg-red-500/20 text-red-200 border border-red-500/30 hover:bg-red-500/40"
  };

  const sizes = {
    sm: "px-4 py-1.5 text-xs",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base shadow-xl"
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]}`}>
      {Icon && <Icon size={size === 'sm' ? 14 : 18} />}
      {children}
    </button>
  );
};

const M3Input = ({ label, placeholder, icon: Icon }) => (
  <div className="flex flex-col gap-1.5 w-full">
    {label && <label className="text-xs font-semibold ml-4 text-[#a7c957] uppercase tracking-wider">{label}</label>}
    <div className="relative">
      {Icon && <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />}
      <input 
        placeholder={placeholder}
        className={`w-full bg-white/5 border border-white/10 rounded-2xl py-3 ${Icon ? 'pl-12' : 'px-4'} pr-4 text-[#f2e8cf] focus:border-[#a7c957] focus:ring-1 focus:ring-[#a7c957] outline-none transition-all placeholder:text-white/20`}
      />
    </div>
  </div>
);

const M3Card = ({ title, subtitle, children }) => (
  <div className="bg-white/[0.03] border border-white/[0.08] rounded-[28px] p-6 shadow-sm hover:shadow-md transition-shadow">
    {title && <h3 className="text-xl font-bold text-[#f2e8cf] mb-1">{title}</h3>}
    {subtitle && <p className="text-sm text-[#a7c957] mb-4">{subtitle}</p>}
    {children}
  </div>
);

// --- THE DUMP PAGE ---

const TheDump = () => {
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-12 pb-24">
      <section>
        <h2 className="text-[#f2e8cf] text-sm font-bold mb-6 opacity-50 uppercase tracking-[0.2em]">01. Buttons</h2>
        <div className="flex flex-wrap items-end gap-6">
          <M3Button size="lg" icon={CheckCircle}>Primary Large</M3Button>
          <M3Button>Primary Medium</M3Button>
          <M3Button size="sm">Primary Small</M3Button>
          <M3Button variant="secondary" icon={Download}>Secondary</M3Button>
          <M3Button variant="ghost">Ghost Action</M3Button>
          <M3Button variant="danger">Danger Style</M3Button>
        </div>
      </section>

      <section>
        <h2 className="text-[#f2e8cf] text-sm font-bold mb-6 opacity-50 uppercase tracking-[0.2em]">02. Form Inputs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <M3Input label="Employee Search" placeholder="Start typing name..." icon={Search} />
          <M3Input label="Department" placeholder="e.g. Loans Management" icon={User} />
        </div>
      </section>

      <section>
        <h2 className="text-[#f2e8cf] text-sm font-bold mb-6 opacity-50 uppercase tracking-[0.2em]">03. Cards & Containers</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <M3Card title="Total Guests" subtitle="Live from Database">
            <div className="text-5xl font-black mt-2">4,829</div>
            <div className="mt-4 flex items-center gap-2 text-xs text-green-400">
              <ArrowRight size={14} /> 96% of capacity reached
            </div>
          </M3Card>
          
          <M3Card title="System Health" subtitle="Local Network Status">
            <div className="space-y-3 mt-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex justify-between items-center text-sm p-2 bg-white/5 rounded-xl">
                  <span>Laptop 0{i}</span>
                  <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
                </div>
              ))}
            </div>
          </M3Card>

          <M3Card title="Export Data" subtitle="Generate Event Reports">
             <div className="h-full flex flex-col justify-end gap-2">
                <M3Button variant="secondary" size="sm" icon={Download}>Attendance CSV</M3Button>
                <M3Button variant="secondary" size="sm" icon={BarChart3}>Analytics PDF</M3Button>
             </div>
          </M3Card>
        </div>
      </section>

      <section>
        <h2 className="text-[#f2e8cf] text-sm font-bold mb-6 opacity-50 uppercase tracking-[0.2em]">04. Analytics Visualization (Proxy)</h2>
        <M3Card title="Guest Check-in Velocity" subtitle="People registered per hour">
          <div className="h-48 w-full mt-4 flex items-end gap-2 px-2">
            {[40, 70, 45, 90, 65, 80, 95, 40, 60, 85].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                <div 
                  className="w-full bg-[#a7c957] rounded-t-lg transition-all group-hover:bg-[#f2e8cf]" 
                  style={{ height: `${h}%` }}
                ></div>
                <span className="text-[10px] opacity-40 italic">{8 + i}am</span>
              </div>
            ))}
          </div>
        </M3Card>
      </section>
    </div>
  );
};

export default TheDump;