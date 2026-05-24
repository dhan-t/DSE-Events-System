import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useElectronDragRegionFix } from "../hooks/useElectronDragRegionFix";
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
  Play,
  Power,
  MonitorSmartphone,
  MonitorOff,
  Lock,
  Unlock,
  UserPlus,
  X,
} from "lucide-react";
import { SERVER_URL, SOCKET_URL } from "../config/server";
import LiveRegistrationTable from "../components/admin/LiveRegistrationTable";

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
    tracking: "tight",
  },
  headlineSm: { ...f, fontSize: 24, fontWeight: 600, lineHeight: "32px" },
  titleLg: { ...f, fontSize: 20, fontWeight: 600, lineHeight: "28px" },
  titleMd: { ...f, fontSize: 16, fontWeight: 500, lineHeight: "24px" },
  bodyMd: { ...f, fontSize: 14, fontWeight: 400, lineHeight: "20px" },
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

// ─── Reusable UI Components ───────────────────────────────────────────────────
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

const ModalOverlay = ({ children, onClose, isOpen = true }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isClosing = !isOpen && mounted;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(4px)",
        opacity: mounted && isOpen ? 1 : 0,
        transition: "opacity 0.3s ease",
        pointerEvents: isClosing ? "none" : "auto",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          padding: 24,
          transform:
            mounted && isOpen
              ? "scale(1) translateY(0)"
              : "scale(0.95) translateY(20px)",
          transition: `all 0.5s ${spring}`,
          pointerEvents: isClosing ? "none" : "auto",
        }}
      >
        {children}
      </div>
    </div>
  );
};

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
  } else if (variant === "success") {
    bg = "rgba(34, 197, 94, 0.1)";
    border = "1px solid rgba(34, 197, 94, 0.5)";
    textCol = "#22c55e";
  } else if (variant === "warning") {
    bg = "rgba(245, 158, 11, 0.1)";
    border = "1px solid rgba(245, 158, 11, 0.5)";
    textCol = "#f59e0b";
  }

  if (isHovered && !disabled) {
    if (variant === "surface") {
      bg = "var(--color-surface-hover)";
      textCol = "var(--color-accent)";
      border = "1px solid var(--color-accent)";
    } else if (variant === "danger") bg = "rgba(239, 68, 68, 0.2)";
    else if (variant === "success") bg = "rgba(34, 197, 94, 0.2)";
    else if (variant === "warning") bg = "rgba(245, 158, 11, 0.2)";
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

const MetricCard = ({ icon, label, value, color, mono, progress }) => (
  <div
    style={{
      backgroundColor: "var(--color-surface)",
      border: "1px solid var(--color-border)",
      padding: "20px",
      borderRadius: 20,
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      gap: 8,
      boxShadow: "0 4px 16px rgba(0,0,0,0.02)",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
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
    {progress !== undefined && (
      <div
        style={{
          width: "100%",
          height: 6,
          backgroundColor: "var(--color-bg)",
          borderRadius: 3,
          marginTop: 4,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${Math.min(progress, 100)}%`,
            height: "100%",
            backgroundColor: color,
            transition: "width 1s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        />
      </div>
    )}
  </div>
);

// ─── Main Event Dashboard Component ───────────────────────────────────────────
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

  const [isFrozen, setIsFrozen] = useState(false);
  const [isBypassModalOpen, setIsBypassModalOpen] = useState(false);
  const [bypassSearchId, setBypassSearchId] = useState("");
  const [bypassLoading, setBypassLoading] = useState(false);

  useElectronDragRegionFix([]);

  useEffect(() => {
    if (!localStorage.getItem("adminUser")) navigate("/admin");
    socketRef.current = io(SOCKET_URL);

    fetch(`${SERVER_URL}/api/admin/current-state`)
      .then((res) => res.json())
      .then((data) => {
        setCurrentEvent({
          name: data?.eventName || data?.name || "No Event Loaded",
          date: data?.eventDate || data?.date || "",
          status: data?.eventStatus || data?.status || "empty",
        });
        setIsFrozen(data.isFrozen || false);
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

  const handleToggleFreeze = async () => {
    try {
      const newState = !isFrozen;
      const res = await fetch(`${SERVER_URL}/api/admin/toggle-freeze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFrozen: newState }),
      });
      if (res.ok) setIsFrozen(newState);
    } catch (err) {
      alert("Failed to toggle system lock.");
    }
  };

  const handleAdminBypassSubmit = async () => {
    if (!bypassSearchId.trim()) return alert("Enter an ID or ClientID first.");
    setBypassLoading(true);

    try {
      const searchRes = await fetch(
        `${SERVER_URL}/api/guests/search?q=${bypassSearchId}`,
      );
      const searchData = await searchRes.json();

      if (searchData.length === 0) {
        alert("No guest found with that ID in the Masterlist.");
        setBypassLoading(false);
        return;
      }

      const targetGuest = searchData[0];

      const regRes = await fetch(`${SERVER_URL}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: targetGuest.clientId,
          isProxy: false,
          representativeName: "",
          photo: null,
          signature: null,
          stationId: "ADMIN_PANEL",
          isAdminBypass: true,
        }),
      });

      if (!regRes.ok) {
        const err = await regRes.json();
        alert(err.error || "Failed to bypass register.");
      } else {
        setIsBypassModalOpen(false);
        setBypassSearchId("");
      }
    } catch (err) {
      alert("Network error processing bypass.");
    } finally {
      setBypassLoading(false);
    }
  };

  const handleRemoveRegistrations = async (selectedIds) => {
    const idsArray = Array.isArray(selectedIds) ? selectedIds : [selectedIds];
    if (
      !window.confirm(
        `Are you sure you want to remove ${idsArray.length} registration(s)?`,
      )
    )
      return false;

    try {
      const res = await fetch(`${SERVER_URL}/api/admin/remove-registrations`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: idsArray }),
      });

      if (res.ok) {
        setRegistrations((prev) =>
          prev.filter((reg) => !idsArray.includes(reg.clientId)),
        );
        return true;
      } else {
        alert((await res.json()).error || "Failed to remove registrations.");
        return false;
      }
    } catch (err) {
      alert("Failed to remove registrations.");
      return false;
    }
  };

  const handleOpenFolder = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/open-folder`, {
        method: "POST",
      });
      if (!res.ok) alert((await res.json()).error || "Failed to open folder.");
    } catch (err) {
      alert("Network error. Could not contact server.");
    }
  };

  // FULLY RESTORED: EXPORT EXCEL
  const handleExportExcel = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/export/xlsx`);

      if (!res.ok) {
        return alert("Failed to export Excel file.");
      }

      const disposition = res.headers.get("Content-Disposition");
      let filename = "Attendance.xlsx";

      if (disposition && disposition.includes("filename=")) {
        filename = disposition.split("filename=")[1].replace(/["']/g, "");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);

      document.body.appendChild(link);
      link.click();

      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Network error. Could not export Excel file.");
    }
  };

  // FULLY RESTORED: GENERATE PDF
  const handleGeneratePDF = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/generate-report`, {
        method: "POST",
      });

      if (!res.ok) {
        const errorData = await res.json();
        return alert(errorData.error || "Failed to generate report.");
      }

      const disposition = res.headers.get("Content-Disposition");
      let filename = "Event_Report.pdf";

      if (disposition && disposition.includes("filename=")) {
        filename = disposition.split("filename=")[1].replace(/["']/g, "");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);

      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Network error. Could not generate PDF report.");
    }
  };

  // FULLY RESTORED: RERUN EVENT
  const handleRerunEvent = async () => {
    const allowNew = window.confirm(
      "Allow NEW registrations during this rerun? (OK = Yes, Cancel = No)",
    );
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/rerun-old-event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: currentEvent.name,
          allowNewRegistrations: allowNew,
        }),
      });
      if (res.ok) setCurrentEvent((prev) => ({ ...prev, status: "active" }));
      else alert((await res.json()).error || "Failed to reactivate the event.");
    } catch (err) {
      alert("Server connection failed.");
    }
  };

  const handleBackToDashboard = () => {
    if (socketRef.current) socketRef.current.disconnect();
    navigate("/admin/dashboard");
  };

  return (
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
      {/* ROW 1: HEADER & ACTIONS */}
      <div
        style={{
          flexShrink: 0,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: 24,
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
              {currentEvent.status === "active" ? "Event Online" : "Offline"}
            </span>

            {currentEvent.status === "active" && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  backgroundColor: "var(--color-surface)",
                  padding: "4px 12px",
                  borderRadius: 100,
                  border: "1px solid var(--color-border)",
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    backgroundColor: "#22c55e",
                    animation: "pulse 2s infinite",
                  }}
                />
                <span style={{ ...t.labelSm, color: "var(--color-text)" }}>
                  {
                    currentWorkstations.filter((w) => w.action === "connected")
                      .length
                  }{" "}
                  Terminals Connected
                </span>
              </div>
            )}

            <p style={{ ...t.labelSm, color: "var(--color-muted)" }}>
              {currentEvent.date || "NO DATE"}
            </p>
          </div>
          <h1 style={{ ...t.displayMd, color: "var(--color-text)" }}>
            {currentEvent.name || "Loading Event..."}
          </h1>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          {currentEvent.status === "active" && (
            <ActionBtn
              onClick={() => setIsBypassModalOpen(true)}
              variant="surface"
            >
              <UserPlus size={16} /> Manual Entry
            </ActionBtn>
          )}

          <ActionBtn onClick={handleExportExcel}>
            <Sheet size={16} /> Attendance Sheet
          </ActionBtn>
          <ActionBtn onClick={handleGeneratePDF}>
            <FileText size={16} /> Generate Report
          </ActionBtn>
          <ActionBtn onClick={handleOpenFolder}>
            <FolderOpen size={16} /> Open File Explorer
          </ActionBtn>

          {currentEvent.status === "waiting" && (
            <ActionBtn onClick={handleStartEvent} variant="primary">
              <Play size={16} fill="currentColor" /> Launch
            </ActionBtn>
          )}

          {currentEvent.status === "active" && (
            <>
              <ActionBtn
                onClick={handleToggleFreeze}
                variant={isFrozen ? "warning" : "surface"}
              >
                {isFrozen ? <Lock size={16} /> : <Unlock size={16} />}
                {isFrozen ? "Unlock System" : "Lock System"}
              </ActionBtn>

              <ActionBtn
                onClick={handleEndEvent}
                disabled={endingEvent}
                variant="danger"
              >
                <Power size={16} /> End Event
              </ActionBtn>
            </>
          )}

          {currentEvent.status === "ended" && (
            <>
              <ActionBtn onClick={handleRerunEvent} variant="success">
                <RotateCcw size={16} /> Reactivate
              </ActionBtn>
              <ActionBtn onClick={handleBackToDashboard}>
                <ArrowLeft size={16} /> Dashboard
              </ActionBtn>
            </>
          )}
        </div>
      </div>

      {/* ROW 2: 4 DASHBOARD METRICS */}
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
        />
        <MetricCard
          icon={<Activity size={24} />}
          label="Completion Rate"
          value={`${stats.percentQuota}%`}
          color="#22c55e"
          progress={stats.percentQuota}
        />
        <MetricCard
          icon={<UserCheck size={24} />}
          label="Authorized Claims"
          value={stats.proxies}
          color="#f59e0b"
        />
        <MetricCard
          icon={<Clock size={24} />}
          label="Event Uptime"
          value={stats.uptime || "—"}
          color="var(--color-text)"
          mono
        />
      </div>

      {/* ROW 3: 70/30 SPLIT */}
      <div style={{ flex: 1, minHeight: 0, display: "flex", gap: 24 }}>
        <Card
          style={{
            flex: 7,
            padding: 0,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <LiveRegistrationTable
            registrations={registrations}
            onRemove={handleRemoveRegistrations}
          />
        </Card>

        <Card
          style={{
            flex: 3,
            padding: 0,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              padding: "16px 20px",
              borderBottom: "1px solid var(--color-border)",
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

      {/* Admin Bypass Modal */}
      {isBypassModalOpen && (
        <ModalOverlay
          isOpen={isBypassModalOpen}
          onClose={() => setIsBypassModalOpen(false)}
        >
          <Card style={{ padding: 32 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <h2 style={{ ...t.titleLg, color: "var(--color-text)" }}>
                Manual Entry
              </h2>
              <button
                onClick={() => setIsBypassModalOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--color-muted)",
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                <X size={20} />
              </button>
            </div>

            <p
              style={{
                ...t.bodyMd,
                color: "var(--color-muted)",
                marginBottom: 24,
              }}
            >
              Register a guest without requiring a photo or signature. Used for
              hardware failures or VIP bypass.
            </p>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 16,
                marginBottom: 24,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "14px 16px",
                  borderRadius: 16,
                  backgroundColor: "var(--color-bg)",
                  border: "1.5px solid var(--color-border)",
                }}
              >
                <input
                  type="text"
                  value={bypassSearchId}
                  onChange={(e) => setBypassSearchId(e.target.value)}
                  placeholder="Enter BSP ID or Client Name"
                  autoFocus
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
            </div>

            <ActionBtn
              onClick={handleAdminBypassSubmit}
              disabled={bypassLoading}
              variant="primary"
              style={{ width: "100%" }}
            >
              {bypassLoading ? "Processing..." : "Force Register Guest"}
            </ActionBtn>
          </Card>
        </ModalOverlay>
      )}
    </div>
  );
};

export default EventDashboard;
