import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import { Globe, ShieldCheck, Search, ArrowLeft } from "lucide-react";
import { SERVER_URL, SOCKET_URL } from "../config/server";
import RegistrationForm from "../components/registration/RegistrationForm";
import UserSearch from "../components/registration/UserSearch";

const Machine = () => {
  const socketRef = useRef(null);
  const [nickname, setNickname] = useState("");
  const [isJoined, setIsJoined] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // 🏛️ Consolidated Event State
  const [eventInfo, setEventInfo] = useState({
    eventName: "EventFie",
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
          eventName: data.eventName || "EventFie",
          eventDate: data.eventDate || "",
          eventStatus: data.eventStatus || "empty",
        });
      });

    // 🚦 Listen for Admin flips
    socketRef.current.on("status_change", (data) => {
      setEventInfo((prev) => ({ ...prev, eventStatus: data.status }));
      if (data.status !== "active") setSelectedUser(null);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const handleJoin = () => {
    if (!nickname) return alert("Enter your name!");
    const stationId = `${nickname} Device`;
    localStorage.setItem("stationId", stationId);
    socketRef.current?.emit("register_machine", { stationId });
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
        stationId: localStorage.getItem("stationId"),
      }),
    });
    if (res.ok) {
      alert("Registration Successful!");
      setSelectedUser(null);
    }
  };

  // --- 1. JOINING SCREEN ---
  if (!isJoined) {
    return (
      <div className="min-h-screen bg-bank-bg flex items-center justify-center p-6 text-bank-cream">
        <div className="w-full max-w-md bg-bank-surface border border-bank-border p-10 rounded-[32px] text-center shadow-2xl">
          <h2 className="text-2xl font-black uppercase mb-2">
            Volunteer Terminal
          </h2>
          <p className="text-bank-muted text-xs mb-8">
            Register this workstation to the dashboard.
          </p>
          <input
            type="text"
            placeholder="YOUR NAME"
            className="w-full p-4 bg-bank-bg border border-bank-border rounded-2xl mb-6 text-center font-bold outline-none focus:border-bank-accent"
            onChange={(e) => setNickname(e.target.value)}
          />
          <button
            onClick={handleJoin}
            className="w-full py-5 bg-bank-accent text-bank-bg font-black uppercase rounded-2xl shadow-xl hover:scale-[1.02] transition-all"
          >
            Join Local Network
          </button>
        </div>
      </div>
    );
  }

  // --- 2. WAITING SCREEN ---
  if (eventInfo.eventStatus !== "active") {
    return (
      <div className="min-h-screen bg-bank-bg flex items-center justify-center p-6 text-bank-cream">
        <div className="text-center space-y-6">
          <div className="w-24 h-24 bg-bank-accent/10 rounded-full flex items-center justify-center mx-auto border-2 border-bank-accent animate-pulse">
            <Globe className="text-bank-accent" size={40} />
          </div>
          <h2 className="text-3xl font-black uppercase italic tracking-tighter">
            Connected
          </h2>
          <p className="text-bank-muted font-bold">
            Waiting for Admin to launch{" "}
            <span className="text-bank-accent">{eventInfo.eventName}</span>
          </p>
        </div>
      </div>
    );
  }

  // --- 3. LIVE REGISTRATION (The Old Title Design Restored) ---
  return (
    <div className="min-h-screen bg-bank-bg p-6 text-bank-cream transition-colors duration-500">
      <header className="max-w-4xl mx-auto flex justify-between items-center mb-12">
        <div>
          {/* 🎯 REVERTED: Now uses the actual Event Name as the Title */}
          <h1 className="text-4xl font-black tracking-tighter text-bank-accent uppercase italic">
            {eventInfo.eventName}
          </h1>
          <p className="text-[10px] font-black text-bank-muted tracking-widest uppercase mt-1">
            {eventInfo.eventDate || "Volunteer Registration"} •{" "}
            {localStorage.getItem("stationId")}
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto">
        {/* 🛡️ DEFENSIVE GUARD: Prevents the "Undefined Name" Crash */}
        {!selectedUser || !selectedUser.name ? (
          <UserSearch
            onSelect={setSelectedUser}
            searchProvider={handleSearch}
          />
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4">
            <RegistrationForm
              user={selectedUser}
              eventSettings={eventInfo}
              onSubmit={handleComplete}
              onCancel={() => setSelectedUser(null)}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default Machine;
