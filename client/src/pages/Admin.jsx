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
  Loader2,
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
import { SERVER_URL, SOCKET_URL } from "../config/server";

const AdminPage = () => {
  // --- 1. STATE MANAGEMENT ---
  const [isSyncing, setIsSyncing] = useState(true); // 👈 THE Mount-Sync gatekeeper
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
  const [machineHistory, setMachineHistory] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [showEndModal, setShowEndModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formName, setFormName] = useState("");
  const [formDate, setFormDate] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const socketRef = useRef(null);

  // Auto-set event date to today
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD format
    setFormDate(today);
  }, []);

  // --- 2. THE MOUNT-SYNC PATTERN ---
  useEffect(() => {
    const performMountSync = async () => {
      try {
        // 1. Initialize socket FIRST
        socketRef.current = io(SOCKET_URL, {
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 5,
        });

        // 2. Set up socket listeners BEFORE any emissions
        socketRef.current.on("connect", () => {
          console.log("✅ Admin Socket Connected");
        });

        socketRef.current.on("new_registration", (newUser) => {
          console.log("📝 New Registration:", newUser);
          setAttendees((prev) => [newUser, ...prev]);
        });

        socketRef.current.on("update_machines", (data) => {
          console.log("🔧 Machines Updated:", data);
          setMachines(data);
        });

        socketRef.current.on("status_change", (data) => {
          console.log("📊 Status Changed to:", data.status);
          setEventSettings((prev) => ({ ...prev, eventStatus: data.status }));
          if (data.status === "empty") {
            setAttendees([]);
            setChartData([]);
          }
        });

        socketRef.current.on("disconnect", () => {
          console.log("⚠️ Admin Socket Disconnected");
        });

        socketRef.current.on("error", (err) => {
          console.error("❌ Socket Error:", err);
        });

        // 3. Wait for socket to be ready before proceeding
        socketRef.current.on("connect", () => {
          console.log("✅ Admin Socket Connected");
          // Request fresh machine list
          socketRef.current.emit("get_active_machines");
        });

        // 4. Fetch event state from server
        const res = await fetch(`${SERVER_URL}/api/admin/current-state`);
        const data = await res.json();

        console.log("📡 Current State from Server:", data);

        setEventSettings({
          eventName: data.eventName || "",
          eventDate: data.eventDate || "",
          eventStatus: data.eventStatus || "empty",
        });
        setMachines(data.activeMachines || []);

        const historyRes = await fetch(
          `${SERVER_URL}/api/admin/machine-history`,
        );
        if (historyRes.ok) {
          const historyData = await historyRes.json();
          setMachineHistory(historyData);
        }

        // If an event is already running, fetch the attendee list
        if (data.eventStatus !== "empty") {
          const regRes = await fetch(`${SERVER_URL}/api/admin/registrations`);
          const regData = await regRes.json();
          setAttendees(regData.filter((g) => g.attended === 1).reverse());
        }
      } catch (err) {
        console.error("❌ Mount Sync Failed:", err);
      } finally {
        setIsSyncing(false); // 👈 Release the gatekeeper
      }
    };

    performMountSync();

    return () => {
      if (socketRef.current) {
        socketRef.current.off("new_registration");
        socketRef.current.off("update_machines");
        socketRef.current.off("status_change");
        socketRef.current.off("connect");
        socketRef.current.disconnect();
      }
    };
  }, []);

  // Separate Effect for the Stats Ticker
  useEffect(() => {
    if (
      eventSettings.eventStatus === "active" ||
      eventSettings.eventStatus === "ended"
    ) {
      const interval = setInterval(async () => {
        const res = await fetch(`${SERVER_URL}/api/admin/stats`);
        const data = await res.json();
        setStats(data);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [eventSettings.eventStatus]);

  // --- 3. ACTIONS ---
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
      const res = await fetch(`${SERVER_URL}/api/admin/upload-masterlist`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        // Fetch the latest state from the server (includes new status: "waiting")
        const stateRes = await fetch(
          "http://localhost:5000/api/admin/current-state",
        );
        const stateData = await stateRes.json();
        setEventSettings({
          eventName: stateData.eventName || formName,
          eventDate: stateData.eventDate || formDate,
          eventStatus: stateData.eventStatus || "waiting",
        });
        setMachines(stateData.activeMachines || []);
        // Reset form after successful upload
        setFormName("");
        setFormDate("");
        setSelectedFile(null);
      }
    } catch (err) {
      console.error("Upload Error:", err);
      alert("Failed to initialize event.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartEvent = async () => {
    try {
      console.log("🚀 Starting event...");
      const response = await fetch(`${SERVER_URL}/api/admin/start-event`, {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error("Failed to start event");
      }
      console.log("✅ Event started successfully");

      // Poll for status change if socket doesn't update within 2 seconds
      const pollTimeout = setTimeout(async () => {
        console.log("⏱️ Polling for status update...");
        try {
          const res = await fetch(`${SERVER_URL}/api/admin/current-state`);
          const data = await res.json();
          if (data.eventStatus === "active") {
            setEventSettings((prev) => ({
              ...prev,
              eventStatus: "active",
              eventName: data.eventName || prev.eventName,
              eventDate: data.eventDate || prev.eventDate,
            }));
            setMachines(data.activeMachines || []);
          }
        } catch (err) {
          console.error("Poll error:", err);
        }
      }, 2000);

      return () => clearTimeout(pollTimeout);
    } catch (err) {
      console.error("❌ Failed to start event:", err);
      alert("Failed to start event. Check console for details.");
    }
  };

  const handleEndEvent = async () => {
    try {
      console.log("🛑 Ending event...");
      const response = await fetch(`${SERVER_URL}/api/admin/end-event`, {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error("Failed to end event");
      }
      console.log("✅ Event ended successfully");
      setShowEndModal(false);
    } catch (err) {
      console.error("❌ Failed to end event:", err);
      alert("Failed to end event. Check console for details.");
    }
  };

  const handleGenerateReport = async () => {
    try {
      const response = await fetch(`${SERVER_URL}/api/admin/generate-report`, {
        method: "POST", // Ensure this matches your backend route type
      });

      if (!response.ok) throw new Error("Report generation failed");

      // 1. Get the data as a Blob (The PDF file)
      const blob = await response.blob();

      // 2. Create a temporary URL for the blob
      const url = window.URL.createObjectURL(blob);

      // 3. Create a "ghost" link and click it
      const link = document.createElement("a");
      link.href = url;
      link.download = `${eventSettings.eventName}_Report_${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();

      // 4. Clean up
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Report Error:", err);
      alert("Failed to generate report. Check if the server is running.");
    }
  };

  const sanitizeFileName = (name) =>
    (name || "report")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");

  const handleResetSystem = async () => {
    if (
      window.confirm(
        "Ready for a new event? The current event will be archived, and you can upload a new masterlist.",
      )
    ) {
      await fetch(`${SERVER_URL}/api/admin/reset-system`, {
        method: "POST",
      });
      setEventSettings({ eventName: "", eventDate: "", eventStatus: "empty" });
      setFormName("");
      setFormDate("");
      setSelectedFile(null);
    }
  };

  // --- 4. RENDER LOGIC ---

  // A. SYNCING STATE (Prevents UI Flicker)
  if (isSyncing) {
    return (
      <div className="min-h-screen bg-bank-bg flex flex-col items-center justify-center text-bank-muted">
        <Loader2 className="animate-spin mb-4" size={48} />
        <p className="font-bold tracking-widest uppercase text-xs">
          Syncing with Server...
        </p>
      </div>
    );
  }

  // B. ONBOARDING VIEW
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

  // B+. WAITING VIEW (Machines registered, waiting for event start)
  if (eventSettings.eventStatus === "waiting") {
    return (
      <div className="min-h-screen bg-bank-bg p-8 text-bank-cream space-y-8 animate-in fade-in duration-500">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black tracking-tight mb-2">
            {eventSettings.eventName}
          </h1>
          <p className="text-bank-muted font-medium mb-6">
            {eventSettings.eventDate}
          </p>
          <div className="inline-block px-4 py-2 bg-bank-accent/10 border border-bank-accent rounded-full">
            <span className="text-bank-accent font-black uppercase tracking-widest text-sm">
              ⏳ Waiting for Event Start
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Connected Machines */}
          <div className="bg-bank-surface border border-bank-border rounded-[32px] p-8">
            <div className="flex items-center gap-3 mb-8">
              <Monitor size={24} className="text-bank-accent" />
              <h2 className="text-2xl font-black uppercase tracking-wider">
                Connected Machines
              </h2>
              <span className="ml-auto bg-bank-accent/20 text-bank-accent px-3 py-1 rounded-full font-bold text-xs">
                {machines.length} Ready
              </span>
            </div>
            <div className="space-y-3">
              {machines.length > 0 ? (
                machines.map((machine) => (
                  <div
                    key={machine.id}
                    className="p-4 bg-bank-bg/50 border border-bank-border/30 rounded-xl hover:border-bank-accent/50 transition-all"
                  >
                    <p className="font-bold text-bank-cream">
                      {machine.stationId}
                    </p>
                    {machine.nickname && (
                      <p className="text-bank-muted text-sm mt-1">
                        Owner: {machine.nickname}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-2 text-[10px]">
                      <span className="text-bank-muted">{machine.ip}</span>
                      <span className="text-bank-muted">
                        {machine.connectedAt}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-bank-muted">
                  <p className="text-sm font-medium">
                    Waiting for machines to connect...
                  </p>
                </div>
              )}
            </div>

            <div className="mt-8 p-6 bg-bank-surface border border-bank-border rounded-[32px]">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-bank-muted mb-4">
                Recent Machine History
              </h3>
              {machineHistory.length > 0 ? (
                <div className="space-y-3">
                  {machineHistory.slice(0, 5).map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-2xl bg-bank-bg/70 p-4"
                    >
                      <p className="text-sm font-bold text-bank-cream">
                        {entry.stationId}
                      </p>
                      {entry.nickname && (
                        <p className="text-xs text-bank-muted">
                          Owner: {entry.nickname}
                        </p>
                      )}
                      <p className="text-[10px] text-bank-muted mt-1">
                        {entry.action} •{" "}
                        {new Date(entry.timestamp).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-bank-muted">
                  No terminal history recorded yet.
                </p>
              )}
            </div>
          </div>

          {/* Event Info & Start Button */}
          <div className="space-y-6">
            <div className="bg-bank-surface border border-bank-border rounded-[32px] p-8">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-bank-muted mb-6">
                Event Details
              </h3>
              <div className="space-y-4">
                <div className="pb-4 border-b border-bank-border/30">
                  <p className="text-bank-muted text-xs font-medium mb-1">
                    Event Name
                  </p>
                  <p className="font-bold text-lg">{eventSettings.eventName}</p>
                </div>
                <div className="pb-4 border-b border-bank-border/30">
                  <p className="text-bank-muted text-xs font-medium mb-1">
                    Event Date
                  </p>
                  <p className="font-bold text-lg">{eventSettings.eventDate}</p>
                </div>
                <div>
                  <p className="text-bank-muted text-xs font-medium mb-1">
                    Masterlist Loaded
                  </p>
                  <p className="text-bank-accent font-bold">✓ Ready</p>
                </div>
              </div>
            </div>

            <button
              onClick={handleStartEvent}
              className="w-full py-6 bg-bank-accent text-bank-bg font-black uppercase tracking-widest rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-xl flex items-center justify-center gap-3"
            >
              <Play size={20} fill="currentColor" />
              Start Event
            </button>

            <button
              onClick={handleResetSystem}
              className="w-full py-3 bg-bank-bg border border-bank-border text-bank-muted font-black uppercase tracking-widest rounded-2xl hover:border-red-500 hover:text-red-500 transition-all flex items-center justify-center gap-2"
            >
              <Trash2 size={16} />
              Reset System
            </button>
          </div>
        </div>
      </div>
    );
  }

  // C. MAIN DASHBOARD
  return (
    <div className="min-h-screen bg-bank-bg p-8 text-bank-cream space-y-10 animate-in fade-in duration-500">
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
        <div className="lg:col-span-2 space-y-10">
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
                          <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                        )}
                        {guest.sigPath && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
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

        <div className="space-y-6">
          <div className="bg-bank-surface border border-bank-border rounded-[32px] p-6">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-bank-muted mb-6 flex items-center gap-2">
              <Monitor size={14} /> Connected Terminals
            </h3>
            <div className="space-y-3">
              {machines.map((m) => (
                <div
                  key={m.id}
                  className="p-4 bg-bank-bg rounded-2xl border border-bank-border flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold text-bank-cream text-sm">
                      {m.stationId}
                    </p>
                    <p className="text-[10px] text-bank-muted font-mono">
                      {m.ip}
                    </p>
                  </div>
                  <span className="w-2 h-2 bg-bank-accent rounded-full animate-pulse" />
                </div>
              ))}
              {machines.length === 0 && (
                <div className="text-center py-8 border-2 border-dashed border-bank-border rounded-2xl text-[10px] font-bold text-bank-muted uppercase tracking-widest">
                  No Laptops Detected
                </div>
              )}
            </div>
          </div>

          <div className="bg-bank-surface border border-bank-border rounded-[32px] p-6 space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-bank-muted mb-4 flex items-center gap-2">
              <Monitor size={14} /> Terminal History
            </h3>
            {machineHistory.length > 0 ? (
              <div className="space-y-2 max-h-64 overflow-y-auto text-[10px]">
                {machineHistory.slice(0, 10).map((entry) => (
                  <div
                    key={entry.id}
                    className="p-3 bg-bank-bg/70 rounded-xl border border-bank-border/30"
                  >
                    <p className="font-bold text-bank-cream">
                      {entry.stationId}
                    </p>
                    {entry.nickname && (
                      <p className="text-[9px] text-bank-muted">
                        Owner: {entry.nickname}
                      </p>
                    )}
                    <p className="text-[9px] text-bank-muted/70 mt-1">
                      {entry.action === "connected" ? "🔗" : "❌"}{" "}
                      {entry.action} •{" "}
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[10px] text-bank-muted">No terminal history</p>
            )}
          </div>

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
              <>
                <button
                  onClick={() => handleGenerateReport()}
                  className="w-full flex items-center gap-3 p-4 bg-bank-accent/10 border border-bank-accent/20 text-bank-accent rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-bank-accent hover:text-bank-bg transition-all"
                >
                  <FileText size={18} /> Generate Report
                </button>
                <button
                  onClick={() => setShowEndModal(true)}
                  className="w-full flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
                >
                  <Power size={18} /> End Registration
                </button>
              </>
            )}
            {eventSettings.eventStatus === "ended" && (
              <button
                onClick={handleResetSystem}
                className="w-full flex items-center gap-3 p-4 bg-bank-muted/10 border border-bank-border text-bank-muted rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-bank-cream hover:text-bank-bg transition-all"
              >
                <Trash2 size={18} /> New Event
              </button>
            )}
          </div>
        </div>
      </div>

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
              This will lock all connected laptops and stop registration. Ensure
              everyone in queue is finished.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleEndEvent}
                className="w-full py-5 bg-red-500 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-red-600 transition-all shadow-xl"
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

// --- HELPERS ---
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
