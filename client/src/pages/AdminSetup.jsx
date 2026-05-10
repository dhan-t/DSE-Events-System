import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Database,
  UploadCloud,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  FileSpreadsheet,
} from "lucide-react";
import { SERVER_URL } from "../config/server";

// ─── Animation & Font Config ──────────────────────────────────────────────────
const spring = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";
const smooth = "cubic-bezier(0.4, 0, 0.2, 1)";
const f = { fontFamily: "var(--font-body, 'Roboto', sans-serif)" };

const t = {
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
const Card = ({ children, style = {}, maxWidth = 640 }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: 24,
        padding: "40px",
        width: "100%",
        maxWidth,
        margin: "auto",
        boxShadow: "0 12px 32px rgba(0,0,0,0.1)",
        // Spring Mount Animation
        opacity: mounted ? 1 : 0,
        transform: mounted
          ? "translateY(0) scale(1)"
          : "translateY(20px) scale(0.95)",
        transition: `opacity 0.3s ease, transform 0.6s ${spring}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const M3Input = ({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
}) => {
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
          required={required}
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
      style={{ position: "relative", width: "100%", marginTop: 8 }}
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
          padding: "48px 24px",
          borderRadius: 20,
          border: `2px dashed ${file ? "var(--color-accent)" : isHovered ? "var(--color-muted)" : "var(--color-border)"}`,
          backgroundColor: file
            ? "rgba(var(--color-accent-rgb, 0,0,0), 0.05)"
            : "var(--color-bg)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          transform:
            isHovered && !file ? "scale(1.02)" : file ? "scale(1)" : "scale(1)",
          transition: `all 0.4s ${spring}`,
        }}
      >
        {file ? (
          <>
            <div
              style={{
                color: "#22c55e",
                transform: "scale(1.2)",
                transition: `transform 0.4s ${spring}`,
              }}
            >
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
                Upload Masterlist Database
              </p>
              <p
                style={{
                  ...t.labelSm,
                  color: "var(--color-muted)",
                  marginTop: 4,
                }}
              >
                Supports .XLSX and .XLS
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const FilledBtn = ({
  onClick,
  children,
  disabled = false,
  loading = false,
}) => {
  const [isPressed, setIsPressed] = useState(false);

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
        border: "none",
        backgroundColor:
          disabled || loading ? "var(--color-border)" : "var(--color-accent)",
        color: disabled || loading ? "var(--color-muted)" : "var(--color-bg)",
        cursor: disabled || loading ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        transform: isPressed ? "scale(0.98)" : "scale(1)",
        boxShadow: disabled ? "none" : "0 8px 24px rgba(0,0,0,0.15)",
        transition: `all 0.3s ${spring}`,
        ...t.labelLg,
      }}
    >
      {children}
    </button>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const AdminSetup = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    date: new Date().toISOString().split("T")[0],
  });
  const [file, setFile] = useState(null);

  // Auth Guard
  useEffect(() => {
    if (!localStorage.getItem("adminUser")) navigate("/admin");
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please upload a Masterlist Database first.");

    setLoading(true);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("eventName", form.name);
    fd.append("eventDate", form.date);

    try {
      // PHASE 1: Upload Excel & Initialize Database
      const uploadRes = await fetch(
        `${SERVER_URL}/api/admin/upload-masterlist`,
        {
          method: "POST",
          body: fd,
        },
      );

      if (!uploadRes.ok) throw new Error("Excel processing failed.");

      // PHASE 2: Automatically trigger the live state
      const startRes = await fetch(`${SERVER_URL}/api/admin/start-event`, {
        method: "POST",
      });

      if (startRes.ok) {
        // SUCCESS: Move straight to Active Operations
        navigate("/admin/event-monitor");
      } else {
        alert("Data uploaded, but failed to broadcast 'Active' status.");
      }
    } catch (err) {
      console.error("Deployment Error:", err);
      alert("System Initialization Error: Check server connection.");
    } finally {
      setLoading(false);
    }
  };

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
      <Card>
        {/* HEADER SECTION */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 40,
          }}
        >
          <button
            onClick={() => navigate("/admin/dashboard")}
            style={{
              padding: 12,
              borderRadius: 16,
              backgroundColor: "var(--color-bg)",
              border: "1px solid var(--color-border)",
              color: "var(--color-muted)",
              cursor: "pointer",
              transition: `all 0.3s ${spring}`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "var(--color-accent)";
              e.currentTarget.style.borderColor = "var(--color-accent)";
              e.currentTarget.style.transform = "scale(1.05)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "var(--color-muted)";
              e.currentTarget.style.borderColor = "var(--color-border)";
              e.currentTarget.style.transform = "scale(1)";
            }}
            title="Return to System Hub"
          >
            <ArrowLeft size={20} />
          </button>

          <div
            style={{
              textAlign: "right",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                backgroundColor: "var(--color-surface-hover)",
                color: "var(--color-accent)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              <Database size={28} />
            </div>
            <h1
              style={{
                ...t.headlineSm,
                color: "var(--color-text)",
                textTransform: "uppercase",
                letterSpacing: "-0.5px",
              }}
            >
              Initialize New Event
            </h1>
            <p
              style={{
                ...t.labelSm,
                color: "var(--color-muted)",
                marginTop: 4,
              }}
            >
              Event Setup Configuration
            </p>
          </div>
        </div>

        {/* UPLOAD FORM */}
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: 24 }}
        >
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            <M3Input
              label="Event Title"
              type="text"
              required
              placeholder="e.g. Q3 Townhall Assembly"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <M3Input
              label="Event Date"
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>

          <FileUploadZone file={file} setFile={setFile} />

          <div style={{ marginTop: 16 }}>
            <FilledBtn disabled={loading} loading={loading}>
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} /> Initializing
                  System...
                </>
              ) : (
                <>
                  <CheckCircle2 size={20} /> Start Event
                </>
              )}
            </FilledBtn>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AdminSetup;
