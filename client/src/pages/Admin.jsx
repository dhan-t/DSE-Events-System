import React, { useState, useEffect, useRef } from "react";
import {
  Users,
  Target,
  UserCheck,
  Activity,
  Monitor,
  CheckCircle2,
  FileDown,
  FileText,
  Power,
  AlertTriangle,
  Upload,
  Plus,
  Play,
  Calendar,
  Trash2,
  LayoutDashboard,
  Globe,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import io from "socket.io-client";

// Use the local network IP of your Master Laptop here
const socket = io("http://localhost:5000");

const AdminPage = () => {
  // --- STATE MANAGEMENT ---
  const [eventSettings, setEventSettings] = useState({
    eventName: "",
    eventDate: "",
    eventStatus: "empty",
  });
  const [stats, setStats] = useState({
    attendees: 0,
    percentQuota: 0,
    proxies: 0,
    uptime: "00:00:00",
  });
  const [attendees, setAttendees] = useState([]);
  const [machines, setMachines] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [showEndModal, setShowEndModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form State for New Event
  const [formName, setFormName] = useState("");
  const [formDate, setFormDate] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  // --- LIFECYCLE EFFECTS ---
  useEffect(() => {
    fetchInitialData();

    // Socket Listeners
    socket.on("new_registration", (newUser) => {
      setAttendees((prev) => [newUser, ...prev]);
    });

    socket.on("update_machines", (data) => setMachines(data));

    socket.on("status_change", (data) => {
      setEventSettings((prev) => ({ ...prev, eventStatus: data.status }));
      if (data.status === "empty") {
        // Reset local UI states on system wipe
        setAttendees([]);
        setChartData([]);
      }
    });

    // Background Stats Ticker
    const interval = setInterval(async () => {
      if (
        eventSettings.eventStatus === "active" ||
        eventSettings.eventStatus === "ended"
      ) {
        const res = await fetch("http://localhost:5000/api/admin/stats");
        const data = await res.json();
        setStats(data);
      }
    }, 1000);

    return () => {
      socket.off("new_registration");
      socket.off("update_machines");
      socket.off("status_change");
      clearInterval(interval);
    };
  }, [eventSettings.eventStatus]);

  const fetchInitialData = async () => {
    const setRes = await fetch("http://localhost:5000/api/admin/settings");
    const settings = await setRes.json();
    setEventSettings(settings);

    if (settings.eventStatus !== "empty") {
      const regRes = await fetch(
        "http://localhost:5000/api/admin/registrations",
      );
      const data = await regRes.json();
      setAttendees(data.filter((g) => g.attended === 1).reverse());
    }
  };

  // --- EVENT ACTIONS ---
  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!selectedFile || !formName || !formDate)
      return alert("Please fill all fields and select a file.");

    setIsLoading(true);
    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("eventName", formName);
    formData.append("eventDate", formDate);

    try {
      const res = await fetch(
        "http://localhost:5000/api/admin/upload-masterlist",
        {
          method: "POST",
          body: formData,
        },
      );
      const data = await res.json();
      if (data.success) {
        fetchInitialData();
      }
    } catch (err) {
      alert("Failed to initialize event.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartEvent = async () => {
    await fetch("http://localhost:5000/api/admin/start-event", {
      method: "POST",
    });
    fetchInitialData();
  };

  const handleEndEvent = async () => {
    await fetch("http://localhost:5000/api/admin/end-event", {
      method: "POST",
    });
    setShowEndModal(false);
    fetchInitialData();
  };

  const handleResetSystem = async () => {
    if (
      window.confirm("CRITICAL: This will wipe all data and photos. Proceed?")
    ) {
      await fetch("http://localhost:5000/api/admin/reset-system", {
        method: "POST",
      });
      setEventSettings({ eventName: "", eventDate: "", eventStatus: "empty" });
      setFormName("");
      setFormDate("");
    }
  };

  // --- RENDER LOGIC ---

  // 1. ONBOARDING VIEW (When status is 'empty')
  if (eventSettings.eventStatus === "empty") {
    return (
      <div className="min-h-screen bg-bank-bg flex items-center justify-center p-6 animate-in fade-in duration-700">
        <div className="w-full max-w-2xl bg-bank-surface border border-bank-border rounded-[32px] p-10 shadow-2xl">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-bank-accent/10 rounded-3xl flex items-center justify-center mx-auto mb-6 text-bank-accent">
              <Plus size={40} />
            </div>
            <h1 className="text-3xl font-black text-bank-cream uppercase tracking-tight">
              Create New Event
            </h1>
            <p className="text-bank-muted font-medium mt-2">
              Initialize the system by uploading your masterlist.
            </p>
          </div>

          <form onSubmit={handleCreateEvent} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <OnboardingInput
                label="Event Name"
                placeholder="e.g. General Assembly 2026"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
              />
              <OnboardingInput
                label="Event Date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                type="date"
              />
            </div>

            <div className="relative group">
              <input
                type="file"
                accept=".xlsx, .xls"
                onChange={(e) => setSelectedFile(e.target.files[0])}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div
                className={`p-10 border-2 border-dashed rounded-2xl flex flex-col items-center gap-4 transition-all
                ${selectedFile ? "bg-bank-accent/5 border-bank-accent" : "bg-bank-bg border-bank-border group-hover:border-bank-muted"}`}
              >
                <Upload
                  size={32}
                  className={
                    selectedFile ? "text-bank-accent" : "text-bank-muted"
                  }
                />
                <span className="text-xs font-black uppercase tracking-widest text-bank-muted">
                  {selectedFile
                    ? selectedFile.name
                    : "Drop Masterlist (.xlsx) here"}
                </span>
              </div>
            </div>

            <button
              disabled={isLoading}
              className="w-full py-5 bg-bank-accent text-bank-bg font-black uppercase tracking-widest rounded-2xl hover:scale-[1.01] active:scale-95 transition-all shadow-lg disabled:opacity-50"
            >
              {isLoading ? "Processing Masterlist..." : "Initialize Event"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 2. MAIN DASHBOARD (Lobby, Active, or Ended)
  return (
    <div className="min-h-screen bg-bank-bg p-8 text-bank-cream space-y-10 animate-in fade-in duration-500">
      {/* HEADER */}
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">
            {eventSettings.eventName}
          </h1>
          <div className="flex items-center gap-4 mt-2">
            <p className="text-bank-muted font-medium">
              {eventSettings.eventDate}
            </p>
            <span
              className={`px-3 py-1 text-[10px] font-black uppercase rounded-full tracking-widest border
               ${eventSettings.eventStatus === "active" ? "bg-bank-accent/10 border-bank-accent text-bank-accent animate-pulse" : "bg-bank-bg border-bank-border text-bank-muted"}`}
            >
              {eventSettings.eventStatus} View
            </span>
          </div>
        </div>

        {eventSettings.eventStatus === "waiting" && (
          <button
            onClick={handleStartEvent}
            className="flex items-center gap-3 px-8 py-4 bg-bank-accent text-bank-bg font-black uppercase tracking-widest rounded-2xl hover:scale-105 transition-all shadow-xl"
          >
            <Play size={20} fill="currentColor" /> Start Event
          </button>
        )}
      </header>

      {/* DASHBOARD STATS (Visible in Active/Ended) */}
      {eventSettings.eventStatus !== "waiting" && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard
            icon={Users}
            label="Current Attendees"
            value={stats.attendees}
          />
          <StatCard
            icon={Target}
            label="Percent Till Quota"
            value={`${stats.percentQuota}%`}
          />
          <StatCard
            icon={UserCheck}
            label="Representative Claims"
            value={stats.proxies}
          />
          <StatCard
            icon={Activity}
            label="System Uptime"
            value={stats.uptime}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* CENTER COLUMN: Feed or Chart */}
        <div className="lg:col-span-2 space-y-10">
          {/* CHART */}
          <div className="bg-bank-surface border border-bank-border rounded-[32px] p-8">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-bank-muted mb-8">
              Registration Flow (Per Minute)
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#2c2c2e"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="time"
                    stroke="#8e8e93"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#8e8e93"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1c1c1e",
                      border: "1px solid #3a3a3c",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#4ca154"
                    strokeWidth={3}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* TABLE */}
          <div className="bg-bank-surface border border-bank-border rounded-[32px] overflow-hidden">
            <div className="p-6 border-b border-bank-border flex justify-between items-center">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-bank-muted">
                Live Attendance Feed
              </h3>
              <span className="text-[10px] font-bold text-bank-muted italic">
                {attendees.length} Records found
              </span>
            </div>
            <div className="max-h-[500px] overflow-y-auto">
              <table className="w-full text-left">
                <thead className="bg-bank-bg/50 text-[9px] font-black text-bank-muted uppercase tracking-[0.2em] sticky top-0">
                  <tr>
                    <th className="p-4">ClientID</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Dept</th>
                    <th className="p-4">Visuals</th>
                    <th className="p-4">Audit Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-bank-border/30">
                  {attendees.map((guest) => (
                    <tr
                      key={guest.clientId}
                      className="hover:bg-bank-hover/30 transition-colors"
                    >
                      <td className="p-4 text-xs font-mono opacity-60">
                        {guest.clientId}
                      </td>
                      <td className="p-4">
                        <p className="font-bold text-sm text-bank-cream">
                          {guest.name}
                        </p>
                        <p className="text-[9px] font-black uppercase text-bank-accent">
                          {guest.isAuthorizedClaim
                            ? `Via ${guest.representativeName}`
                            : "Self Claim"}
                        </p>
                      </td>
                      <td className="p-4 text-xs text-bank-muted font-medium">
                        {guest.dept}
                      </td>
                      <td className="p-4 flex gap-2">
                        {guest.photoPath && (
                          <div
                            className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)]"
                            title="Photo OK"
                          />
                        )}
                        {guest.sigPath && (
                          <div
                            className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                            title="Sig OK"
                          />
                        )}
                      </td>
                      <td className="p-4 text-[10px] font-mono text-bank-muted">
                        {guest.regTime}
                      </td>
                    </tr>
                  ))}
                  {attendees.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="p-10 text-center text-xs italic text-bank-muted"
                      >
                        Waiting for first registration...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* SIDE COLUMN: Machines & Controls */}
        <div className="space-y-6">
          {/* MACHINES AVAILABLE */}
          <div className="bg-bank-surface border border-bank-border rounded-[32px] p-6">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-bank-muted mb-6 flex items-center gap-2">
              <Monitor size={14} /> Connected Terminals
            </h3>
            <div className="space-y-3">
              {machines.map((m) => (
                <div
                  key={m.id}
                  className="p-4 bg-bank-bg rounded-2xl border border-bank-border flex items-center justify-between group"
                >
                  <div>
                    <p className="font-bold text-bank-cream text-sm">
                      {m.stationId}
                    </p>
                    <p className="text-[10px] text-bank-muted font-mono">
                      {m.ip}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-bank-accent rounded-full animate-pulse" />
                  </div>
                </div>
              ))}
              {machines.length === 0 && (
                <div className="text-center py-8 border-2 border-dashed border-bank-border rounded-2xl text-[10px] font-bold text-bank-muted uppercase tracking-widest">
                  No Laptops Detected
                </div>
              )}
            </div>
          </div>

          {/* QUICK ACTIONS */}
          <div className="bg-bank-surface border border-bank-border rounded-[32px] p-6 space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-bank-muted mb-2">
              Event Controls
            </h3>

            <ActionButton
              icon={FileDown}
              label="Export Attendance"
              onClick={() =>
                (window.location.href =
                  "http://localhost:5000/api/admin/export/csv")
              }
            />

            {eventSettings.eventStatus === "active" && (
              <button
                onClick={() => setShowEndModal(true)}
                className="w-full flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-500/10"
              >
                <Power size={18} /> End Registration
              </button>
            )}

            {eventSettings.eventStatus === "ended" && (
              <button
                onClick={handleResetSystem}
                className="w-full flex items-center gap-3 p-4 bg-bank-muted/10 border border-bank-border text-bank-muted rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-bank-cream hover:text-bank-bg transition-all"
              >
                <Trash2 size={18} /> Wipe & New Event
              </button>
            )}
          </div>
        </div>
      </div>

      {/* END EVENT MODAL */}
      {showEndModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-6">
          <div className="bg-bank-surface border border-bank-border rounded-[40px] p-10 w-full max-w-md shadow-2xl text-center animate-in zoom-in-95">
            <div className="w-20 h-20 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={40} />
            </div>
            <h3 className="text-2xl font-black text-bank-cream uppercase tracking-tight mb-2">
              Terminate Event?
            </h3>
            <p className="text-bank-muted text-sm mb-8 leading-relaxed font-medium">
              This will lock all connected laptops and stop the registration
              process. Make sure everyone in the queue has finished.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleEndEvent}
                className="w-full py-5 bg-red-500 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-red-600 shadow-xl transition-all"
              >
                Yes, End Registration
              </button>
              <button
                onClick={() => setShowEndModal(false)}
                className="w-full py-5 bg-bank-bg text-bank-muted font-bold rounded-2xl hover:text-bank-cream transition-colors"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- HELPER COMPONENTS ---

const StatCard = ({ icon: Icon, label, value }) => (
  <div className="bg-bank-surface border border-bank-border p-6 rounded-[32px] flex items-center gap-6 shadow-xl">
    <div className="p-4 bg-bank-bg rounded-2xl text-bank-accent">
      <Icon size={28} />
    </div>
    <div>
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-bank-muted mb-1">
        {label}
      </p>
      <p className="text-2xl font-bold text-bank-cream">{value}</p>
    </div>
  </div>
);

const ActionButton = ({ icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center gap-3 p-4 bg-bank-bg border border-bank-border text-bank-cream rounded-2xl font-bold text-xs uppercase tracking-widest hover:border-bank-accent hover:text-bank-accent transition-all"
  >
    <Icon size={18} /> {label}
  </button>
);

const OnboardingInput = ({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}) => (
  <div className="flex-1 space-y-2">
    <label className="text-[10px] font-black uppercase tracking-widest text-bank-muted ml-2">
      {label}
    </label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full p-4 bg-bank-bg border border-bank-border rounded-xl text-bank-cream font-bold outline-none focus:border-bank-accent transition-colors"
    />
  </div>
);

export default AdminPage;
