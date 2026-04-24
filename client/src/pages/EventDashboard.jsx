import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";
import {
  Activity,
  Download,
  Monitor,
  ShieldCheck,
  X,
  FileText,
  Power,
  Play,
} from "lucide-react";
import { SERVER_URL, SOCKET_URL } from "../config/server";
import LiveRegistrationTable from "../components/admin/LiveRegistrationTable";

const EventDashboard = () => {
  const navigate = useNavigate();
  const socketRef = useRef(null);
  const [registrations, setRegistrations] = useState([]);
  const [machineHistory, setMachineHistory] = useState([]);
  const [currentEvent, setCurrentEvent] = useState({ name: "", date: "" });
  const [stats, setStats] = useState({ uptime: "00:00:00" });
  const [endingEvent, setEndingEvent] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("adminUser")) navigate("/admin");
    socketRef.current = io(SOCKET_URL);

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

    const ticker = setInterval(() => {
      fetch(`${SERVER_URL}/api/admin/stats`)
        .then((r) => r.json())
        .then((s) => setStats(s));
    }, 2000);

    socketRef.current.on("new_registration", (user) =>
      setRegistrations((prev) => [user, ...prev]),
    );
    return () => {
      socketRef.current?.disconnect();
      clearInterval(ticker);
    };
  }, [navigate]);

  const handleStartEvent = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/start-event`, {
        method: "POST",
      });
      if (res.ok) {
        // Update local state so the dashboard reflects the change immediately
        setCurrentEvent((prev) => ({ ...prev, status: "active" }));
      }
    } catch (err) {
      alert("Failed to start session enclave.");
    }
  };

  const handleEndEvent = async () => {
    if (
      !window.confirm(
        "Are you sure you want to end this event session? You can rerun it later.",
      )
    ) {
      return;
    }

    setEndingEvent(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/end-event`, {
        method: "POST",
      });
      if (res.ok) {
        setCurrentEvent((prev) => ({ ...prev, status: "ended" }));
      } else {
        alert("Failed to end event.");
      }
    } catch (err) {
      alert("Failed to end event.");
    } finally {
      setEndingEvent(false);
    }
  };

  return (
    <div className="min-h-screen bg-bank-bg p-6 text-bank-cream">
      <div className="flex justify-between items-end mb-10">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span
              className={`px-3 py-1 border text-[10px] font-black uppercase tracking-widest rounded-full 
        ${currentEvent.status === "active" ? "bg-red-500/10 border-red-500/50 text-red-500 animate-pulse" : "bg-bank-bg border-bank-border text-bank-muted"}`}
            >
              {currentEvent.status === "active"
                ? "Live War Room"
                : "Session Ready"}
            </span>
            <p className="text-bank-muted text-[10px] font-black uppercase tracking-widest">
              {currentEvent.date}
            </p>
          </div>
          <h1 className="text-5xl font-black italic uppercase tracking-tighter">
            {currentEvent.name || "UNNAMED"}
          </h1>
        </div>

        <div className="flex gap-3">
          {/* 🚀 NEW: THE START BUTTON TRIGGER */}
          {currentEvent.status === "waiting" && (
            <button
              onClick={handleStartEvent}
              className="px-8 py-4 bg-bank-accent text-bank-bg font-black uppercase tracking-widest rounded-[24px] hover:scale-105 transition-all shadow-xl flex items-center gap-2"
            >
              <Play size={20} fill="currentColor" /> Deploy Session
            </button>
          )}

          <div className="bg-bank-surface border border-bank-border px-6 py-4 rounded-[24px] flex items-center gap-6">
            <StatSmall
              label="Uptime"
              value={stats.uptime}
              mono
              color="text-bank-accent"
            />
            <div className="w-px h-8 bg-bank-border" />
            <StatSmall label="Present" value={registrations.length} />
          </div>
          <button
            onClick={() => navigate("/admin/dashboard")}
            className="px-6 py-4 bg-bank-surface border border-bank-border text-bank-muted font-bold rounded-[24px] hover:text-bank-accent transition-all flex items-center gap-2"
          >
            <ShieldCheck size={20} /> Command Center
          </button>
          {currentEvent.status === "active" && (
            <button
              onClick={handleEndEvent}
              disabled={endingEvent}
              className="px-6 py-4 bg-red-500/10 border border-red-500/50 text-red-500 font-bold rounded-[24px] hover:bg-red-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <Power size={20} /> End Event
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <div className="bg-bank-surface border border-bank-border rounded-[32px] overflow-hidden">
            <div className="p-6 border-b border-bank-border flex justify-between items-center bg-bank-bg/30">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-bank-muted">
                Live Registration Stream
              </h3>
              <button
                onClick={() =>
                  window.open(`${SERVER_URL}/api/admin/export/xlsx`)
                }
                className="flex items-center gap-2 text-[10px] font-black text-bank-accent uppercase tracking-widest hover:underline"
              >
                <Download size={14} /> Sync Enclave to CSV
              </button>
            </div>
            <LiveRegistrationTable registrations={registrations} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-bank-surface border border-bank-border rounded-[32px] p-6">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-bank-muted mb-6 flex items-center gap-2">
              <Activity size={14} className="text-bank-accent" /> Helper Laptop
              History
            </h3>
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
              {machineHistory.map((m, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-bank-bg/50 border border-bank-border/30 rounded-2xl flex justify-between items-center"
                >
                  <div className="truncate">
                    <p className="font-bold text-xs text-bank-cream">
                      {m.stationId}
                    </p>
                    <p className="text-[9px] text-bank-muted font-mono">
                      {m.ip}
                    </p>
                  </div>
                  <span
                    className={`w-2 h-2 rounded-full ${m.action === "connected" ? "bg-green-500 animate-pulse" : "bg-red-500"}`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatSmall = ({ label, value, mono, color = "text-bank-cream" }) => (
  <div>
    <p className="text-[8px] font-black text-bank-muted uppercase tracking-widest mb-1">
      {label}
    </p>
    <p className={`text-lg font-black ${mono ? "font-mono" : ""} ${color}`}>
      {value}
    </p>
  </div>
);

export default EventDashboard;
