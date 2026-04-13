import React from 'react';
import { Users, UserCheck, UserPlus, Clock, ArrowLeft, Download } from 'lucide-react';
import M3Button from '../common/Button';
import RegistrationChart from './RegistrationCharts';

const AdminDashboard = ({ eventDetails, masterList, onReset }) => {
  // Mock live data - later this will come from your Express/SQLite API
  const totalExpected = masterList.length || 5000;
  const totalCheckedIn = 1240; 
  const proxyClaims = 145;
  const completionRate = ((totalCheckedIn / totalExpected) * 100).toFixed(1);

  return (
    <div className="animate-in fade-in duration-700">
      {/* 1. Top Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <M3Button variant="ghost" size="sm" onClick={onReset} icon={ArrowLeft}>Back to Setup</M3Button>
            <span className="text-bank-light/20">|</span>
            <h2 className="text-2xl font-black text-bank-cream tracking-tight">{eventDetails.name}</h2>
          </div>
          <p className="text-bank-light text-xs font-bold uppercase tracking-widest ml-1">Live Event Monitoring • {eventDetails.date}</p>
        </div>
        <M3Button icon={Download} variant="primary">Export Attendance CSV</M3Button>
      </div>

      {/* 2. KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard 
          icon={Users} 
          label="Total Expected" 
          value={totalExpected.toLocaleString()} 
          color="text-bank-cream" 
        />
        <MetricCard 
          icon={UserCheck} 
          label="Total Checked-In" 
          value={totalCheckedIn.toLocaleString()} 
          color="text-bank-light"
          subtext={`${completionRate}% Completion`}
        />
        <MetricCard 
          icon={UserPlus} 
          label="Proxy Claims" 
          value={proxyClaims} 
          color="text-orange-300" 
          subtext={`${((proxyClaims/totalCheckedIn)*100).toFixed(1)}% of attendees`}
        />
        <MetricCard 
          icon={Clock} 
          label="Avg. Wait Time" 
          value="45s" 
          color="text-bank-light"
          subtext="Per station"
        />
      </div>

      {/* 3. Main Data Visualization Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Registration Velocity Chart */}
        <div className="lg:col-span-2 bg-white/[0.03] border border-white/[0.08] rounded-[32px] p-6 h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-bank-light">Registration Velocity</h3>
            <span className="text-[10px] bg-bank-light/10 text-bank-light px-2 py-1 rounded-full">Live Updates</span>
          </div>
          <RegistrationChart />
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-white/[0.03] border border-white/[0.08] rounded-[32px] p-6 flex flex-col">
          <h3 className="text-sm font-bold uppercase tracking-widest text-bank-light mb-6">Recent Activity</h3>
          <div className="space-y-4 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
            <ActivityItem name="Dhan Tamparong" time="2 mins ago" type="Direct" />
            <ActivityItem name="Juan Dela Cruz" time="5 mins ago" type="Proxy" />
            <ActivityItem name="Maria Santos" time="8 mins ago" type="Direct" />
            <ActivityItem name="Angelo Basilio" time="12 mins ago" type="Direct" />
            <ActivityItem name="Iber Bonilla" time="15 mins ago" type="Direct" />
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ icon: Icon, label, value, color, subtext }) => (
  <div className="bg-white/[0.03] border border-white/[0.08] rounded-[28px] p-6 hover:bg-white/[0.05] transition-all">
    <div className="flex items-center gap-3 mb-2">
      <div className="p-2 bg-white/5 rounded-xl"><Icon size={18} className="text-bank-light" /></div>
      <span className="text-[10px] font-bold text-bank-light uppercase tracking-widest">{label}</span>
    </div>
    <div className={`text-3xl font-black ${color}`}>{value}</div>
    {subtext && <div className="text-[10px] opacity-40 mt-1 font-medium">{subtext}</div>}
  </div>
);

const ActivityItem = ({ name, time, type }) => (
  <div className="flex justify-between items-center p-3 bg-white/5 rounded-2xl border border-white/5">
    <div>
      <p className="text-sm font-bold text-bank-cream">{name}</p>
      <p className="text-[10px] opacity-40">{time}</p>
    </div>
    <span className={`text-[9px] px-2 py-1 rounded-full font-bold uppercase ${type === 'Proxy' ? 'bg-orange-500/20 text-orange-300' : 'bg-bank-light/20 text-bank-light'}`}>
      {type}
    </span>
  </div>
);

export default AdminDashboard;