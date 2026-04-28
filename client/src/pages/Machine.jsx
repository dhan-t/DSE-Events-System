import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import { Globe, MonitorSmartphone } from "lucide-react";
import { SERVER_URL, SOCKET_URL } from "../config/server";
import RegistrationForm from "../components/registration/RegistrationForm";
// Note: We no longer need to import UserSearch here because RegistrationForm handles it now!

const Machine = () => {
  const socketRef = useRef(null);

  // Terminal State
  const [nickname, setNickname] = useState("");
  const [isJoined, setIsJoined] = useState(false);

  // 🏛️ Consolidated Event State
  const [eventInfo, setEventInfo] = useState({
    eventName: "KiESys Operations",
    eventDate: "",
    eventStatus: "empty",
  });

  useEffect(() => {
    socketRef.current = io(SOCKET_URL);

    // 🔍 Sync current state and Event Name on mount
    fetch(`${SERVER_URL}/api/admin/current-state`)
      .then((res) => res.json())
      .then((data) => {
        setEventInfo({
          eventName: data.eventName || "KiESys Operations",
          eventDate: data.eventDate || "",
          eventStatus: data.eventStatus || "empty",
        });
      });

    // 🚦 Listen for Admin status changes
    socketRef.current.on("status_change", (data) => {
      setEventInfo((prev) => ({ ...prev, eventStatus: data.status }));
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const handleJoin = () => {
    if (!nickname) return alert("Please enter a workstation identifier.");
    const stationId = `${nickname} Terminal`;
    localStorage.setItem("stationId", stationId);
    socketRef.current?.emit("register_machine", { stationId, nickname });
    setIsJoined(true);
  };

  const handleSearch = async (query) => {
    const res = await fetch(
      `${SERVER_URL}/api/guests/search?q=${encodeURIComponent(query)}`,
    );
    return await res.json();
  };

  const handleComplete = async (formData) => {
    const res = await fetch(`${SERVER_URL}/api/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...formData,
        stationId: localStorage.getItem("stationId") || "Terminal",
      }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      alert(errorData?.error || "Registration failed.");
      throw new Error("Registration Failed");
    }

    // ❌ REMOVED: alert("Registration Processed Successfully");
    // ❌ REMOVED: setSelectedUser(null);
    // By silently finishing here, we allow the RegistrationForm component to
    // progress to Step 5 (The Big Green Checkmark) uninterrupted!
  };

  // --- 1. PROVISIONING SCREEN (Joining) ---
  if (!isJoined) {
    return (
      <div
        style={{ fontFamily: "'Roboto', sans-serif" }}
        className="min-h-screen bg-ky-bg flex items-center justify-center p-6 text-ky-text"
      >
        <div className="w-full max-w-md bg-ky-surface border border-ky-border p-10 rounded-[32px] text-center shadow-xl animate-in zoom-in-95 duration-500">
          <div className="w-16 h-16 bg-ky-button-primary/10 border border-ky-button-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-5 text-ky-button-primary shadow-sm">
            <MonitorSmartphone size={32} />
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tight mb-2">
            Registration Terminal
          </h2>
          <p className="text-ky-muted text-xs font-bold uppercase tracking-widest mb-8">
            Workstation Provisioning
          </p>
          <input
            type="text"
            placeholder="Enter Workstation Name / Operator"
            className="w-full p-4 bg-ky-bg border border-ky-border rounded-xl mb-6 text-center font-bold text-sm outline-none focus:border-ky-button-primary transition-colors text-ky-text"
            onChange={(e) => setNickname(e.target.value)}
          />
          <button
            onClick={handleJoin}
            className="w-full py-5 bg-ky-button-primary text-white font-black uppercase tracking-widest text-sm rounded-xl shadow-lg hover:bg-opacity-90 active:scale-[0.98] transition-all"
          >
            Connect Workstation
          </button>
        </div>
      </div>
    );
  }

  // --- 2. SYSTEM STANDBY SCREEN (Waiting) ---
  if (eventInfo.eventStatus !== "active") {
    return (
      <div
        style={{ fontFamily: "'Roboto', sans-serif" }}
        className="min-h-screen bg-ky-bg flex items-center justify-center p-6 text-ky-text"
      >
        <div className="text-center space-y-6 animate-in fade-in duration-700">
          <div className="w-24 h-24 bg-ky-button-primary/10 rounded-[32px] flex items-center justify-center mx-auto border border-ky-button-primary/30 animate-pulse shadow-lg">
            <Globe className="text-ky-button-primary" size={40} />
          </div>
          <h2 className="text-3xl font-black uppercase tracking-tight">
            System Standby
          </h2>
          <p className="text-ky-muted font-bold text-sm">
            Awaiting active operations for <br />
            <span className="text-ky-button-primary mt-1 block text-lg">
              {eventInfo.eventName}
            </span>
          </p>
        </div>
      </div>
    );
  }

  // --- 3. LIVE OPERATIONS (Registration Loop) ---
  // Notice how clean this is now! We just pass the required data down to the form,
  // and the form takes over the entire screen to run the 5-step loop.
  return (
    <div className="min-h-screen bg-ky-bg transition-colors duration-500">
      <RegistrationForm
        eventSettings={{
          ...eventInfo,
          workstationName: localStorage.getItem("stationId"),
        }}
        searchProvider={handleSearch}
        onSubmit={handleComplete}
      />
    </div>
  );
};

export default Machine;
