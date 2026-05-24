import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";
import {
  Users,
  Activity,
  UserCheck,
  Clock,
  ShieldCheck,
  Power,
  Play,
  MonitorSmartphone,
  MonitorOff,
} from "lucide-react";
import { SERVER_URL, SOCKET_URL } from "../config/server";
import LiveRegistrationTable from "./LiveRegistrationTable";
import RegistrationForm from "./RegistrationForm";
// ─── Animation & Font Config ──────────────────────────────────────────────────
const spring = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";
const smooth = "cubic-bezier(0.4, 0, 0.2, 1)";
const f = { fontFamily: "var(--font-body)" };

const t = {
  displayMd: {
    ...f,
    fontSize: 36,
    fontWeight: 900,
    lineHeight: "40px",
    textTransform: "uppercase",
    letterSpacing: "-0.5px",
  },
  headlineSm: { ...f, fontSize: 24, fontWeight: 600, lineHeight: "32px" },
  titleMd: { ...f, fontSize: 16, fontWeight: 500, lineHeight: "24px" },
  bodySm: { ...f, fontSize: 12, fontWeight: 400, lineHeight: "16px" },
  labelLg: { ...f, fontSize: 14, fontWeight: 600, lineHeight: "20px" },
  labelSm: {
    ...f,
    fontSize: 11,
    fontWeight: 700,
    lineHeight: "16px",
    letterSpacing: "0.5px",
    textTransform: "uppercase",
  },
};

// ─── Reusable M3 UI Components ────────────────────────────────────────────────
const Card = ({ children, style = {} }) => (
  <div
    style={{
      backgroundColor: "var(--color-surface)",
      border: "1px solid var(--color-border)",
      borderRadius: 24,
      boxShadow: "0 4px 16px rgba(0,0,0,0.05)",
      display: "flex",
      flexDirection: "column",
      ...style,
    }}
  >
    {children}
  </div>
);

const ActionBtn = ({
  onClick,
  children,
  variant = "surface",
  disabled = false,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  let bg = "var(--color-surface)";
  let border = "1px solid var(--color-border)";
  let textCol = "var(--color-text)";

  if (variant === "primary") {
    bg = "var(--color-button-primary)";
    border = "1px solid transparent";
    textCol = "var(--color-bg)";
  } else if (variant === "danger") {
    bg = "rgba(239, 68, 68, 0.1)";
    border = "1px solid rgba(239, 68, 68, 0.5)";
    textCol = "#ef4444";
  }

  if (isHovered && !disabled) {
    if (variant === "surface") {
      bg = "var(--color-surface-hover)";
      textCol = "var(--color-accent)";
      border = "1px solid var(--color-accent)";
    } else if (variant === "danger") bg = "rgba(239, 68, 68, 0.2)";
    else if (variant === "primary") bg = "var(--color-button-primary-hover)";
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsPressed(false);
      }}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      style={{
        padding: "10px 20px",
        borderRadius: 100,
        backgroundColor: bg,
        border,
        color: textCol,
        cursor: disabled ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        gap: 8,
        opacity: disabled ? 0.5 : 1,
        transform: isPressed && !disabled ? "scale(0.96)" : "scale(1)",
        transition: `all 0.2s ${smooth}`,
        ...t.labelLg,
      }}
    >
      {children}
    </button>
  );
};

const MetricCard = ({ icon, label, value, color, mono, delay = "0s" }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        padding: "20px",
        borderRadius: 20,
        display: "flex",
        alignItems: "center",
        gap: 16,
        boxShadow: "0 4px 16px rgba(0,0,0,0.02)",
        opacity: mounted ? 1 : 0,
        transform: mounted ? "translateY(0)" : "translateY(20px)",
        transition: `all 0.5s ${spring} ${delay}`,
      }}
    >
      <div
        style={{
          padding: "14px",
          borderRadius: 14,
          backgroundColor: "var(--color-bg)",
          border: "1px solid var(--color-border)",
          color,
          display: "flex",
        }}
      >
        {icon}
      </div>
      <div>
        <p
          style={{ ...t.labelSm, color: "var(--color-muted)", marginBottom: 4 }}
        >
          {label}
        </p>
        <p
          style={{
            ...t.headlineSm,
            color: "var(--color-text)",
            fontFamily: mono ? "monospace" : f.fontFamily,
          }}
        >
          {value}
        </p>
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const LiveOperations = () => {
  const navigate = useNavigate();
  const socketRef = useRef(null);
  const [mounted, setMounted] = useState(false);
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

  useEffect(() => setMounted(true), []);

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

  const currentWorkstations = useMemo(() => {
    const uniqueStations = new Map();
    machineHistory.forEach((log) => {
      if (!uniqueStations.has(log.stationId))
        uniqueStations.set(log.stationId, log);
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

  return (
    // 100vh height lock. Overflow hidden forces scroll onto the flex children.
    <div
      style={{
        height: "100vh",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--color-bg)",
        padding: "24px 32px",
        boxSizing: "border-box",
        ...f,
      }}
    >
      {/* ROW 1: HEADER & ACTIONS (Fixed Height) */}
      <div
        style={{
          flexShrink: 0,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: 24,
          opacity: mounted ? 1 : 0,
          transform: mounted ? "translateY(0)" : "translateY(-20px)",
          transition: `all 0.6s ${spring}`,
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 6,
            }}
          >
            <span
              style={{
                padding: "4px 12px",
                borderRadius: 100,
                ...t.labelSm,
                border:
                  currentEvent.status === "active"
                    ? "1px solid rgba(239, 68, 68, 0.5)"
                    : "1px solid var(--color-border)",
                backgroundColor:
                  currentEvent.status === "active"
                    ? "rgba(239, 68, 68, 0.1)"
                    : "var(--color-surface)",
                color:
                  currentEvent.status === "active"
                    ? "#ef4444"
                    : "var(--color-muted)",
                animation:
                  currentEvent.status === "active"
                    ? "pulse 2s infinite"
                    : "none",
              }}
            >
              {currentEvent.status === "active"
                ? "Live Operations"
                : "System Standby"}
            </span>
            <p style={{ ...t.labelSm, color: "var(--color-muted)" }}>
              {currentEvent.date || "NO DATE"}
            </p>
          </div>
          <h1 style={{ ...t.displayMd, color: "var(--color-text)" }}>
            {currentEvent.name || "AWAITING INITIALIZATION"}
          </h1>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <ActionBtn onClick={() => navigate("/admin/hub")}>
            <ShieldCheck size={16} /> System Hub
          </ActionBtn>
          {currentEvent.status === "waiting" && (
            <ActionBtn onClick={handleStartEvent} variant="primary">
              <Play size={16} fill="currentColor" /> Launch
            </ActionBtn>
          )}
          {currentEvent.status === "active" && (
            <ActionBtn
              onClick={handleEndEvent}
              disabled={endingEvent}
              variant="danger"
            >
              <Power size={16} /> End Event
            </ActionBtn>
          )}
        </div>
      </div>

      {/* ROW 2: 4 DASHBOARD METRICS (Fixed Height) */}
      <div
        style={{
          flexShrink: 0,
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 24,
          marginBottom: 24,
        }}
      >
        <MetricCard
          icon={<Users size={24} />}
          label="Current Attendees"
          value={stats.attendees}
          color="#3b82f6"
          delay="0s"
        />
        <MetricCard
          icon={<Activity size={24} />}
          label="Completion Rate"
          value={`${stats.percentQuota}%`}
          color="#22c55e"
          delay="0.1s"
        />
        <MetricCard
          icon={<UserCheck size={24} />}
          label="Authorized Claims"
          value={stats.proxies}
          color="#f59e0b"
          delay="0.2s"
        />
        <MetricCard
          icon={<Clock size={24} />}
          label="Event Uptime"
          value={stats.uptime || "—"}
          color="var(--color-text)"
          mono
          delay="0.3s"
        />
      </div>

      {/* ROW 3: 70/30 SPLIT (Flex 1 fills remaining space, minHeight 0 allows children to scroll) */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          gap: 24,
          opacity: mounted ? 1 : 0,
          transform: mounted ? "translateY(0)" : "translateY(30px)",
          transition: `all 0.7s ${spring} 0.4s`,
        }}
      >
        {/* 70% - Live Attendance Feed */}
        <Card style={{ flex: 7, padding: 0, overflow: "hidden" }}>
          {/* LiveRegistrationTable handles its own internal height/scroll! */}
          <LiveRegistrationTable registrations={registrations} />
        </Card>

        {/* 30% - Active Workstations */}
        <Card style={{ flex: 3, padding: 0, overflow: "hidden" }}>
          <div
            style={{
              padding: "16px 20px",
              borderBottom: "1px solid var(--color-border)",
              backgroundColor: "var(--color-bg)",
              flexShrink: 0,
            }}
          >
            <h3 style={{ ...t.labelSm, color: "var(--color-text)" }}>
              Active Workstations
            </h3>
          </div>
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: 20,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            {currentWorkstations.length === 0 ? (
              <p
                style={{
                  ...t.bodySm,
                  color: "var(--color-muted)",
                  textAlign: "center",
                  marginTop: 40,
                }}
              >
                No terminals connected.
              </p>
            ) : (
              currentWorkstations.map((m, idx) => {
                const isConnected = m.action === "connected";
                return (
                  <div
                    key={idx}
                    style={{
                      padding: 16,
                      backgroundColor: "var(--color-bg)",
                      border: "1px solid var(--color-border)",
                      borderRadius: 16,
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      transition: `transform 0.3s ${spring}`,
                    }}
                  >
                    <div
                      style={{
                        padding: 8,
                        borderRadius: 10,
                        backgroundColor: isConnected
                          ? "rgba(34, 197, 94, 0.1)"
                          : "rgba(239, 68, 68, 0.1)",
                        color: isConnected ? "#22c55e" : "#ef4444",
                      }}
                    >
                      {isConnected ? (
                        <MonitorSmartphone size={20} />
                      ) : (
                        <MonitorOff size={20} />
                      )}
                    </div>
                    <div style={{ flex: 1, overflow: "hidden" }}>
                      <p
                        style={{
                          ...t.titleMd,
                          color: "var(--color-text)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {m.stationId}
                      </p>
                      <p
                        style={{
                          ...t.bodySm,
                          color: "var(--color-muted)",
                          fontFamily: "monospace",
                        }}
                      >
                        {m.ip} • {m.nickname || "Unknown"}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default LiveOperations;
