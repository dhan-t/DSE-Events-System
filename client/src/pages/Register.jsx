import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import { SERVER_URL, SOCKET_URL } from "../config/server";
import RegistrationForm from "../components/registration/RegistrationForm";
import dse_new_logo from "../assets/dse_new_logo.png";
import { User, Monitor, Calendar } from "lucide-react"; // Utilizing Lucide icons to match

// ─── Animation Config ─────────────────────────────────────────────────────────
const spring = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";

// ─── Typography scale (Material 3) ───────────────────────────────────────────
const f = { fontFamily: "var(--font-body, 'Roboto', sans-serif)" };

const t = {
  headlineSm: { ...f, fontSize: 24, fontWeight: 600, lineHeight: "32px" },
  titleMd: {
    ...f,
    fontSize: 16,
    fontWeight: 500,
    lineHeight: "24px",
    letterSpacing: "0.15px",
  },
  bodyLg: {
    ...f,
    fontSize: 16,
    fontWeight: 400,
    lineHeight: "24px",
    letterSpacing: "0.5px",
  },
  bodyMd: {
    ...f,
    fontSize: 14,
    fontWeight: 400,
    lineHeight: "20px",
    letterSpacing: "0.25px",
  },
  bodySm: {
    ...f,
    fontSize: 12,
    fontWeight: 400,
    lineHeight: "16px",
    letterSpacing: "0.4px",
  },
  labelLg: {
    ...f,
    fontSize: 14,
    fontWeight: 500,
    lineHeight: "20px",
    letterSpacing: "0.1px",
  },
  labelSm: {
    ...f,
    fontSize: 11,
    fontWeight: 600,
    lineHeight: "16px",
    letterSpacing: "0.5px",
    textTransform: "uppercase",
  },
};

// ─── M3 Animated Surface Card ────────────────────────────────────────────────
const Card = ({ children, style = {}, maxWidth = 400 }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: 24,
        padding: "32px 24px",
        width: "100%",
        maxWidth,
        margin: "auto",
        boxShadow: "0 12px 32px rgba(0,0,0,0.1)",
        // Spring Mount Animation
        opacity: mounted ? 1 : 0,
        transform: mounted
          ? "translateY(0) scale(1)"
          : "translateY(20px) scale(0.95)",
        transition: `opacity 0.3s ease, transform 0.5s ${spring}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ─── M3 Animated Filled Button ────────────────────────────────────────────────
const FilledBtn = ({ onClick, children, disabled = false }) => {
  const [isPressed, setIsPressed] = useState(false);

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseDown={() => !disabled && setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      style={{
        width: "100%",
        marginTop: 24,
        padding: "10px 24px",
        borderRadius: 100,
        border: "none",
        backgroundColor: disabled
          ? "var(--color-border)"
          : "var(--color-accent)",
        color: disabled ? "var(--color-muted)" : "var(--color-bg)",
        cursor: disabled ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        transform: isPressed ? "scale(0.96)" : "scale(1)",
        transition: `transform 0.3s ${spring}, background-color 0.2s, opacity 0.2s`,
        ...t.labelLg,
      }}
    >
      {children}
    </button>
  );
};

// ─── Outlined input ───────────────────────────────────────────────────────────
const OutlinedInput = ({
  icon: Icon,
  value,
  onChange,
  placeholder,
  autoFocus,
}) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "12px 16px",
      borderRadius: 16,
      backgroundColor: "var(--color-bg)",
      border: "1.5px solid var(--color-border)",
      transition: `border-color 0.3s ease, box-shadow 0.3s ${spring}`,
    }}
  >
    {Icon && (
      <Icon size={18} style={{ color: "var(--color-muted)", flexShrink: 0 }} />
    )}
    <input
      type="text"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      autoFocus={autoFocus}
      style={{
        background: "transparent",
        border: "none",
        outline: "none",
        width: "100%",
        ...t.bodyLg,
        color: "var(--color-text)",
      }}
    />
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const Register = () => {
  const socketRef = useRef(null);
  const savedOwner = window.localStorage.getItem("machineOwner") || "";
  const savedStation = window.localStorage.getItem("stationId") || "";

  const [machineOwner, setMachineOwner] = useState(savedOwner);
  const [stationId, setStationId] = useState(savedStation);
  const [isJoined, setIsJoined] = useState(!!savedOwner && !!savedStation);
  const [isSyncing, setIsSyncing] = useState(false);
  const [eventInfo, setEventInfo] = useState({
    eventName: "DSE Events System Operations",
    eventDate: "",
    eventStatus: "empty",
  });

  useEffect(() => {
    const performMountSync = async () => {
      setIsSyncing(true);
      try {
        const res = await fetch(`${SERVER_URL}/api/admin/current-state`);
        const data = await res.json();
        setEventInfo({
          eventName: data.eventName || "DSE Events System Operations",
          eventDate: data.eventDate || "",
          eventStatus: data.eventStatus || "empty",
        });
      } catch (err) {
        console.error("Sync error:", err);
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

    return () => {
      socketRef.current?.disconnect();
    };
  }, [isJoined, stationId, machineOwner]);

  const handleJoinTerminal = () => {
    if (!machineOwner.trim()) {
      alert("Please enter your name.");
      return;
    }

    const newStationId = `${machineOwner} Workstation`;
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

      if (!response.ok) {
        const errorData = await response.json();
        alert(errorData?.error || "Registration failed.");
        throw new Error("Registration Failed");
      }
    } catch (err) {
      console.error("Registration error:", err);
      throw err;
    }
  };

  // ─── Floating Logo Overlay ──────────────────────────────────────────────────
  const Logo = () => (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        marginTop: 24,
        marginBottom: 16,
      }}
    >
      <img
        src={dse_new_logo}
        alt="DSE Logo"
        style={{ width: 100, opacity: 0.9 }}
      />
    </div>
  );

  // ─── State: Setup Screen ────────────────────────────────────────────────────
  if (!isJoined) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "var(--color-bg)",
          display: "flex",
          padding: 20,
        }}
      >
        <Logo />
        <Card style={{ textAlign: "center" }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              backgroundColor: "var(--color-surface-hover)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
            }}
          >
            <Monitor size={24} style={{ color: "var(--color-accent)" }} />
          </div>
          <h1
            style={{
              ...t.headlineSm,
              color: "var(--color-text)",
              marginBottom: 8,
            }}
          >
            Registration Station
          </h1>
          <p
            style={{
              ...t.bodyMd,
              color: "var(--color-muted)",
              marginBottom: 32,
            }}
          >
            Identify this terminal to connect to the event server.
          </p>

          <OutlinedInput
            icon={User}
            value={machineOwner}
            onChange={(e) => setMachineOwner(e.target.value)}
            placeholder="Operator Name"
            autoFocus
          />

          <FilledBtn onClick={handleJoinTerminal}>Connect to event</FilledBtn>
        </Card>
      </div>
    );
  }

  // ─── State: Syncing Screen ──────────────────────────────────────────────────
  if (isSyncing) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "var(--color-bg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Logo />
        <p
          style={{
            ...t.titleMd,
            color: "var(--color-muted)",
            animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
          }}
        >
          Connecting to event server...
        </p>
      </div>
    );
  }

  // ─── State: Standby Screen ──────────────────────────────────────────────────
  if (eventInfo.eventStatus !== "active") {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "var(--color-bg)",
          display: "flex",
          padding: 20,
        }}
      >
        <Logo />
        <Card maxWidth={440} style={{ textAlign: "center" }}>
          <div style={{ marginBottom: 32 }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                backgroundColor: "rgba(255,204,0,0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 20px",
                boxShadow: "0 0 20px rgba(255,204,0,0.1)",
              }}
            >
              <Monitor size={32} style={{ color: "#FFCC00" }} />
            </div>
            <h1
              style={{
                ...t.headlineSm,
                color: "var(--color-text)",
                marginBottom: 8,
              }}
            >
              Standby Mode
            </h1>
            <p style={{ ...t.bodyMd, color: "var(--color-muted)" }}>
              Workstation is ready. Waiting for the admin to activate the event.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Workstation Info Box */}
            <div
              style={{
                backgroundColor: "var(--color-bg)",
                border: "1px solid var(--color-border)",
                borderRadius: 16,
                padding: "16px",
                textAlign: "left",
              }}
            >
              <p
                style={{
                  ...t.labelSm,
                  color: "var(--color-muted)",
                  marginBottom: 8,
                }}
              >
                Workstation ID
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Monitor size={18} style={{ color: "var(--color-accent)" }} />
                <p style={{ ...t.titleMd, color: "var(--color-text)" }}>
                  {stationId}
                </p>
              </div>
              <p
                style={{
                  ...t.bodySm,
                  color: "var(--color-muted)",
                  marginTop: 4,
                  marginLeft: 28,
                }}
              >
                Operator: {machineOwner}
              </p>
            </div>

            {/* Event Info Box */}
            <div
              style={{
                backgroundColor: "var(--color-bg)",
                border: "1px solid var(--color-border)",
                borderRadius: 16,
                padding: "16px",
                textAlign: "left",
              }}
            >
              <p
                style={{
                  ...t.labelSm,
                  color: "var(--color-muted)",
                  marginBottom: 8,
                }}
              >
                Current Event
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Calendar size={18} style={{ color: "var(--color-accent)" }} />
                <p style={{ ...t.titleMd, color: "var(--color-text)" }}>
                  {eventInfo.eventName}
                </p>
              </div>
              <p
                style={{
                  ...t.bodySm,
                  color: "var(--color-muted)",
                  marginTop: 4,
                  marginLeft: 28,
                }}
              >
                {eventInfo.eventDate || "No date set"}
              </p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // ─── State: Active Registration ─────────────────────────────────────────────
  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "var(--color-bg)",
        transition: "background-color 0.5s ease",
      }}
    >
      <Logo />
      <main style={{ width: "100%", height: "100%", position: "relative" }}>
        <RegistrationForm
          eventSettings={{
            name: eventInfo.eventName,
            date: eventInfo.eventDate,
            workstation: stationId,
          }}
          searchProvider={handleSearch}
          onSubmit={handleRegistrationComplete}
        />
      </main>
    </div>
  );
};

export default Register;
