import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import { SERVER_URL, SOCKET_URL } from "../config/server";
import RegistrationForm from "../components/registration/RegistrationForm"; // Your UI

const Machine = () => {
  const socketRef = useRef(null);
  const [nickname, setNickname] = useState("");
  const [isJoined, setIsJoined] = useState(false);
  const [eventStatus, setEventStatus] = useState("empty"); // empty | waiting | active | ended

  useEffect(() => {
    // Initialize socket connection
    socketRef.current = io(SOCKET_URL);

    // Fetch the current status as soon as the component mounts
    fetch(`${SERVER_URL}/api/admin/settings`)
      .then((res) => res.json())
      .then((data) => setEventStatus(data.eventStatus));

    // Listen for the Admin's "GO" signal
    socketRef.current.on("status_change", (data) => {
      setEventStatus(data.status);
      console.log("🚦 Event Status Updated:", data.status);
    });

    return () => {
      socketRef.current?.off("status_change");
      socketRef.current?.disconnect();
    };
  }, []);

  const handleJoin = () => {
    if (!nickname) return alert("Enter your name!");
    const stationId = `${nickname} Device`;

    // Save to local storage so RegistrationForm can use it
    localStorage.setItem("stationId", stationId);

    // Tell the Admin I'm here
    socketRef.current?.emit("register_machine", { stationId });
    setIsJoined(true);
  };

  // --- STATE 1: REGISTRATION IS LIVE ---
  if (eventStatus === "active" && isJoined) {
    return (
      <div className="min-h-screen bg-bank-bg p-6 flex items-center justify-center">
        <RegistrationForm
          onSubmit={(data) => {
            fetch(`${SERVER_URL}/api/register`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(data),
            }).then(() => alert("Guest Registered Successfully!"));
          }}
        />
      </div>
    );
  }

  // --- STATE 2: EVENT ENDED ---
  if (eventStatus === "ended") {
    return (
      <div className="min-h-screen bg-bank-bg flex items-center justify-center text-center">
        <div className="space-y-4">
          <h1 className="text-5xl font-black text-bank-accent italic uppercase">
            Event Ended
          </h1>
          <p className="text-bank-muted font-bold tracking-widest">
            Station Locked. Thank you for your service.
          </p>
        </div>
      </div>
    );
  }

  // --- STATE 3: ONBOARDING / WAITING ---
  return (
    <div className="min-h-screen bg-bank-bg flex items-center justify-center p-6 text-bank-cream">
      {!isJoined ? (
        <div className="w-full max-w-md bg-bank-surface border border-bank-border p-10 rounded-[32px] shadow-2xl text-center">
          <h2 className="text-2xl font-black uppercase tracking-tight mb-2">
            Volunteer Check-in
          </h2>
          <p className="text-bank-muted text-xs mb-8">
            Identify this terminal for the admin dashboard.
          </p>

          <input
            type="text"
            placeholder="YOUR NAME (E.G. JOHN)"
            className="w-full p-4 bg-bank-bg border border-bank-border rounded-2xl mb-6 outline-none focus:border-bank-accent text-center font-bold"
            onChange={(e) => setNickname(e.target.value)}
          />

          <button
            onClick={handleJoin}
            className="w-full py-5 bg-bank-accent text-bank-bg font-black uppercase rounded-2xl shadow-lg hover:scale-[1.02] transition-all"
          >
            Join Local Network
          </button>
        </div>
      ) : (
        <div className="text-center space-y-6">
          <div className="w-24 h-24 bg-bank-accent/10 rounded-full flex items-center justify-center mx-auto border-2 border-bank-accent animate-pulse">
            <Globe className="text-bank-accent" size={40} />
          </div>
          <div>
            <h2 className="text-3xl font-black text-bank-cream uppercase tracking-tighter">
              Connected
            </h2>
            <p className="text-bank-muted font-bold mt-2">
              Waiting for Admin to launch event...
            </p>
            <p className="mt-8 text-[10px] font-black text-bank-accent uppercase tracking-widest bg-bank-accent/5 py-2 px-4 rounded-full">
              ID: {localStorage.getItem("stationId")}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Machine;
