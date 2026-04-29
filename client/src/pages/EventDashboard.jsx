import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";
import {
  RotateCcw,
  ArrowLeft,
  Sheet,
  FileText,
  Users,
  Activity,
  UserCheck,
  FolderOpen,
  Clock,
  ShieldCheck,
  Power,
  Play,
  MonitorSmartphone,
  MonitorOff,
} from "lucide-react";
import { SERVER_URL, SOCKET_URL } from "../config/server";
import LiveRegistrationTable from "../components/admin/LiveRegistrationTable"; // Adjust path if needed

const EventDashboard = () => {
  const navigate = useNavigate();
  const socketRef = useRef(null);
  const [registrations, setRegistrations] = useState([]);
  const [machineHistory, setMachineHistory] = useState([]);
  const [currentEvent, setCurrentEvent] = useState({
    name: "",
    date: "",
    status: "empty",
  });
  const [stats, setStats] = useState({
    uptime: "00:00:00",
    attendees: 0,
    percentQuota: 0,
    proxies: 0,
  });
  const [endingEvent, setEndingEvent] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("adminUser")) navigate("/admin");
    socketRef.current = io(SOCKET_URL);

    // Fetch initial event state
    fetch(`${SERVER_URL}/api/admin/current-state`)
      .then((res) => res.json())
      .then((data) => {
        setCurrentEvent({
          name: data.eventName,
          date: data.eventDate,
          status: data.eventStatus,
        });

        fetch(`${SERVER_URL}/api/admin/registrations`)
          .then((r) => r.json())
          .then((reg) => setRegistrations(reg.filter((u) => u.attended === 1)));

        fetch(`${SERVER_URL}/api/admin/machine-history`)
          .then((r) => r.json())
          .then((hist) => setMachineHistory(hist));
      });

    // Start live metrics ticker
    const ticker = setInterval(() => {
      fetch(`${SERVER_URL}/api/admin/stats`)
        .then((r) => r.json())
        .then((s) => setStats(s));
    }, 2000);

    // Socket Listeners
    socketRef.current.on("new_registration", (user) =>
      setRegistrations((prev) => [user, ...prev]),
    );
    socketRef.current.on("update_machines", () => {
      fetch(`${SERVER_URL}/api/admin/machine-history`)
        .then((r) => r.json())
        .then((hist) => setMachineHistory(hist));
    });

    return () => {
      socketRef.current?.disconnect();
      clearInterval(ticker);
    };
  }, [navigate]);

  // 🎯 WORKSTATION LOGIC: Filter to show only the latest state per Station ID
  const currentWorkstations = useMemo(() => {
    const uniqueStations = new Map();
    // Assuming machineHistory is sorted newest first. The first occurrence is the current state.
    machineHistory.forEach((log) => {
      if (!uniqueStations.has(log.stationId)) {
        uniqueStations.set(log.stationId, log);
      }
    });
    return Array.from(uniqueStations.values());
  }, [machineHistory]);

  const handleStartEvent = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/start-event`, {
        method: "POST",
      });
      if (res.ok) setCurrentEvent((prev) => ({ ...prev, status: "active" }));
    } catch (err) {
      alert("Failed to start event.");
    }
  };

  const handleEndEvent = async () => {
    if (!window.confirm("Are you sure you want to end this event phase?"))
      return;
    setEndingEvent(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/end-event`, {
        method: "POST",
      });
      if (res.ok) setCurrentEvent((prev) => ({ ...prev, status: "ended" }));
    } catch (err) {
      alert("Failed to end event.");
    } finally {
      setEndingEvent(false);
    }
  };

  const handleOpenFolder = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/open-folder`, {
        method: "POST",
      });
      if (!res.ok) {
        const error = await res.json();
        alert(error.error || "Failed to open folder.");
      }
    } catch (err) {
      alert("Network error. Could not contact server.");
    }
  };

  const handleExportExcel = () => {
    // A simple GET request opens perfectly in a new tab to trigger the download
    window.open(`${SERVER_URL}/api/admin/export/xlsx`, "_blank");
  };

  const handleGeneratePDF = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/generate-report`, {
        method: "POST",
      });

      if (!res.ok) {
        const errorData = await res.json();
        alert(errorData.error || "Failed to generate report.");
        return;
      }

      // Convert the binary response into a downloadable file
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;

      // Extract the filename from your backend's Content-Disposition header
      const disposition = res.headers.get("Content-Disposition");
      let filename = "Event_Report.pdf";
      if (disposition && disposition.includes("filename=")) {
        filename = disposition.split("filename=")[1].replace(/"/g, "");
      }

      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF Download Error:", err);
      alert("Network error. Could not generate PDF report.");
    }
  };

  const handleRerunEvent = async () => {
    // Optional: Use a simple browser confirm if you don't want to build a full UI modal here
    const allowNew = window.confirm(
      "Do you want to allow NEW registrations during this rerun?\n\n(Click OK for Yes, Cancel for No. Previously registered guests are locked in either way.)",
    );

    try {
      const res = await fetch(`${SERVER_URL}/api/admin/rerun-old-event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: currentEvent.name, // Ensure this matches your event state variable
          allowNewRegistrations: allowNew,
        }),
      });

      if (res.ok) {
        // If your app uses WebSockets, this might auto-update.
        // Otherwise, manually update the local state so the UI reflects the active status.
        setCurrentEvent((prev) => ({ ...prev, status: "active" }));
      } else {
        const err = await res.json();
        alert(err.error || "Failed to reactivate the event.");
      }
    } catch (err) {
      console.error("Error reactivating event:", err);
      alert("Server connection failed.");
    }
  };
  const handleBackToDashboard = () => {
    window.location.href = "/admin/dashboard";
  };

  return (
    <div
      style={{ fontFamily: "'Roboto', sans-serif" }}
      className="min-h-screen bg-ky-bg p-8 text-ky-text"
    >
      {/* ROW 1: HEADER & ACTIONS */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span
              className={`px-3 py-1 border text-[11px] font-black uppercase tracking-widest rounded-full 
              ${currentEvent.status === "active" ? "bg-red-500/10 border-red-500/50 text-red-500 animate-pulse" : "bg-ky-bg border-ky-border text-ky-muted"}`}
            >
              {currentEvent.status === "active"
                ? "Live Operations"
                : "System Standby"}
            </span>
            <p className="text-ky-muted text-[11px] font-bold uppercase tracking-widest">
              {currentEvent.date || "NO DATE"}
            </p>
          </div>
          <h1 className="text-4xl font-black uppercase tracking-tight">
            {currentEvent.name || "AWAITING INITIALIZATION"}
          </h1>
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleExportExcel}
            className="px-6 py-3 bg-ky-surface border border-ky-border text-ky-muted font-bold rounded-xl hover:text-green-500 hover:border-green-500/50 hover:bg-green-500/10 transition-all flex items-center gap-2 text-sm"
          >
            <Sheet size={18} /> Attendance Sheet
          </button>

          <button
            onClick={handleGeneratePDF}
            className="px-6 py-3 bg-ky-surface border border-ky-border text-ky-muted font-bold rounded-xl hover:text-blue-500 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all flex items-center gap-2 text-sm"
          >
            <FileText size={18} /> Generate Report
          </button>

          <button
            onClick={handleOpenFolder}
            className="px-6 py-3 bg-ky-surface border border-ky-border text-ky-muted font-bold rounded-xl hover:text-ky-button-primary hover:border-ky-button-primary/50 hover:bg-ky-button-primary/10 transition-all flex items-center gap-2 text-sm"
          >
            <FolderOpen size={18} /> Open Folder
          </button>

          {currentEvent.status === "waiting" && (
            <button
              onClick={handleStartEvent}
              className="px-6 py-3 bg-ky-button-primary text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-all flex items-center gap-2 text-sm"
            >
              <Play size={18} fill="currentColor" /> Launch Event
            </button>
          )}

          {currentEvent.status === "active" && (
            <button
              onClick={handleEndEvent}
              disabled={endingEvent}
              className="px-6 py-3 bg-red-500/10 border border-red-500/50 text-red-500 font-bold rounded-xl hover:bg-red-500/20 transition-all flex items-center gap-2 text-sm disabled:opacity-50"
            >
              <Power size={18} /> End Event
            </button>
          )}

          {/* 👇 NEW: Pops up only when the event is ended */}
          {currentEvent.status === "ended" && (
            <>
              <button
                onClick={handleRerunEvent}
                className="px-6 py-3 bg-green-500/10 border border-green-500/50 text-green-500 font-bold rounded-xl hover:bg-green-500/20 transition-all flex items-center gap-2 text-sm"
              >
                <RotateCcw size={18} /> Reactivate
              </button>

              <button
                onClick={handleBackToDashboard}
                className="px-6 py-3 bg-ky-surface border border-ky-border text-ky-text font-bold rounded-xl hover:text-ky-button-primary hover:border-ky-button-primary/50 transition-all flex items-center gap-2 text-sm"
              >
                <ArrowLeft size={18} /> Admin Dashboard
              </button>
            </>
          )}
        </div>
      </div>

      {/* ROW 2: 4 DASHBOARD METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard
          icon={<Users size={24} />}
          label="Current Attendees"
          value={stats.attendees}
          color="text-blue-500"
        />
        <MetricCard
          icon={<Activity size={24} />}
          label="Completion Rate"
          value={`${stats.percentQuota}%`}
          color="text-green-500"
        />
        <MetricCard
          icon={<UserCheck size={24} />}
          label="Authorized Claims"
          value={stats.proxies}
          color="text-amber-500"
        />
        <MetricCard
          icon={<Clock size={24} />}
          label="Event Uptime"
          value={stats.uptime}
          mono
          color="text-ky-text"
        />
      </div>

      {/* ROW 3: 70/30 SPLIT (LIVE FEED / WORKSTATIONS) */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-8">
        {/* 70% - Live Attendance Feed */}
        <div className="lg:col-span-7 bg-ky-surface border border-ky-border rounded-2xl overflow-hidden flex flex-col h-[600px]">
          <div className="p-5 border-b border-ky-border bg-ky-bg/40 flex justify-between items-center">
            <h3 className="text-xs font-black uppercase tracking-widest text-ky-muted">
              Live Attendance Feed
            </h3>
          </div>
          <div className="flex-1 overflow-auto">
            <LiveRegistrationTable registrations={registrations} />
          </div>
        </div>

        {/* 30% - Active Workstations */}
        <div className="lg:col-span-3 bg-ky-surface border border-ky-border rounded-2xl flex flex-col h-[600px]">
          <div className="p-5 border-b border-ky-border bg-ky-bg/40">
            <h3 className="text-xs font-black uppercase tracking-widest text-ky-muted">
              Active Workstations
            </h3>
          </div>
          <div className="p-5 overflow-y-auto space-y-3 flex-1">
            {currentWorkstations.length === 0 ? (
              <p className="text-center text-sm text-ky-muted mt-10">
                No terminals connected.
              </p>
            ) : (
              currentWorkstations.map((m, idx) => {
                const isConnected = m.action === "connected";
                return (
                  <div
                    key={idx}
                    className="p-4 bg-ky-bg border border-ky-border rounded-xl flex items-center gap-4"
                  >
                    <div
                      className={`p-2 rounded-lg ${isConnected ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}
                    >
                      {isConnected ? (
                        <MonitorSmartphone size={20} />
                      ) : (
                        <MonitorOff size={20} />
                      )}
                    </div>
                    <div className="flex-1 truncate">
                      <p className="font-bold text-sm text-ky-text">
                        {m.stationId}
                      </p>
                      <p className="text-[10px] text-ky-muted font-mono">
                        {m.ip} • {m.nickname || "Unknown"}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      {isConnected ? (
                        <span className="text-green-500">Online</span>
                      ) : (
                        <span className="text-red-500">Offline</span>
                      )}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Reusable Metric Card Component
const MetricCard = ({ icon, label, value, color, mono }) => (
  <div className="bg-ky-surface border border-ky-border p-6 rounded-2xl flex items-center gap-5">
    <div
      className={`p-4 rounded-xl bg-ky-bg border border-ky-border/50 ${color}`}
    >
      {icon}
    </div>
    <div>
      <p className="text-[10px] font-black text-ky-muted uppercase tracking-widest mb-1">
        {label}
      </p>
      <p
        className={`text-2xl font-black ${mono ? "font-mono" : ""} text-ky-text`}
      >
        {value}
      </p>
    </div>
  </div>
);

export default EventDashboard;
