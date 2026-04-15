import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  Users, Target, UserCheck, Activity, Monitor, CheckCircle2, 
  FileDown, FileText, Power, AlertTriangle 
} from 'lucide-react';
import io from 'socket.io-client';

const socket = io('http://localhost:5000');

const AdminPage = ({ eventSettings }) => {
  const [stats, setStats] = useState({ attendees: 0, percentQuota: 0, proxies: 0, uptime: "00:00:00" });
  const [attendees, setAttendees] = useState([]);
  const [machines, setMachines] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [showEndModal, setShowEndModal] = useState(false);

  useEffect(() => {
    // Initial Fetch
    const fetchData = async () => {
      const res = await fetch('http://localhost:5000/api/admin/registrations');
      const data = await res.json();
      setAttendees(data.filter(g => g.attended === 1).reverse());
    };
    fetchData();

    // Listen for live updates
    socket.on('new_registration', (newUser) => {
      setAttendees(prev => [newUser, ...prev]);
    });
    
    socket.on('update_machines', (data) => setMachines(data));

    // Stats Ticker (Uptime)
    const interval = setInterval(async () => {
      const res = await fetch('http://localhost:5000/api/admin/stats');
      const data = await res.json();
      setStats(data);
    }, 1000);

    return () => {
      socket.off('new_registration');
      socket.off('update_machines');
      clearInterval(interval);
    };
  }, []);

  const handleExportXLSX = () => {
    // Direct link to the backend export endpoint
    window.location.href = 'http://localhost:5000/api/admin/export/csv';
  };

  const handleEndEvent = async () => {
    // Logic to wipe the database or finalize
    console.log("Event terminated by admin.");
    setShowEndModal(false);
    // You could add a fetch call here to clear the DB if needed
  };

  return (
    <div className="min-h-screen bg-bank-bg p-8 text-bank-cream space-y-10">
      
      {/* HEADER SECTION */}
      <header className="mb-10">
        <h1 className="text-4xl font-bold tracking-tight">
          {eventSettings?.eventName || "General Assembly"}
        </h1>
        <div className="flex items-center gap-4 mt-2">
           <p className="text-bank-muted font-medium">
             {eventSettings?.eventDate || "April 15, 2026"}
           </p>
           <span className="px-3 py-1 bg-bank-accent/10 text-bank-accent text-[10px] font-black uppercase rounded-full tracking-widest">
             Admin View
           </span>
        </div>
      </header>

      {/* DASHBOARD STATS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <StatCard icon={Users} label="Current Attendees" value={stats.attendees} />
        <StatCard icon={Target} label="Percent Till Quota" value={`${stats.percentQuota}%`} />
        <StatCard icon={UserCheck} label="Representative Claims" value={stats.proxies} />
        <StatCard icon={Activity} label="System Uptime" value={stats.uptime} />
      </div>

      {/* REGISTRATION FLOW CHART */}
      <div className="bg-bank-surface border border-bank-border rounded-3xl p-8 mb-10">
        <div className="flex justify-between items-center mb-8">
          <h3 className="font-bold uppercase text-xs tracking-widest text-bank-muted">Registration Flow</h3>
          <div className="flex bg-bank-bg p-1 rounded-xl border border-bank-border gap-2">
            {['1H', '30M', '15M', 'LIVE'].map(t => (
              <button key={t} className={`px-4 py-1.5 text-[10px] font-black rounded-lg transition-all ${t === 'LIVE' ? 'bg-bank-accent text-bank-bg' : 'text-bank-muted hover:text-bank-cream'}`}>{t}</button>
            ))}
          </div>
        </div>
        <div className="h-64">
           <ResponsiveContainer width="100%" height="100%">
             <LineChart data={chartData}>
               <CartesianGrid strokeDasharray="3 3" stroke="#2c2c2e" vertical={false} />
               <XAxis dataKey="time" stroke="#8e8e93" fontSize={10} tickLine={false} axisLine={false} />
               <YAxis stroke="#8e8e93" fontSize={10} tickLine={false} axisLine={false} />
               <Tooltip contentStyle={{ backgroundColor: '#1c1c1e', border: '1px solid #3a3a3c' }} />
               <Line type="monotone" dataKey="count" stroke="#4ca154" strokeWidth={3} dot={false} />
             </LineChart>
           </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mb-10">
        {/* LIVE ATTENDEE TABLE (2/3 Width) */}
        <div className="lg:col-span-2 bg-bank-surface border border-bank-border rounded-3xl overflow-hidden">
          <div className="p-6 border-b border-bank-border">
            <h3 className="font-bold uppercase text-xs tracking-widest text-bank-muted">Live Attendance Feed</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-bank-bg text-[10px] font-black text-bank-muted uppercase tracking-widest">
                <tr>
                  <th className="p-4">ClientID</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Dept</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Visuals</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bank-border">
                {attendees.map(guest => (
                  <tr key={guest.clientId} className="hover:bg-bank-hover transition-colors">
                    <td className="p-4 text-xs font-mono">{guest.clientId}</td>
                    <td className="p-4">
                      <p className="font-bold text-sm">{guest.name}</p>
                      <p className="text-[10px] text-bank-muted">{guest.id || 'NO-ID'}</p>
                    </td>
                    <td className="p-4 text-xs text-bank-muted">{guest.dept}</td>
                    <td className="p-4">
                      <span className={`text-[9px] font-black px-2 py-1 rounded ${guest.isAuthorizedClaim ? 'bg-orange-500/10 text-orange-500' : 'bg-bank-accent/10 text-bank-accent'}`}>
                        {guest.isAuthorizedClaim ? 'PROXY' : 'SELF'}
                      </span>
                    </td>
                    <td className="p-4 flex gap-2">
                       {guest.photoPath && <CheckCircle2 size={14} className="text-bank-accent" />}
                       {guest.sigPath && <CheckCircle2 size={14} className="text-bank-accent" />}
                    </td>
                    <td className="p-4 text-[10px] font-bold text-bank-muted uppercase">{guest.regTime.split('T')[1].split('.')[0]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* MACHINES AVAILABLE (1/3 Width) */}
        <div className="bg-bank-surface border border-bank-border rounded-3xl p-6 h-fit">
          <h3 className="font-bold uppercase text-xs tracking-widest text-bank-muted mb-6 flex items-center gap-2">
            <Monitor size={16} /> Machines Available
          </h3>
          <div className="space-y-4">
            {machines.map(m => (
              <div key={m.id} className="flex items-center justify-between p-4 bg-bank-bg rounded-2xl border border-bank-border">
                <div>
                  <p className="font-bold text-bank-cream">{m.stationId}</p>
                  <p className="text-[10px] text-bank-muted">{m.ip}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-bank-accent rounded-full animate-pulse" />
                  <span className="text-[10px] font-black text-bank-accent uppercase">Online</span>
                </div>
              </div>
            ))}
            {machines.length === 0 && <p className="text-center py-10 text-bank-muted text-xs italic">No machines connected...</p>}
          </div>
        </div>
      </div>

      {/* EVENT CONTROL CENTER (Bottom Section) */}
      <section className="bg-bank-surface border border-bank-border rounded-3xl p-8 shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          
          {/* LEFT: EVENT PREVIEW */}
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-bank-accent/10 rounded-2xl flex items-center justify-center text-bank-accent">
              <FileText size={32} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-bank-muted mb-1">Active Masterlist Preview</p>
              <h4 className="text-xl font-bold text-bank-cream">{eventSettings?.eventName || "General Assembly"}</h4>
              <p className="text-sm text-bank-muted font-medium">Event Date: <span className="text-bank-accent">{eventSettings?.eventDate || "April 15, 2026"}</span></p>
            </div>
          </div>

          {/* RIGHT: ACTIONS */}
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={handleExportXLSX}
              className="flex items-center gap-2 px-6 py-3 bg-bank-bg border border-bank-border rounded-xl font-bold text-xs uppercase tracking-widest hover:border-bank-accent hover:text-bank-accent transition-all active:scale-95"
            >
              <FileDown size={18} /> Export XLSX
            </button>

            <button 
              className="flex items-center gap-2 px-6 py-3 bg-bank-bg border border-bank-border rounded-xl font-bold text-xs uppercase tracking-widest opacity-40 cursor-not-allowed"
              title="PDF logic pending"
            >
              <FileText size={18} /> Generate Report
            </button>

            <button 
              onClick={() => setShowEndModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-500/10 active:scale-95"
            >
              <Power size={18} /> End Event
            </button>
          </div>
        </div>
      </section>

      {/* END EVENT TWO-FACTOR MODAL */}
      {showEndModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-6">
          <div className="bg-bank-surface border border-bank-border rounded-[32px] p-8 w-full max-w-md shadow-2xl text-center animate-in zoom-in-95 duration-200">
            <div className="w-20 h-20 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={40} />
            </div>
            <h3 className="text-2xl font-bold text-bank-cream mb-2">Confirm Event Termination</h3>
            <p className="text-bank-muted text-sm mb-8 leading-relaxed">
              Are you sure you want to end the event? Please ensure all data has been exported before proceeding. This action will finalize the registration session.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={handleEndEvent}
                className="w-full py-4 bg-red-500 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-red-600 transition-all shadow-lg active:scale-95"
              >
                Yes, End Event
              </button>
              <button 
                onClick={() => setShowEndModal(false)}
                className="w-full py-4 bg-bank-bg text-bank-muted font-bold rounded-2xl hover:text-bank-cream transition-colors"
              >
                No, Keep Running
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value }) => (
  <div className="bg-bank-surface border border-bank-border p-6 rounded-3xl flex items-center gap-6 shadow-xl">
    <div className="p-4 bg-bank-bg rounded-2xl">
      <Icon size={28} className="text-bank-accent" />
    </div>
    <div>
      <p className="text-[10px] font-black uppercase tracking-widest text-bank-muted">{label}</p>
      <p className="text-2xl font-bold text-bank-cream">{value}</p>
    </div>
  </div>
);

export default AdminPage;