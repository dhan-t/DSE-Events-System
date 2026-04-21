import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import { SERVER_URL, SOCKET_URL } from "../config/server";
import UserSearch from "../components/registration/UserSearch";
import RegistrationForm from "../components/registration/RegistrationForm";

const Register = () => {
  const socketRef = useRef(null);
  const savedOwner = window.localStorage.getItem("machineOwner") || "";
  const savedStation = window.localStorage.getItem("stationId") || "";

  const [machineOwner, setMachineOwner] = useState(savedOwner);
  const [stationId, setStationId] = useState(savedStation);
  const [isJoined, setIsJoined] = useState(!!savedOwner && !!savedStation);
  const [isSyncing, setIsSyncing] = useState(false);
  const [eventInfo, setEventInfo] = useState({
    eventName: "EventFie",
    eventDate: "",
    eventStatus: "empty",
  });
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    const performMountSync = async () => {
      setIsSyncing(true);
      try {
        const res = await fetch(`${SERVER_URL}/api/admin/current-state`);
        const data = await res.json();
        setEventInfo({
          eventName: data.eventName || "EventFie",
          eventDate: data.eventDate || "",
          eventStatus: data.eventStatus || "empty",
        });
      } catch (err) {
        console.error("Mount Sync Failed:", err);
      } finally {
        setIsSyncing(false);
      }
    };

    performMountSync();
  }, []);

  useEffect(() => {
    if (!isJoined) return;

    socketRef.current = io(SOCKET_URL);

    socketRef.current.on("connect", () => {
      socketRef.current.emit("register_machine", {
        stationId,
        nickname: machineOwner,
      });
      setIsSyncing(false);
    });

    socketRef.current.on("status_change", (data) => {
      setEventInfo((prev) => ({ ...prev, eventStatus: data.status }));
    });

    socketRef.current.on("update_machines", () => {
      // Admin machine list updates are handled in Admin page.
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [isJoined, stationId, machineOwner]);

  const handleJoinTerminal = () => {
    if (!machineOwner.trim()) {
      alert("Please enter the terminal owner name.");
      return;
    }

    const newStationId = `${machineOwner} Device`;
    window.localStorage.setItem("machineOwner", machineOwner);
    window.localStorage.setItem("stationId", newStationId);
    setStationId(newStationId);
    setIsJoined(true);
    setIsSyncing(true);
  };

  const handleSearch = async (query) => {
    if (!query || query.length < 2) return [];
    try {
      const response = await fetch(
        `${SERVER_URL}/api/guests/search?q=${encodeURIComponent(query)}`,
      );
      return await response.json();
    } catch (err) {
      console.error("Search error:", err);
      return [];
    }
  };

  const handleRegistrationComplete = async (formData) => {
    try {
      const response = await fetch(`${SERVER_URL}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, stationId }),
      });

      if (response.ok) {
        alert("Registration Successful!");
        setSelectedUser(null);
      } else {
        const errorData = await response.json();
        alert(errorData?.error || "Registration failed.");
      }
    } catch (err) {
      console.error("Registration error:", err);
      alert("Network Error: Could not save.");
    }
  };

  if (isSyncing && !isJoined) {
    return (
      <div className="min-h-screen bg-bank-bg flex items-center justify-center text-bank-cream">
        <div className="text-center">
          <p className="text-lg font-bold">Checking event status...</p>
        </div>
      </div>
    );
  }

  if (!isJoined) {
    return (
      <div className="min-h-screen bg-bank-bg flex items-center justify-center p-6 text-bank-cream">
        <div className="w-full max-w-md bg-bank-surface border border-bank-border rounded-[32px] p-10 shadow-2xl text-center">
          <h1 className="text-3xl font-black mb-4">Volunteer Terminal</h1>
          <p className="text-bank-muted mb-8">
            Enter the terminal owner's name to register this workstation with
            the admin dashboard.
          </p>

          <input
            type="text"
            value={machineOwner}
            onChange={(e) => setMachineOwner(e.target.value)}
            placeholder="Terminal Owner Name"
            className="w-full p-4 rounded-2xl border border-bank-border bg-bank-bg text-bank-cream mb-6 outline-none focus:border-bank-accent"
          />

          <button
            onClick={handleJoinTerminal}
            className="w-full py-4 rounded-2xl bg-bank-accent text-bank-bg font-bold uppercase hover:brightness-110 transition"
          >
            Join Event
          </button>
        </div>
      </div>
    );
  }

  if (isSyncing) {
    return (
      <div className="min-h-screen bg-bank-bg flex items-center justify-center text-bank-cream">
        <div className="text-center">
          <p className="text-lg font-bold">Connecting this terminal...</p>
        </div>
      </div>
    );
  }

  if (eventInfo.eventStatus !== "active") {
    return (
      <div className="min-h-screen bg-bank-bg flex items-center justify-center p-6 text-bank-cream">
        <div className="w-full max-w-md bg-bank-surface border border-bank-border rounded-[32px] p-12 shadow-2xl text-center">
          <div className="mb-10">
            <div className="w-24 h-24 bg-bank-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-5xl">🔌</span>
            </div>
            <h1 className="text-3xl font-black uppercase tracking-tight mb-2">
              Waiting for Event
            </h1>
            <p className="text-bank-muted font-medium">
              This terminal is connected and waiting for the admin to start the
              event.
            </p>
          </div>

          <div className="space-y-6">
            <div className="bg-bank-bg/50 border border-bank-border/30 rounded-2xl p-6">
              <p className="text-[10px] font-black uppercase tracking-widest text-bank-muted mb-2">
                Station ID
              </p>
              <p className="text-2xl font-black text-bank-accent font-mono">
                {stationId}
              </p>
              <p className="text-xs text-bank-muted mt-2">
                Owner: {machineOwner}
              </p>
            </div>

            <div className="bg-bank-bg/50 border border-bank-border/30 rounded-2xl p-6">
              <p className="text-[10px] font-black uppercase tracking-widest text-bank-muted mb-2">
                Event
              </p>
              <p className="text-xl font-bold text-bank-cream">
                {eventInfo.eventName}
              </p>
              <p className="text-xs text-bank-muted mt-1">
                {eventInfo.eventDate || "No date set"}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bank-bg text-bank-cream p-6 transition-colors duration-500">
      <header className="max-w-4xl mx-auto flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-bank-accent">
            {eventInfo.eventName}
          </h1>
          <p className="text-[10px] font-black text-bank-muted tracking-widest uppercase">
            {eventInfo.eventDate || "Volunteer Registration"} • {stationId}
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto">
        <UserSearch
          onSelect={setSelectedUser}
          disabled={!!selectedUser}
          searchProvider={handleSearch}
        />

        {selectedUser && (
          <div className="mt-10">
            <RegistrationForm
              user={selectedUser}
              eventSettings={eventInfo}
              onSubmit={handleRegistrationComplete}
              onCancel={() => setSelectedUser(null)}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default Register;
