import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import { Globe, MonitorSmartphone, Monitor } from "lucide-react";
import { SERVER_URL } from "../config/server";
import RegistrationForm from "../components/registration/RegistrationForm";
// 🚨 ADD YOUR LOGO IMPORT BACK IN HERE
import dse_new_logo from "../assets/dse_new_logo.png";

// ─── M3 Design Tokens & Typography ──────────────────────────────────────────
const spring = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";
const ease = "cubic-bezier(0.4, 0, 0.2, 1)";

const f = { fontFamily: "var(--font-body, 'Roboto', sans-serif)" };
const t = {
  headlineSm: {
    ...f,
    fontSize: 24,
    fontWeight: 600,
    lineHeight: "32px",
    letterSpacing: "-0.5px",
  },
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
  labelLg: {
    ...f,
    fontSize: 14,
    fontWeight: 500,
    lineHeight: "20px",
    letterSpacing: "0.1px",
  },
};

// ─── M3 Reusable UI Components ──────────────────────────────────────────────
const Shell = ({ children }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 20);
    return () => clearTimeout(id);
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "var(--color-bg)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 20px 32px",
        opacity: mounted ? 1 : 0,
        transition: `opacity 0.4s ${ease}`,
        ...f,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 400,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
    </div>
  );
};

const Card = ({ children, style = {} }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 40);
    return () => clearTimeout(id);
  }, []);

  return (
    <div
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: 24,
        padding: "40px 32px",
        width: "100%",
        boxShadow: "0 12px 32px rgba(0,0,0,0.2)",
        opacity: mounted ? 1 : 0,
        transform: mounted
          ? "translateY(0) scale(1)"
          : "translateY(24px) scale(0.96)",
        transition: `opacity 0.3s ease, transform 0.6s ${spring}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const FilledBtn = ({ onClick, children, disabled = false }) => {
  const [pressed, setPressed] = useState(false);
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseDown={() => !disabled && setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      style={{
        width: "100%",
        marginTop: 24,
        padding: "16px 24px",
        borderRadius: 100,
        border: "none",
        backgroundColor: disabled
          ? "var(--color-border)"
          : "var(--color-accent)",
        color: disabled ? "var(--color-muted)" : "#121212",
        cursor: disabled ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        textTransform: "uppercase",
        letterSpacing: "0.5px",
        fontWeight: 700,
        boxShadow:
          disabled || pressed ? "none" : "0 4px 16px rgba(242, 191, 2, 0.2)",
        transform: pressed
          ? "scale(0.96) translateY(0)"
          : "scale(1) translateY(-2px)",
        transition: `all 0.2s ${ease}`,
      }}
    >
      {children}
    </button>
  );
};

const OutlinedInput = ({
  icon: Icon,
  value,
  onChange,
  placeholder,
  autoFocus,
}) => {
  const [focused, setFocused] = useState(false);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "16px",
        borderRadius: 16,
        backgroundColor: "var(--color-bg)",
        border: `1.5px solid ${focused ? "var(--color-accent)" : "var(--color-border)"}`,
        transition: `all 0.3s ${spring}`,
        boxShadow: focused ? "0 0 0 4px rgba(242, 191, 2, 0.1)" : "none",
      }}
    >
      {Icon && (
        <Icon
          size={20}
          style={{
            color: focused ? "var(--color-accent)" : "var(--color-muted)",
            flexShrink: 0,
            transition: "color 0.3s",
          }}
        />
      )}
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoFocus={autoFocus}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          background: "transparent",
          border: "none",
          outline: "none",
          width: "100%",
          ...t.bodyLg,
          fontWeight: 500,
          color: "var(--color-text)",
        }}
      />
    </div>
  );
};

// ─── Main Machine Component ───────────────────────────────────────────────────
const Machine = () => {
  const socketRef = useRef(null);

  // 🌐 DYNAMIC MASTER URL
  const masterUrl = localStorage.getItem("masterUrl") || SERVER_URL;

  // Terminal State
  const [nickname, setNickname] = useState("");
  const [isJoined, setIsJoined] = useState(false);

  // 🚨 Restored Logo State
  const [logoCompact, setLogoCompact] = useState(false);

  // 🏛️ Consolidated Event State
  const [eventInfo, setEventInfo] = useState({
    eventName: "DSE Events System Operations",
    eventDate: "",
    eventStatus: "empty",
  });

  useEffect(() => {
    socketRef.current = io(masterUrl);

    // 🔍 Sync current state
    fetch(`${masterUrl}/api/admin/current-state`)
      .then((res) => res.json())
      .then((data) => {
        setEventInfo({
          eventName: data.eventName || "DSE Events System Operations",
          eventDate: data.eventDate || "",
          eventStatus: data.eventStatus || "empty",
        });
      })
      .catch((err) => console.error("Sync error:", err));

    // 🚨 FIX: Ensure we catch the new Event Name when the admin starts the event!
    socketRef.current.on("status_change", (data) => {
      setEventInfo((prev) => {
        const updated = { ...prev, eventStatus: data.status };
        if (data.eventName !== undefined) updated.eventName = data.eventName;
        if (data.eventDate !== undefined) updated.eventDate = data.eventDate;
        return updated;
      });
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [masterUrl]);

  const handleJoin = () => {
    if (!nickname) return alert("Please enter a workstation identifier.");
    const stationId = `${nickname} Terminal`;
    localStorage.setItem("stationId", stationId);
    socketRef.current?.emit("register_machine", { stationId, nickname });
    setIsJoined(true);
  };

  const handleSearch = async (query) => {
    const res = await fetch(
      `${masterUrl}/api/guests/search?q=${encodeURIComponent(query)}`,
    );
    return await res.json();
  };

  const handleComplete = async (formData) => {
    const res = await fetch(`${masterUrl}/api/register`, {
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
  };

  // ─── 1. CREATION SCREEN (Joining) ───────────────────────────────────────────
  if (!isJoined) {
    return (
      <Shell>
        <Card style={{ textAlign: "center" }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              backgroundColor: "rgba(242, 191, 2, 0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 24px auto",
              color: "var(--color-accent)",
            }}
          >
            <MonitorSmartphone size={32} strokeWidth={2} />
          </div>

          <h2
            style={{
              ...t.headlineSm,
              color: "var(--color-text)",
              marginBottom: 8,
            }}
          >
            Registration Terminal
          </h2>
          <p
            style={{
              ...t.bodyMd,
              color: "var(--color-muted)",
              marginBottom: 32,
            }}
          >
            Identify this workstation to connect to the network.
          </p>

          <div style={{ marginBottom: 24 }}>
            <OutlinedInput
              icon={Monitor}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g., Check-in Desk 1"
              autoFocus
            />
          </div>

          <FilledBtn onClick={handleJoin}>Connect Workstation</FilledBtn>
        </Card>
      </Shell>
    );
  }

  // ─── 2. SYSTEM STANDBY SCREEN (Waiting) ─────────────────────────────────────
  if (eventInfo.eventStatus !== "active") {
    return (
      <Shell>
        <Card style={{ textAlign: "center" }}>
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: "50%",
              backgroundColor: "rgba(242, 191, 2, 0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 24px auto",
            }}
          >
            <Globe size={30} style={{ color: "var(--color-accent)" }} />
          </div>
          <h2
            style={{
              ...t.headlineSm,
              color: "var(--color-text)",
              marginBottom: 8,
            }}
          >
            System Standby
          </h2>
          <p
            style={{
              ...t.bodyMd,
              color: "var(--color-muted)",
              marginBottom: 24,
            }}
          >
            Workstation is connected. Awaiting active operations for:
            <span
              style={{
                color: "var(--color-accent)",
                display: "block",
                marginTop: 8,
                fontSize: 16,
                fontWeight: 600,
              }}
            >
              {eventInfo.eventName}
            </span>
          </p>
        </Card>
      </Shell>
    );
  }

  // ─── 3. LIVE OPERATIONS (Registration Loop) ─────────────────────────────────
  // 🚨 RESTORED: Logo wrapper and strictly mapped props
  return (
    <div
      style={{ minHeight: "100vh", backgroundColor: "var(--color-bg)", ...f }}
    >
      {/* Sticky Logo Bar */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: logoCompact ? 56 : 100,
          borderBottom: logoCompact
            ? "1px solid var(--color-border)"
            : "1px solid transparent",
          backgroundColor: "var(--color-bg)",
          transition: `height 0.45s ${spring}, border-color 0.3s ease`,
          flexShrink: 0,
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
      >
        <img
          src={dse_new_logo}
          alt="DSE Logo"
          style={{
            height: logoCompact ? 32 : 72,
            width: "auto",
            objectFit: "contain",
            opacity: 0.9,
            transition: `height 0.45s ${spring}`,
          }}
        />
      </div>

      <RegistrationForm
        eventSettings={{
          name: eventInfo.eventName, // Map correctly to 'name'
          date: eventInfo.eventDate, // Map correctly to 'date'
          workstation: localStorage.getItem("stationId"), // Map correctly to 'workstation'
        }}
        searchProvider={handleSearch}
        onSubmit={handleComplete}
        onLogoCompactChange={setLogoCompact} // Let form trigger shrinking
      />
    </div>
  );
};

export default Machine;
