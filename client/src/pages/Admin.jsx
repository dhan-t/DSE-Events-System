import React, { useState, useEffect, useRef } from "react";
import { useElectronDragRegionFix } from "../hooks/useElectronDragRegionFix";
import {
  Users,
  Target,
  UserCheck,
  Activity,
  Monitor,
  CheckCircle2,
  FileText,
  Power,
  AlertTriangle,
  Upload,
  Plus,
  Play,
  Trash2,
  FileSpreadsheet,
  Loader2,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import io from "socket.io-client";
import { SERVER_URL, SOCKET_URL } from "../config/server";

// ─── Animation & Font Config ──────────────────────────────────────────────────
const spring = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";
const smooth = "cubic-bezier(0.4, 0, 0.2, 1)";
const f = { fontFamily: "var(--font-body, 'Roboto', sans-serif)" };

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
  titleLg: { ...f, fontSize: 20, fontWeight: 600, lineHeight: "28px" },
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
const Card = ({ children, style = {}, padding = "32px" }) => (
  <div
    style={{
      backgroundColor: "var(--color-surface)",
      border: "1px solid var(--color-border)",
      borderRadius: 24,
      padding,
      boxShadow: "0 4px 16px rgba(0,0,0,0.05)",
      display: "flex",
      flexDirection: "column",
      ...style,
    }}
  >
    {children}
  </div>
);

const MetricCard = ({ icon: Icon, label, value, delay = "0s" }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        padding: "24px",
        borderRadius: 24,
        display: "flex",
        alignItems: "center",
        gap: 20,
        boxShadow: "0 4px 16px rgba(0,0,0,0.02)",
        opacity: mounted ? 1 : 0,
        transform: mounted ? "translateY(0)" : "translateY(20px)",
        transition: `all 0.5s ${spring} ${delay}`,
      }}
    >
      <div
        style={{
          padding: "16px",
          borderRadius: 16,
          backgroundColor: "var(--color-bg)",
          border: "1px solid var(--color-border)",
          color: "var(--color-accent)",
          display: "flex",
        }}
      >
        <Icon size={28} />
      </div>
      <div>
        <p
          style={{ ...t.labelSm, color: "var(--color-muted)", marginBottom: 4 }}
        >
          {label}
        </p>
        <p style={{ ...t.headlineSm, color: "var(--color-text)" }}>{value}</p>
      </div>
    </div>
  );
};

const FilledBtn = ({
  onClick,
  children,
  disabled = false,
  loading = false,
  variant = "primary",
  style = {},
}) => {
  const [isPressed, setIsPressed] = useState(false);
  let bg =
    variant === "primary"
      ? "var(--color-accent)"
      : variant === "danger"
        ? "#ef4444"
        : "var(--color-surface)";
  let color = variant === "surface" ? "var(--color-text)" : "var(--color-bg)";
  let border = variant === "surface" ? "1px solid var(--color-border)" : "none";

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      onMouseDown={() => !disabled && setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      style={{
        width: "100%",
        padding: "16px 24px",
        borderRadius: 16,
        border,
        backgroundColor: disabled || loading ? "var(--color-border)" : bg,
        color: disabled || loading ? "var(--color-muted)" : color,
        cursor: disabled || loading ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        transform: isPressed ? "scale(0.98)" : "scale(1)",
        boxShadow:
          disabled || variant === "surface"
            ? "none"
            : "0 8px 24px rgba(0,0,0,0.15)",
        transition: `all 0.3s ${spring}`,
        ...t.labelLg,
        ...style,
      }}
    >
      {loading ? <Loader2 size={20} className="animate-spin" /> : children}
    </button>
  );
};

const ActionBtn = ({ icon: Icon, label, onClick, variant = "surface" }) => {
  const [isHovered, setIsHovered] = useState(false);

  let hoverBg =
    variant === "danger" ? "rgba(239,68,68,0.1)" : "var(--color-surface-hover)";
  let hoverColor = variant === "danger" ? "#ef4444" : "var(--color-accent)";
  let hoverBorder = variant === "danger" ? "#ef4444" : "var(--color-accent)";

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "16px 20px",
        backgroundColor: isHovered ? hoverBg : "var(--color-bg)",
        border: `1px solid ${isHovered ? hoverBorder : "var(--color-border)"}`,
        color: isHovered ? hoverColor : "var(--color-text)",
        borderRadius: 16,
        cursor: "pointer",
        transition: `all 0.3s ${spring}`,
        ...t.labelLg,
      }}
    >
      <Icon size={18} /> {label}
    </button>
  );
};

const M3Input = ({ label, value, onChange, placeholder, type = "text" }) => {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
      <label
        style={{ ...t.labelSm, color: "var(--color-muted)", marginLeft: 4 }}
      >
        {label}
      </label>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "14px 16px",
          borderRadius: 16,
          backgroundColor: "var(--color-bg)",
          border: `1.5px solid ${focused ? "var(--color-accent)" : "var(--color-border)"}`,
          transition: `all 0.3s ${spring}`,
        }}
      >
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required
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
    </div>
  );
};

const FileUploadZone = ({ file, setFile }) => {
  const [isHovered, setIsHovered] = useState(false);
  return (
    <div
      style={{ position: "relative", width: "100%" }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <input
        type="file"
        accept=".xlsx, .xls"
        required
        onChange={(e) => setFile(e.target.files[0])}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0,
          cursor: "pointer",
          zIndex: 10,
        }}
      />
      <div
        style={{
          padding: "40px 24px",
          borderRadius: 20,
          border: `2px dashed ${file ? "var(--color-accent)" : isHovered ? "var(--color-muted)" : "var(--color-border)"}`,
          backgroundColor: file
            ? "rgba(var(--color-accent-rgb, 0,0,0), 0.05)"
            : "var(--color-bg)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          transform: isHovered && !file ? "scale(1.02)" : "scale(1)",
          transition: `all 0.4s ${spring}`,
        }}
      >
        {file ? (
          <>
            <div style={{ color: "#22c55e", transform: "scale(1.2)" }}>
              <FileSpreadsheet size={40} />
            </div>
            <div style={{ textAlign: "center" }}>
              <p style={{ ...t.titleMd, color: "var(--color-text)" }}>
                {file.name}
              </p>
              <p style={{ ...t.labelSm, color: "#22c55e", marginTop: 4 }}>
                Database Ready
              </p>
            </div>
          </>
        ) : (
          <>
            <UploadCloud
              size={40}
              style={{
                color: isHovered ? "var(--color-accent)" : "var(--color-muted)",
                transform: isHovered ? "translateY(-4px)" : "translateY(0)",
                transition: `all 0.4s ${spring}`,
              }}
            />
            <div style={{ textAlign: "center" }}>
              <p style={{ ...t.titleMd, color: "var(--color-text)" }}>
                Drop Masterlist (.xlsx) here
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const ModalOverlay = ({ children, isOpen = true, onClose }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // When modal closes, ensure pointer-events is disabled during transition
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
        padding: 24,
        // CRITICAL: Disable pointer events when closing to prevent blocking content
        pointerEvents: isClosing ? "none" : "auto",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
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

// ─── Main Component ───────────────────────────────────────────────────────────
const AdminPage = () => {
  // --- 1. STATE MANAGEMENT ---
  const [isSyncing, setIsSyncing] = useState(true);
  const [eventSettings, setEventSettings] = useState({
    eventName: "",
    eventDate: "",
    eventStatus: "empty",
  });
  const [stats, setStats] = useState({
    attendees: 0,
    percentQuota: 0,
    proxies: 0,
    uptime: "00:00:00",
  });
  const [attendees, setAttendees] = useState([]);
  const [machines, setMachines] = useState([]);
  const [machineHistory, setMachineHistory] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [showEndModal, setShowEndModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [formName, setFormName] = useState("");
  const [formDate, setFormDate] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const socketRef = useRef(null);

  // CRITICAL FIX: Force Electron drag-region recalculation after component mount
  useElectronDragRegionFix([]);

  useEffect(() => {
    setMounted(true);
  }, []);
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setFormDate(today);
  }, []);

  // --- 2. MOUNT SYNC ---
  useEffect(() => {
    const performMountSync = async () => {
      try {
        socketRef.current = io(SOCKET_URL, {
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 5,
        });

        socketRef.current.on("new_registration", (newUser) =>
          setAttendees((prev) => [newUser, ...prev]),
        );
        socketRef.current.on("update_machines", (data) => setMachines(data));
        socketRef.current.on("status_change", (data) => {
          setEventSettings((prev) => ({ ...prev, eventStatus: data.status }));
          if (data.status === "empty") {
            setAttendees([]);
            setChartData([]);
          }
        });

        socketRef.current.on("connect", () =>
          socketRef.current.emit("get_active_machines"),
        );

        const res = await fetch(`${SERVER_URL}/api/admin/current-state`);
        const data = await res.json();

        setEventSettings({
          eventName: data.eventName || "",
          eventDate: data.eventDate || "",
          eventStatus: data.eventStatus || "empty",
        });
        setMachines(data.activeMachines || []);

        const historyRes = await fetch(
          `${SERVER_URL}/api/admin/machine-history`,
        );
        if (historyRes.ok) setMachineHistory(await historyRes.json());

        if (data.eventStatus !== "empty") {
          const regRes = await fetch(`${SERVER_URL}/api/admin/registrations`);
          const regData = await regRes.json();
          setAttendees(regData.filter((g) => g.attended === 1).reverse());
        }
      } catch (err) {
        console.error("❌ Mount Sync Failed:", err);
      } finally {
        setIsSyncing(false);
      }
    };
    performMountSync();

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, []);

  useEffect(() => {
    if (
      eventSettings.eventStatus === "active" ||
      eventSettings.eventStatus === "ended"
    ) {
      const interval = setInterval(async () => {
        const res = await fetch(`${SERVER_URL}/api/admin/stats`);
        setStats(await res.json());
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [eventSettings.eventStatus]);

  // --- 3. ACTIONS ---
  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!selectedFile || !formName || !formDate)
      return alert("Please fill all fields and select a file.");
    setIsLoading(true);
    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("eventName", formName);
    formData.append("eventDate", formDate);

    try {
      const res = await fetch(`${SERVER_URL}/api/admin/upload-masterlist`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        const stateRes = await fetch(
          "http://localhost:5000/api/admin/current-state",
        );
        const stateData = await stateRes.json();
        setEventSettings({
          eventName: stateData.eventName || formName,
          eventDate: stateData.eventDate || formDate,
          eventStatus: stateData.eventStatus || "waiting",
        });
        setMachines(stateData.activeMachines || []);
        setFormName("");
        setFormDate("");
        setSelectedFile(null);
      }
    } catch (err) {
      alert("Failed to initialize event.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartEvent = async () => {
    try {
      const response = await fetch(`${SERVER_URL}/api/admin/start-event`, {
        method: "POST",
      });
      if (!response.ok) throw new Error("Failed to start event");
      const pollTimeout = setTimeout(async () => {
        const res = await fetch(`${SERVER_URL}/api/admin/current-state`);
        const data = await res.json();
        if (data.eventStatus === "active") {
          setEventSettings((prev) => ({
            ...prev,
            eventStatus: "active",
            eventName: data.eventName || prev.eventName,
            eventDate: data.eventDate || prev.eventDate,
          }));
          setMachines(data.activeMachines || []);
        }
      }, 2000);
      return () => clearTimeout(pollTimeout);
    } catch (err) {
      alert("Failed to start event. Check console for details.");
    }
  };

  const handleEndEvent = async () => {
    try {
      const response = await fetch(`${SERVER_URL}/api/admin/end-event`, {
        method: "POST",
      });
      if (!response.ok) throw new Error("Failed to end event");
      setShowEndModal(false);
    } catch (err) {
      alert("Failed to end event.");
    }
  };

  const handleGenerateReport = async () => {
    try {
      const response = await fetch(`${SERVER_URL}/api/admin/generate-report`, {
        method: "POST",
      });
      if (!response.ok) throw new Error("Report generation failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${eventSettings.eventName}_Report_${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Failed to generate report.");
    }
  };

  const handleResetSystem = async () => {
    if (
      window.confirm(
        "Ready for a new event? The current event will be archived, and you can upload a new masterlist.",
      )
    ) {
      await fetch(`${SERVER_URL}/api/admin/reset-system`, { method: "POST" });
      setEventSettings({ eventName: "", eventDate: "", eventStatus: "empty" });
      setFormName("");
      setFormDate("");
      setSelectedFile(null);
    }
  };

  // --- 4. RENDER LOGIC ---

  if (isSyncing) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "var(--color-bg)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          ...f,
        }}
      >
        <Loader2
          className="animate-spin"
          size={48}
          style={{ color: "var(--color-muted)", marginBottom: 16 }}
        />
        <p style={{ ...t.labelSm, color: "var(--color-muted)" }}>
          Syncing with Server...
        </p>
      </div>
    );
  }

  // B. ONBOARDING VIEW (Empty)
  if (eventSettings.eventStatus === "empty") {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "var(--color-bg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          ...f,
        }}
      >
        <Card maxWidth={640}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <div
              style={{
                width: 80,
                height: 80,
                backgroundColor: "var(--color-surface-hover)",
                borderRadius: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 24px",
                color: "var(--color-accent)",
              }}
            >
              <Plus size={40} />
            </div>
            <h1 style={{ ...t.displayMd, color: "var(--color-text)" }}>
              Create New Event
            </h1>
            <p
              style={{ ...t.bodyLg, color: "var(--color-muted)", marginTop: 8 }}
            >
              Initialize the system by uploading your masterlist.
            </p>
          </div>
          <form
            onSubmit={handleCreateEvent}
            style={{ display: "flex", flexDirection: "column", gap: 24 }}
          >
            <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
              <M3Input
                label="Event Name"
                placeholder="e.g. General Assembly 2026"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
              />
              <M3Input
                label="Event Date"
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
              />
            </div>
            <FileUploadZone file={selectedFile} setFile={setSelectedFile} />
            <FilledBtn loading={isLoading}>
              {isLoading ? "Processing Masterlist..." : "Initialize Event"}
            </FilledBtn>
          </form>
        </Card>
      </div>
    );
  }

  // B+. WAITING VIEW (Machines registered, waiting for event start)
  if (eventSettings.eventStatus === "waiting") {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "var(--color-bg)",
          padding: 40,
          ...f,
          opacity: mounted ? 1 : 0,
          transition: `opacity 0.5s ease`,
        }}
      >
        <div
          style={{
            textAlign: "center",
            marginBottom: 48,
            transform: mounted ? "translateY(0)" : "translateY(-20px)",
            transition: `all 0.6s ${spring}`,
          }}
        >
          <h1
            style={{
              ...t.displayMd,
              color: "var(--color-text)",
              marginBottom: 8,
            }}
          >
            {eventSettings.eventName}
          </h1>
          <p
            style={{
              ...t.titleLg,
              color: "var(--color-muted)",
              marginBottom: 24,
            }}
          >
            {eventSettings.eventDate}
          </p>
          <span
            style={{
              padding: "8px 16px",
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-accent)",
              color: "var(--color-accent)",
              borderRadius: 100,
              ...t.labelSm,
            }}
          >
            ⏳ Waiting for Event Start
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
            gap: 32,
            maxWidth: 1200,
            margin: "0 auto",
          }}
        >
          <Card padding="32px">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 32,
              }}
            >
              <Monitor size={24} style={{ color: "var(--color-accent)" }} />
              <h2 style={{ ...t.headlineSm, color: "var(--color-text)" }}>
                Connected Machines
              </h2>
              <span
                style={{
                  marginLeft: "auto",
                  padding: "4px 12px",
                  backgroundColor: "var(--color-surface-hover)",
                  color: "var(--color-accent)",
                  borderRadius: 100,
                  ...t.labelSm,
                }}
              >
                {machines.length} Ready
              </span>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
                minHeight: 200,
              }}
            >
              {machines.length > 0 ? (
                machines.map((machine) => (
                  <div
                    key={machine.id}
                    style={{
                      padding: 16,
                      backgroundColor: "var(--color-bg)",
                      border: "1px solid var(--color-border)",
                      borderRadius: 16,
                    }}
                  >
                    <p style={{ ...t.titleMd, color: "var(--color-text)" }}>
                      {machine.stationId}
                    </p>
                    {machine.nickname && (
                      <p
                        style={{
                          ...t.bodySm,
                          color: "var(--color-muted)",
                          marginTop: 4,
                        }}
                      >
                        Owner: {machine.nickname}
                      </p>
                    )}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginTop: 8,
                      }}
                    >
                      <span
                        style={{
                          ...t.labelSm,
                          color: "var(--color-muted)",
                          fontFamily: "monospace",
                        }}
                      >
                        {machine.ip}
                      </span>
                      <span
                        style={{ ...t.labelSm, color: "var(--color-muted)" }}
                      >
                        {machine.connectedAt}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flex: 1,
                  }}
                >
                  <p style={{ ...t.bodyMd, color: "var(--color-muted)" }}>
                    Waiting for machines to connect...
                  </p>
                </div>
              )}
            </div>

            <div
              style={{
                marginTop: 32,
                paddingTop: 24,
                borderTop: "1px solid var(--color-border)",
              }}
            >
              <h3
                style={{
                  ...t.labelSm,
                  color: "var(--color-muted)",
                  marginBottom: 16,
                }}
              >
                Recent Machine History
              </h3>
              {machineHistory.length > 0 ? (
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                  {machineHistory.slice(0, 3).map((entry) => (
                    <div
                      key={entry.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "12px",
                        backgroundColor: "var(--color-bg)",
                        borderRadius: 12,
                      }}
                    >
                      <div>
                        <p style={{ ...t.labelLg, color: "var(--color-text)" }}>
                          {entry.stationId}
                        </p>
                        <p style={{ ...t.bodySm, color: "var(--color-muted)" }}>
                          {entry.action} •{" "}
                          {new Date(entry.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ ...t.bodySm, color: "var(--color-muted)" }}>
                  No history yet.
                </p>
              )}
            </div>
          </Card>

          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <Card padding="32px">
              <h3
                style={{
                  ...t.labelSm,
                  color: "var(--color-muted)",
                  marginBottom: 24,
                }}
              >
                Event Details
              </h3>
              <div
                style={{ display: "flex", flexDirection: "column", gap: 16 }}
              >
                <div
                  style={{
                    paddingBottom: 16,
                    borderBottom: "1px solid var(--color-border)",
                  }}
                >
                  <p
                    style={{
                      ...t.bodySm,
                      color: "var(--color-muted)",
                      marginBottom: 4,
                    }}
                  >
                    Event Name
                  </p>
                  <p style={{ ...t.titleLg, color: "var(--color-text)" }}>
                    {eventSettings.eventName}
                  </p>
                </div>
                <div
                  style={{
                    paddingBottom: 16,
                    borderBottom: "1px solid var(--color-border)",
                  }}
                >
                  <p
                    style={{
                      ...t.bodySm,
                      color: "var(--color-muted)",
                      marginBottom: 4,
                    }}
                  >
                    Event Date
                  </p>
                  <p style={{ ...t.titleLg, color: "var(--color-text)" }}>
                    {eventSettings.eventDate}
                  </p>
                </div>
                <div>
                  <p
                    style={{
                      ...t.bodySm,
                      color: "var(--color-muted)",
                      marginBottom: 4,
                    }}
                  >
                    Masterlist Loaded
                  </p>
                  <p
                    style={{ ...t.titleMd, color: "#22c55e", fontWeight: 700 }}
                  >
                    ✓ Ready
                  </p>
                </div>
              </div>
            </Card>

            <FilledBtn onClick={handleStartEvent}>
              <Play size={20} fill="currentColor" /> Start Event
            </FilledBtn>
            <FilledBtn onClick={handleResetSystem} variant="surface">
              <Trash2 size={18} /> Reset System
            </FilledBtn>
          </div>
        </div>
      </div>
    );
  }

  // C. MAIN DASHBOARD (Active or Ended)
  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "var(--color-bg)",
        padding: 40,
        ...f,
        opacity: mounted ? 1 : 0,
        transition: "opacity 0.5s ease",
      }}
    >
      {/* HEADER */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 40,
        }}
      >
        <div>
          <h1
            style={{
              ...t.displayMd,
              color: "var(--color-text)",
              marginBottom: 8,
            }}
          >
            {eventSettings.eventName}
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <p style={{ ...t.titleLg, color: "var(--color-muted)" }}>
              {eventSettings.eventDate}
            </p>
            <span
              style={{
                padding: "4px 12px",
                borderRadius: 100,
                ...t.labelSm,
                backgroundColor:
                  eventSettings.eventStatus === "active"
                    ? "rgba(34,197,94,0.1)"
                    : "var(--color-surface)",
                border:
                  eventSettings.eventStatus === "active"
                    ? "1px solid rgba(34,197,94,0.5)"
                    : "1px solid var(--color-border)",
                color:
                  eventSettings.eventStatus === "active"
                    ? "#22c55e"
                    : "var(--color-muted)",
                animation:
                  eventSettings.eventStatus === "active"
                    ? "pulse 2s infinite"
                    : "none",
              }}
            >
              {eventSettings.eventStatus} View
            </span>
          </div>
        </div>

        {eventSettings.eventStatus === "waiting" && (
          <FilledBtn onClick={handleStartEvent} style={{ width: "auto" }}>
            <Play size={20} fill="currentColor" /> Start Event
          </FilledBtn>
        )}
      </header>

      {/* METRICS */}
      {eventSettings.eventStatus !== "waiting" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 24,
            marginBottom: 32,
          }}
        >
          <MetricCard
            icon={Users}
            label="Current Attendees"
            value={stats.attendees}
            delay="0s"
          />
          <MetricCard
            icon={Target}
            label="Percent Till Quota"
            value={`${stats.percentQuota}%`}
            delay="0.1s"
          />
          <MetricCard
            icon={UserCheck}
            label="Representative Claims"
            value={stats.proxies}
            delay="0.2s"
          />
          <MetricCard
            icon={Activity}
            label="System Uptime"
            value={stats.uptime || "—"}
            delay="0.3s"
          />
        </div>
      )}

      {/* 3 COLUMN GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 32 }}>
        {/* LEFT COLUMN: Chart + Feed */}
        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          <Card padding="0">
            <div
              style={{
                padding: "20px 24px",
                borderBottom: "1px solid var(--color-border)",
                backgroundColor: "var(--color-bg)",
              }}
            >
              <h3 style={{ ...t.labelSm, color: "var(--color-muted)" }}>
                Registration Flow (Per Minute)
              </h3>
            </div>
            <div style={{ height: 280, padding: "24px 24px 24px 0" }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--color-border)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="time"
                    stroke="var(--color-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--color-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      color: "var(--color-text)",
                      borderRadius: 8,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="var(--color-accent)"
                    strokeWidth={3}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card padding="0" style={{ overflow: "hidden" }}>
            <div
              style={{
                padding: "20px 24px",
                borderBottom: "1px solid var(--color-border)",
                backgroundColor: "var(--color-bg)",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <h3 style={{ ...t.labelSm, color: "var(--color-muted)" }}>
                Live Attendance Feed
              </h3>
              <span
                style={{
                  ...t.bodySm,
                  color: "var(--color-muted)",
                  fontStyle: "italic",
                }}
              >
                {attendees.length} Records
              </span>
            </div>
            <div style={{ maxHeight: 400, overflowY: "auto" }}>
              <table
                style={{
                  width: "100%",
                  textAlign: "left",
                  borderCollapse: "collapse",
                }}
              >
                <thead
                  style={{
                    position: "sticky",
                    top: 0,
                    backgroundColor: "var(--color-surface)",
                    zIndex: 10,
                  }}
                >
                  <tr>
                    <th
                      style={{
                        padding: "16px 24px",
                        ...t.labelSm,
                        color: "var(--color-muted)",
                        borderBottom: "1px solid var(--color-border)",
                      }}
                    >
                      ClientID
                    </th>
                    <th
                      style={{
                        padding: "16px",
                        ...t.labelSm,
                        color: "var(--color-muted)",
                        borderBottom: "1px solid var(--color-border)",
                      }}
                    >
                      Name
                    </th>
                    <th
                      style={{
                        padding: "16px",
                        ...t.labelSm,
                        color: "var(--color-muted)",
                        borderBottom: "1px solid var(--color-border)",
                      }}
                    >
                      Dept
                    </th>
                    <th
                      style={{
                        padding: "16px",
                        ...t.labelSm,
                        color: "var(--color-muted)",
                        borderBottom: "1px solid var(--color-border)",
                      }}
                    >
                      Visuals
                    </th>
                    <th
                      style={{
                        padding: "16px 24px 16px 16px",
                        ...t.labelSm,
                        color: "var(--color-muted)",
                        borderBottom: "1px solid var(--color-border)",
                      }}
                    >
                      Time
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {attendees.map((guest, idx) => (
                    <tr
                      key={guest.clientId}
                      style={{
                        borderBottom:
                          idx === attendees.length - 1
                            ? "none"
                            : "1px solid var(--color-border)",
                        transition: "background-color 0.2s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.backgroundColor =
                          "var(--color-surface-hover)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.backgroundColor = "transparent")
                      }
                    >
                      <td
                        style={{
                          padding: "16px 24px",
                          ...t.bodySm,
                          fontFamily: "monospace",
                          color: "var(--color-muted)",
                        }}
                      >
                        {guest.clientId}
                      </td>
                      <td style={{ padding: "16px" }}>
                        <p style={{ ...t.titleMd, color: "var(--color-text)" }}>
                          {guest.name}
                        </p>
                        <p
                          style={{
                            ...t.labelSm,
                            color: "var(--color-accent)",
                            marginTop: 4,
                          }}
                        >
                          {guest.isAuthorizedClaim
                            ? `Via ${guest.representativeName}`
                            : "Self Claim"}
                        </p>
                      </td>
                      <td
                        style={{
                          padding: "16px",
                          ...t.bodySm,
                          color: "var(--color-text)",
                        }}
                      >
                        {guest.dept}
                      </td>
                      <td style={{ padding: "16px" }}>
                        <div style={{ display: "flex", gap: 8 }}>
                          {guest.photoPath && (
                            <div
                              style={{
                                width: 8,
                                height: 8,
                                backgroundColor: "#22c55e",
                                borderRadius: "50%",
                                boxShadow: "0 0 8px rgba(34,197,94,0.5)",
                              }}
                            />
                          )}
                          {guest.sigPath && (
                            <div
                              style={{
                                width: 8,
                                height: 8,
                                backgroundColor: "#3b82f6",
                                borderRadius: "50%",
                                boxShadow: "0 0 8px rgba(59,130,246,0.5)",
                              }}
                            />
                          )}
                        </div>
                      </td>
                      <td
                        style={{
                          padding: "16px 24px 16px 16px",
                          ...t.bodySm,
                          fontFamily: "monospace",
                          color: "var(--color-muted)",
                        }}
                      >
                        {guest.regTime}
                      </td>
                    </tr>
                  ))}
                  {attendees.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        style={{
                          padding: 40,
                          textAlign: "center",
                          ...t.bodyMd,
                          color: "var(--color-muted)",
                          fontStyle: "italic",
                        }}
                      >
                        Waiting for first registration...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* RIGHT COLUMN: Terminals + Controls */}
        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          <Card padding="24px">
            <h3
              style={{
                ...t.labelSm,
                color: "var(--color-muted)",
                marginBottom: 20,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Monitor size={16} /> Connected Terminals
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {machines.map((m) => (
                <div
                  key={m.id}
                  style={{
                    padding: "16px",
                    backgroundColor: "var(--color-bg)",
                    borderRadius: 16,
                    border: "1px solid var(--color-border)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <p style={{ ...t.titleMd, color: "var(--color-text)" }}>
                      {m.stationId}
                    </p>
                    <p
                      style={{
                        ...t.labelSm,
                        color: "var(--color-muted)",
                        fontFamily: "monospace",
                        marginTop: 4,
                      }}
                    >
                      {m.ip}
                    </p>
                  </div>
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      backgroundColor: "var(--color-accent)",
                      borderRadius: "50%",
                      animation: "pulse 2s infinite",
                    }}
                  />
                </div>
              ))}
              {machines.length === 0 && (
                <div
                  style={{
                    padding: 32,
                    textAlign: "center",
                    border: "2px dashed var(--color-border)",
                    borderRadius: 16,
                    ...t.labelSm,
                    color: "var(--color-muted)",
                  }}
                >
                  No Laptops Detected
                </div>
              )}
            </div>
          </Card>

          <Card padding="24px">
            <h3
              style={{
                ...t.labelSm,
                color: "var(--color-muted)",
                marginBottom: 20,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Monitor size={16} /> Terminal History
            </h3>
            <div
              style={{
                maxHeight: 200,
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              {machineHistory.length > 0 ? (
                machineHistory.slice(0, 10).map((entry) => (
                  <div
                    key={entry.id}
                    style={{
                      padding: "12px",
                      backgroundColor: "var(--color-bg)",
                      borderRadius: 12,
                      border: "1px solid var(--color-border)",
                    }}
                  >
                    <p style={{ ...t.labelLg, color: "var(--color-text)" }}>
                      {entry.stationId}
                    </p>
                    {entry.nickname && (
                      <p
                        style={{
                          ...t.bodySm,
                          color: "var(--color-muted)",
                          marginTop: 2,
                        }}
                      >
                        Owner: {entry.nickname}
                      </p>
                    )}
                    <p
                      style={{
                        ...t.labelSm,
                        color: "var(--color-muted)",
                        marginTop: 6,
                      }}
                    >
                      {entry.action === "connected" ? "🔗" : "❌"}{" "}
                      {entry.action} •{" "}
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                ))
              ) : (
                <p style={{ ...t.bodySm, color: "var(--color-muted)" }}>
                  No terminal history
                </p>
              )}
            </div>
          </Card>

          <Card padding="24px">
            <h3
              style={{
                ...t.labelSm,
                color: "var(--color-muted)",
                marginBottom: 20,
              }}
            >
              Event Controls
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <ActionBtn
                icon={FileDown}
                label="Export Attendance"
                onClick={() =>
                  (window.location.href =
                    "http://localhost:5000/api/admin/export/csv")
                }
              />
              {eventSettings.eventStatus === "active" && (
                <>
                  <ActionBtn
                    icon={FileText}
                    label="Generate Report"
                    onClick={handleGenerateReport}
                    variant="surface"
                  />
                  <ActionBtn
                    icon={Power}
                    label="End Registration"
                    onClick={() => setShowEndModal(true)}
                    variant="danger"
                  />
                </>
              )}
              {eventSettings.eventStatus === "ended" && (
                <ActionBtn
                  icon={Trash2}
                  label="New Event"
                  onClick={handleResetSystem}
                  variant="surface"
                />
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* END MODAL */}
      {showEndModal && (
        <ModalOverlay
          isOpen={showEndModal}
          onClose={() => setShowEndModal(false)}
        >
          <Card style={{ padding: 40, textAlign: "center" }}>
            <div
              style={{
                width: 80,
                height: 80,
                backgroundColor: "rgba(239,68,68,0.1)",
                color: "#ef4444",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 24px",
              }}
            >
              <AlertTriangle size={40} />
            </div>
            <h3
              style={{
                ...t.headlineSm,
                color: "var(--color-text)",
                textTransform: "uppercase",
                marginBottom: 12,
              }}
            >
              Terminate Event?
            </h3>
            <p
              style={{
                ...t.bodyLg,
                color: "var(--color-muted)",
                marginBottom: 32,
              }}
            >
              This will lock all connected laptops and stop registration. Ensure
              everyone in queue is finished.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <FilledBtn onClick={handleEndEvent} variant="danger">
                Yes, End Registration
              </FilledBtn>
              <FilledBtn
                onClick={() => setShowEndModal(false)}
                variant="surface"
              >
                Go Back
              </FilledBtn>
            </div>
          </Card>
        </ModalOverlay>
      )}
    </div>
  );
};

export default AdminPage;
