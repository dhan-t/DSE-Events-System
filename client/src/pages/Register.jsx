import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
// ❌ We deleted the import { SERVER_URL } line and replaced it with this:
const getDynamicServerUrl = () => {
  try {
    // ─────────────────────────────────────────────────────────────
    // 1. URL PARAM SUPPORT (?masterIp=192.168.x.x)
    // ─────────────────────────────────────────────────────────────
    const params = new URLSearchParams(window.location.search);
    const masterIpParam = params.get("masterIp");

    if (masterIpParam) {
      const newUrl = `http://${masterIpParam}:5000`;

      try {
        localStorage.setItem("masterUrl", newUrl);
      } catch (err) {
        console.warn("Failed to save masterUrl:", err);
      }

      console.log("🌐 Using masterIp from URL:", newUrl);
      return newUrl;
    }

    // ─────────────────────────────────────────────────────────────
    // 2. IF OPENED FROM AN ACTUAL SERVER HOST
    // Example:
    // http://192.168.1.5:5000
    // ─────────────────────────────────────────────────────────────
    if (
      window.location.protocol.startsWith("http") &&
      window.location.hostname &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1"
    ) {
      const detectedUrl = `${window.location.protocol}//${window.location.hostname}:5000`;

      console.log("🌐 Using detected network host:", detectedUrl);

      try {
        localStorage.setItem("masterUrl", detectedUrl);
      } catch (err) {
        console.warn("Failed to cache detected URL:", err);
      }

      return detectedUrl;
    }

    // ─────────────────────────────────────────────────────────────
    // 3. LOCALSTORAGE CACHE
    // ─────────────────────────────────────────────────────────────
    let savedUrl = null;

    try {
      savedUrl = localStorage.getItem("masterUrl");
    } catch (err) {
      console.warn("⚠️ localStorage unavailable:", err);
    }

    if (
      savedUrl &&
      savedUrl.startsWith("http") &&
      !savedUrl.includes("localhost")
    ) {
      console.log("🌐 Using cached masterUrl:", savedUrl);
      return savedUrl;
    }

    // ─────────────────────────────────────────────────────────────
    // 4. ELECTRON / FILE:// FALLBACK
    // ─────────────────────────────────────────────────────────────
    if (window.location.protocol === "file:") {
      console.warn(
        "⚠️ Running under file:// protocol. Falling back to localhost.",
      );

      return "http://localhost:5000";
    }

    // ─────────────────────────────────────────────────────────────
    // 5. DEFAULT SAFE FALLBACK
    // ─────────────────────────────────────────────────────────────
    console.log("🌐 Using default localhost fallback");

    return "http://localhost:5000";
  } catch (err) {
    console.error("❌ getDynamicServerUrl failed:", err);

    return "http://localhost:5000";
  }
};
// Now we define SERVER_URL locally so the rest of your code works perfectly!
const SERVER_URL = getDynamicServerUrl();
const SOCKET_URL = SERVER_URL;

import RegistrationForm from "../components/registration/RegistrationForm";
import dse_new_logo from "../assets/dse_new_logo.png";
import { User, Monitor, Calendar } from "lucide-react";

const spring = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";
const ease = "cubic-bezier(0.4, 0, 0.2, 1)";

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
  },
};

// ─── Shared Shell for setup/syncing/standby ───────────────────────────────────
// Logo lives in normal flow here — it pushes content down, never overlaps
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
        padding: "0 20px 32px",
        opacity: mounted ? 1 : 0,
        transition: "opacity 0.4s ease",
        ...f,
      }}
    >
      {/* Logo — in flow, not fixed. Pushes content down naturally. */}
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          display: "flex",
          justifyContent: "center",
          paddingTop: 32,
          paddingBottom: 24,
          flexShrink: 0,
          transform: mounted ? "translateY(0)" : "translateY(-16px)",
          transition: `transform 0.6s ${spring}`,
        }}
      >
        <img
          src={dse_new_logo}
          alt="DSE Logo"
          style={{
            height: 80,
            width: "auto",
            objectFit: "contain",
            opacity: 0.92,
          }}
        />
      </div>

      {/* Content fills remaining vertical space and centers itself */}
      <div
        style={{
          flex: 1,
          width: "100%",
          maxWidth: 480,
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

// ─── Animated Card (setup/standby) ───────────────────────────────────────────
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
        padding: "32px 24px",
        width: "100%",
        boxShadow: "0 12px 32px rgba(0,0,0,0.08)",
        opacity: mounted ? 1 : 0,
        transform: mounted
          ? "translateY(0) scale(1)"
          : "translateY(24px) scale(0.96)",
        transition: `opacity 0.3s ease, transform 0.55s ${spring}`,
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
        padding: "12px 24px",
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
        transform: pressed ? "scale(0.96)" : "scale(1)",
        transition: `transform 0.3s ${spring}`,
        ...t.labelLg,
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
        gap: 10,
        padding: "12px 16px",
        borderRadius: 16,
        backgroundColor: "var(--color-bg)",
        border: `1.5px solid ${focused ? "var(--color-accent)" : "var(--color-border)"}`,
        transition: `border-color 0.2s ${ease}`,
      }}
    >
      {Icon && (
        <Icon
          size={18}
          style={{
            color: focused ? "var(--color-accent)" : "var(--color-muted)",
            flexShrink: 0,
            transition: "color 0.2s",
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
          color: "var(--color-text)",
        }}
      />
    </div>
  );
};

const InfoBox = ({ icon: Icon, label, primary, secondary }) => (
  <div
    style={{
      backgroundColor: "var(--color-bg)",
      border: "1px solid var(--color-border)",
      borderRadius: 16,
      padding: 16,
      textAlign: "left",
    }}
  >
    <p style={{ ...t.labelSm, color: "var(--color-muted)", marginBottom: 8 }}>
      {label}
    </p>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <Icon size={18} style={{ color: "var(--color-accent)" }} />
      <p style={{ ...t.titleMd, color: "var(--color-text)" }}>{primary}</p>
    </div>
    {secondary && (
      <p
        style={{
          ...t.bodySm,
          color: "var(--color-muted)",
          marginTop: 4,
          marginLeft: 28,
        }}
      >
        {secondary}
      </p>
    )}
  </div>
);

// ─── Main ─────────────────────────────────────────────────────────────────────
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

  // ── logoCompact is the key: RegistrationForm tells Register when to shrink ──
  // It is true whenever the user has interacted past the search screen (step > 0)
  // OR when the search input is focused on step 0.
  const [logoCompact, setLogoCompact] = useState(false);

  useEffect(() => {
    const sync = async () => {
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
    sync();
  }, []);

  // ─── BUG 3 FIX: Force repaint on mount ──────────────────────────────────────
  // When the component first mounts, trigger a window repaint to make it interactive
  useEffect(() => {
    const forceRepaint = async () => {
      if (window.electronAPI && window.electronAPI.forceRepaint) {
        try {
          await window.electronAPI.forceRepaint();
        } catch (err) {
          console.debug(
            "Force repaint on mount failed (expected in browser):",
            err,
          );
        }
      }
    };
    forceRepaint();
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

    // ─── BUG 2 FIX: Merge eventName and eventDate from status_change payload ────
    socketRef.current.on("status_change", (data) => {
      setEventInfo((prev) => {
        const updated = { ...prev, eventStatus: data.status };
        // If the backend enriches the payload with eventName and eventDate, use them
        if (data.eventName !== undefined) updated.eventName = data.eventName;
        if (data.eventDate !== undefined) updated.eventDate = data.eventDate;
        return updated;
      });

      // ─── BUG 3 FIX: Force repaint when status changes ────────────────────────
      if (window.electronAPI && window.electronAPI.forceRepaint) {
        try {
          window.electronAPI.forceRepaint().catch((err) => {
            console.debug(
              "Force repaint on status change failed (expected in browser):",
              err,
            );
          });
        } catch (err) {
          console.debug("Force repaint on status change error:", err);
        }
      }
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
    const id = `${machineOwner} Workstation`;
    window.localStorage.setItem("machineOwner", machineOwner);
    window.localStorage.setItem("stationId", id);
    setStationId(id);
    setIsJoined(true);
    setIsSyncing(true);
  };

  const handleSearch = async (query) => {
    if (!query || query.length < 2) return [];
    try {
      const res = await fetch(
        `${SERVER_URL}/api/guests/search?q=${encodeURIComponent(query)}`,
      );
      return await res.json();
    } catch {
      return [];
    }
  };

  const handleRegistrationComplete = async (formData) => {
    const res = await fetch(`${SERVER_URL}/api/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...formData, stationId }),
    });
    if (!res.ok) {
      const err = await res.json();
      alert(err?.error || "Registration failed.");
      throw new Error("Registration failed");
    }
  };

  // ── Setup ──────────────────────────────────────────────────────────────────
  if (!isJoined)
    return (
      <Shell>
        <Card style={{ textAlign: "center" }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              backgroundColor: "var(--color-bg)",
              border: "1px solid var(--color-border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
            }}
          >
            <Monitor size={22} style={{ color: "var(--color-accent)" }} />
          </div>
          <h1
            style={{
              ...t.headlineSm,
              color: "var(--color-text)",
              marginBottom: 8,
            }}
          >
            Registration station
          </h1>
          <p
            style={{
              ...t.bodyMd,
              color: "var(--color-muted)",
              marginBottom: 24,
            }}
          >
            Identify this terminal to connect to the event server.
          </p>
          <OutlinedInput
            icon={User}
            value={machineOwner}
            onChange={(e) => setMachineOwner(e.target.value)}
            placeholder="Operator name"
            autoFocus
          />
          <FilledBtn onClick={handleJoinTerminal}>Connect to event</FilledBtn>
        </Card>
      </Shell>
    );

  // ── Syncing ────────────────────────────────────────────────────────────────
  if (isSyncing)
    return (
      <Shell>
        <p
          style={{
            ...t.titleMd,
            color: "var(--color-muted)",
            textAlign: "center",
          }}
        >
          Connecting to event server…
        </p>
      </Shell>
    );

  // ── Standby ────────────────────────────────────────────────────────────────
  if (eventInfo.eventStatus !== "active")
    return (
      <Shell>
        <Card style={{ textAlign: "center" }}>
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: "50%",
              backgroundColor: "rgba(255,204,0,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
            }}
          >
            <Monitor size={30} style={{ color: "#FFCC00" }} />
          </div>
          <h1
            style={{
              ...t.headlineSm,
              color: "var(--color-text)",
              marginBottom: 8,
            }}
          >
            Standby mode
          </h1>
          <p
            style={{
              ...t.bodyMd,
              color: "var(--color-muted)",
              marginBottom: 24,
            }}
          >
            Workstation is ready. Waiting for the admin to activate the event.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <InfoBox
              icon={Monitor}
              label="Workstation ID"
              primary={stationId}
              secondary={`Operator: ${machineOwner}`}
            />
            <InfoBox
              icon={Calendar}
              label="Previous event"
              primary={eventInfo.eventName}
              secondary={eventInfo.eventDate || "No date set"}
            />
          </div>
        </Card>
      </Shell>
    );

  // ── Active registration ─────────────────────────────────────────────────────
  // Logo is in normal flow ABOVE the form. It shrinks via height transition
  // when the form signals it (logoCompact = true). No fixed positioning needed.
  return (
    <div
      style={{ minHeight: "100vh", backgroundColor: "var(--color-bg)", ...f }}
    >
      {/* Logo bar — in normal flow, shrinks smoothly when user is in a step */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          // Shrinks from 100px to 52px tall. Content below shifts up automatically.
          height: logoCompact ? 56 : 100,
          paddingTop: logoCompact ? 0 : 0,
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
            // Image height also transitions: tall when idle, compact when active
            height: logoCompact ? 32 : 72,
            width: "auto",
            objectFit: "contain",
            opacity: 0.9,
            transition: `height 0.45s ${spring}`,
          }}
        />
      </div>

      {/* Form fills the rest of the page below the logo bar */}
      <RegistrationForm
        eventSettings={{
          name: eventInfo.eventName,
          date: eventInfo.eventDate,
          workstation: stationId,
        }}
        searchProvider={handleSearch}
        onSubmit={handleRegistrationComplete}
        onLogoCompactChange={setLogoCompact}
      />
    </div>
  );
};

export default Register;
