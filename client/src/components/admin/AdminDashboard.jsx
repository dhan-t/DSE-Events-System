import React, { useState } from 'react';
import { 
  Users, UserCheck, UserPlus, Clock, 
  ArrowLeft, Download, Search, Monitor, 
  TrendingUp, Activity 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer 
} from 'recharts';
import M3Button from '../common/Button';

// --- MOCK DATA FOR INITIALIZATION ---
const MOCK_CHART_DATA = [
  { time: '08:00', count: 120 },
  { time: '09:00', count: 450 },
  { time: '10:00', count: 890 },
  { time: '11:00', count: 1240 },
  { time: '12:00', count: 1100 },
  { time: '13:00', count: 600 },
];

const MOCK_LIVE_REGS = [
  { id: 'EMP-9901', name: 'Dhan Tamparong', timestamp: '08:51:22', isProxy: false, stationId: 'LT-BK-001' },
  { id: 'EMP-4421', name: 'Juan Dela Cruz', timestamp: '08:50:10', isProxy: true, stationId: 'LT-BK-005' },
  { id: 'EMP-1102', name: 'Maria Clara', timestamp: '08:48:55', isProxy: false, stationId: 'LT-BK-001' },
  { id: 'EMP-8872', name: 'Iber Bonilla', timestamp: '08:45:12', isProxy: false, stationId: 'LT-BK-002' },
  { id: 'EMP-5561', name: 'Angelo Basilio', timestamp: '08:42:01', isProxy: false, stationId: 'LT-BK-003' },
];

// --- SUB-COMPONENTS ---

const MetricCard = ({ icon: Icon, label, value, subtext }) => (
  <div className="bg-bank-surface border border-bank-border rounded-[24px] p-5 hover:bg-bank-hover transition-all">
    <div className="flex items-center gap-3 mb-3">
      <div className="p-2 bg-bank-bg rounded-lg border border-bank-border">
        <Icon size={16} className="text-bank-accent" />
      </div>
      <span className="text-[10px] font-bold text-bank-muted uppercase tracking-widest">{label}</span>
    </div>
    <div className="text-3xl font-black text-bank-cream tracking-tighter">{value}</div>
    {subtext && <div className="text-[10px] text-bank-accent/60 mt-1 font-medium italic">{subtext}</div>}
  </div>
);

const AdminDashboard = ({ eventDetails, masterList, onReset }) => {
  const [filter, setFilter] = useState('');
  
  const totalExpected = masterList.length || 5000;
  const totalCheckedIn = 1240; 
  const completionRate = ((totalCheckedIn / totalExpected) * 100).toFixed(1);

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-700">
      
      {/* 1. TOP BAR */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-bank-surface/30 p-4 rounded-[24px] border border-bank-border">
        <div className="flex items-center gap-4">
          <M3Button variant="secondary" size="sm" onClick={onReset} icon={ArrowLeft}>Reset</M3Button>
          <div>
            <h2 className="text-xl font-black text-bank-cream leading-tight">{eventDetails.name || 'UNNAMED EVENT'}</h2>
            <p className="text-[10px] text-bank-muted font-bold uppercase tracking-widest flex items-center gap-2">
               <Activity size={10} className="text-bank-accent animate-pulse" /> Live Metrics • {eventDetails.date}
            </p>
          </div>
        </div>
        <M3Button icon={Download} variant="primary">Export Master CSV</M3Button>
      </div>

      {/* 2. KPI GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard icon={Users} label="Total Expected" value={totalExpected.toLocaleString()} />
        <MetricCard icon={UserCheck} label="Checked-In" value={totalCheckedIn.toLocaleString()} subtext={`${completionRate}% Reached`} />
        <MetricCard icon={UserPlus} label="Proxy Claims" value="145" subtext="11.6% of total" />
        <MetricCard icon={Clock} label="Avg. Process" value="48s" subtext="Per guest" />
      </div>

      {/* 3. TRENDS & RECENT LOGS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Registration Velocity Chart */}
        <div className="lg:col-span-2 bg-bank-surface border border-bank-border rounded-[32px] p-6 min-h-[350px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xs font-bold uppercase tracking-widest text-bank-muted flex items-center gap-2">
              <TrendingUp size={14} /> Registration Velocity
            </h3>
            <div className="flex gap-2">
              <span className="w-2 h-2 rounded-full bg-bank-accent animate-pulse" />
              <span className="text-[9px] text-bank-muted uppercase font-bold">Real-time Feed</span>
            </div>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_CHART_DATA}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ffffff" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#ffffff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#9aa0a6', fontSize: 10}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9aa0a6', fontSize: 10}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e1e1e', borderRadius: '12px', border: '1px solid #3c4043', fontSize: '12px' }}
                  itemStyle={{ color: '#ffffff' }}
                />
                <Area type="monotone" dataKey="count" stroke="#ffffff" strokeWidth={2} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Small Recent Activity List */}
        <div className="bg-bank-surface border border-bank-border rounded-[32px] p-6">
          <h3 className="text-xs font-bold uppercase tracking-widest text-bank-muted mb-6">Live Logs</h3>
          <div className="space-y-4">
            {MOCK_LIVE_REGS.slice(0, 4).map((reg) => (
              <div key={reg.id} className="flex justify-between items-center p-3 bg-bank-bg rounded-2xl border border-bank-border">
                <div>
                  <p className="text-xs font-bold text-bank-cream">{reg.name}</p>
                  <p className="text-[10px] text-bank-muted font-mono">{reg.stationId}</p>
                </div>
                <span className={`text-[8px] px-2 py-1 rounded-full font-black ${reg.isProxy ? 'bg-white/10 text-bank-muted border border-white/10' : 'bg-bank-accent text-bank-bg'}`}>
                  {reg.isProxy ? 'PROXY' : 'DIRECT'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. FULL WIDTH LIVE TABLE */}
      <div className="bg-bank-surface border border-bank-border rounded-[32px] overflow-hidden flex flex-col h-[500px] shadow-2xl">
        <div className="p-6 border-b border-bank-border flex flex-col md:flex-row justify-between items-center gap-4 bg-bank-surface/50">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-bank-cream">Consolidated Registration Feed</h3>
            <p className="text-[10px] text-bank-muted font-medium">Monitoring {totalCheckedIn} successful check-ins</p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-bank-muted" size={14} />
            <input 
              type="text"
              placeholder="Filter by ID or Name..."
              className="w-full bg-bank-bg border border-bank-border rounded-full py-2.5 pl-12 pr-4 text-xs outline-none focus:border-bank-accent transition-all"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-auto flex-1 custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-bank-surface z-10 shadow-sm">
              <tr className="border-b border-bank-border">
                <th className="p-4 text-[10px] font-black text-bank-muted uppercase tracking-widest pl-8">Guest Profile</th>
                <th className="p-4 text-[10px] font-black text-bank-muted uppercase tracking-widest text-center">Workstation</th>
                <th className="p-4 text-[10px] font-black text-bank-muted uppercase tracking-widest text-center">Type</th>
                <th className="p-4 text-[10px] font-black text-bank-muted uppercase tracking-widest text-right pr-8">Time Logged</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {MOCK_LIVE_REGS.map((reg) => (
                <tr key={reg.id} className="hover:bg-bank-hover/50 transition-colors group">
                  <td className="p-4 pl-8">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-bank-bg border border-bank-border flex items-center justify-center text-bank-accent group-hover:scale-110 transition-transform">
                        <UserCheck size={14} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-bank-cream">{reg.name}</p>
                        <p className="text-[10px] text-bank-muted font-mono uppercase">{reg.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <span className="text-[10px] font-mono bg-bank-bg px-2 py-1 rounded border border-bank-border text-bank-muted">
                      {reg.stationId}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`text-[9px] font-black px-2 py-1 rounded-full ${reg.isProxy ? 'text-bank-muted border border-bank-border' : 'text-bank-accent bg-bank-accent/5'}`}>
                      {reg.isProxy ? 'PROXY-CLAIM' : 'DIRECT-IN'}
                    </span>
                  </td>
                  <td className="p-4 text-right pr-8">
                    <p className="text-xs font-bold text-bank-cream">{reg.timestamp}</p>
                    <p className="text-[9px] text-bank-muted uppercase tracking-tighter">Approved</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;