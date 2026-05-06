import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home,
  UserPlus,
  Settings,
  Sun,
  Moon,
  Calendar,
  Users,
  BarChart2,
  PlusCircle,
  RotateCw,
  ExternalLink,
  LogOut,
  X,
  Eye,
  EyeOff,
  Trash2,
  KeyRound,
  AlertTriangle,
  ChevronRight,
  Check,
} from "lucide-react";
import dse_new_logo from "../assets/dse_new_logo.png";

const SERVER_URL = "http://localhost:5000";

// ─── Design tokens (same pattern as RegistrationForm) ─────────────────────────
const ease = "cubic-bezier(0.4, 0, 0.2, 1)";
const spring = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";
const f = { fontFamily: "var(--font-body, 'Roboto', sans-serif)" };

const t = {
  displaySm: { ...f, fontSize: 36, fontWeight: 400, lineHeight: "44px" },
  headlineMd: { ...f, fontSize: 28, fontWeight: 400, lineHeight: "36px" },
  headlineSm: { ...f, fontSize: 24, fontWeight: 400, lineHeight: "32px" },
  titleLg: { ...f, fontSize: 22, fontWeight: 500, lineHeight: "28px" },
  titleMd: {
    ...f,
    fontSize: 16,
    fontWeight: 500,
    lineHeight: "24px",
    letterSpacing: "0.15px",
  },
  titleSm: {
    ...f,
    fontSize: 14,
    fontWeight: 500,
    lineHeight: "20px",
    letterSpacing: "0.1px",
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
  labelMd: {
    ...f,
    fontSize: 12,
    fontWeight: 500,
    lineHeight: "16px",
    letterSpacing: "0.5px",
  },
  labelSm: {
    ...f,
    fontSize: 11,
    fontWeight: 500,
    lineHeight: "16px",
    letterSpacing: "0.5px",
  },
};

// ─── M3 Surface Card ──────────────────────────────────────────────────────────
const Card = ({ children, style = {}, noPad = false }) => (
  <div
    style={{
      backgroundColor: "var(--color-surface)",
      border: "1px solid var(--color-border)",
      borderRadius: 24,
      padding: noPad ? 0 : "24px 24px",
      overflow: noPad ? "hidden" : "visible",
      ...style,
    }}
  >
    {children}
  </div>
);

// ─── M3 Filled Button ─────────────────────────────────────────────────────────
const FilledBtn = ({
  onClick,
  children,
  disabled = false,
  loading = false,
  fullWidth = false,
  style = {},
}) => {
  const [pressed, setPressed] = useState(false);
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      style={{
        width: fullWidth ? "100%" : "auto",
        padding: "10px 24px",
        borderRadius: 100,
        border: "none",
        backgroundColor:
          disabled || loading ? "var(--color-border)" : "var(--color-accent)",
        color: disabled || loading ? "var(--color-muted)" : "var(--color-bg)",
        cursor: disabled || loading ? "not-allowed" : "pointer",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        transform: pressed ? "scale(0.97)" : "scale(1)",
        transition: `all 0.2s ${spring}`,
        ...t.labelLg,
        ...style,
      }}
    >
      {loading ? "Processing…" : children}
    </button>
  );
};

// ─── M3 Tonal Button ─────────────────────────────────────────────────────────
const TonalBtn = ({ onClick, children, danger = false, style = {} }) => {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const bg = danger
    ? hovered
      ? "rgba(239,68,68,0.2)"
      : "rgba(239,68,68,0.1)"
    : hovered
      ? "var(--color-bg)"
      : "var(--color-bg)";
  const col = danger ? "#ef4444" : "var(--color-text)";
  const border = danger
    ? `1px solid ${hovered ? "rgba(239,68,68,0.5)" : "rgba(239,68,68,0.25)"}`
    : `1px solid var(--color-border)`;

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setPressed(false);
      }}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      style={{
        padding: "10px 20px",
        borderRadius: 100,
        border,
        backgroundColor: bg,
        color: col,
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        transform: pressed ? "scale(0.97)" : "scale(1)",
        transition: `all 0.2s ${ease}`,
        ...t.labelLg,
        ...style,
      }}
    >
      {children}
    </button>
  );
};

// ─── M3 Text Button ───────────────────────────────────────────────────────────
const TextBtn = ({ onClick, children, danger = false }) => (
  <button
    onClick={onClick}
    style={{
      background: "none",
      border: "none",
      cursor: "pointer",
      ...t.labelMd,
      color: danger ? "#ef4444" : "var(--color-muted)",
      padding: "8px 12px",
      borderRadius: 100,
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      transition: `opacity 0.15s`,
    }}
    onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.7")}
    onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
  >
    {children}
  </button>
);

// ─── M3 Outlined Input ────────────────────────────────────────────────────────
const M3Input = ({
  type = "text",
  value,
  onChange,
  placeholder,
  autoFocus,
  showToggle,
  onToggleShow,
}) => {
  const [focused, setFocused] = useState(false);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        padding: "12px 16px",
        borderRadius: 12,
        backgroundColor: "var(--color-bg)",
        border: `1.5px solid ${focused ? "var(--color-accent)" : "var(--color-border)"}`,
        transition: `border-color 0.2s ${ease}`,
      }}
    >
      <input
        type={type}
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
          flex: 1,
          ...t.bodyMd,
          color: "var(--color-text)",
        }}
      />
      {showToggle !== undefined && (
        <button
          type="button"
          onClick={onToggleShow}
          style={{
            background: "none",
            border: "none",
            color: "var(--color-muted)",
            cursor: "pointer",
            padding: 0,
            display: "flex",
          }}
        >
          {showToggle ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      )}
    </div>
  );
};

// ─── Modal Overlay ────────────────────────────────────────────────────────────
const Modal = ({ children, onClose, maxWidth = 440 }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        backgroundColor: `rgba(0,0,0,${mounted ? 0.52 : 0})`,
        backdropFilter: mounted ? "blur(4px)" : "none",
        transition: `all 0.3s ${ease}`,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth,
          opacity: mounted ? 1 : 0,
          transform: mounted
            ? "scale(1) translateY(0)"
            : "scale(0.94) translateY(16px)",
          transition: `all 0.4s ${spring}`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const Sidebar = ({
  activePage,
  setActivePage,
  isLight,
  toggleTheme,
  adminUser,
  onLogout,
}) => {
  const [expanded, setExpanded] = useState(true);

  const navItems = [
    { id: "home", icon: Home, label: "System hub" },
    { id: "settings", icon: Settings, label: "Settings" },
  ];

  const NavBtn = ({ id, icon: Icon, label }) => {
    const active = activePage === id;
    const [hovered, setHovered] = useState(false);
    return (
      <button
        onClick={() => setActivePage(id)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "11px 12px",
          borderRadius: 12,
          border: "none",
          cursor: "pointer",
          width: "100%",
          textAlign: "left",
          backgroundColor: active
            ? "color-mix(in srgb, var(--color-accent) 12%, transparent)"
            : hovered
              ? "var(--color-border)"
              : "transparent",
          color: active
            ? "var(--color-accent)"
            : hovered
              ? "var(--color-text)"
              : "var(--color-muted)",
          transition: `all 0.2s ${ease}`,
          ...t.titleSm,
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: 20,
            flexShrink: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <Icon size={20} />
        </div>
        <span
          style={{ opacity: expanded ? 1 : 0, transition: "opacity 0.15s" }}
        >
          {label}
        </span>
        {active && expanded && (
          <div
            style={{
              marginLeft: "auto",
              width: 4,
              height: 4,
              borderRadius: "50%",
              backgroundColor: "var(--color-accent)",
            }}
          />
        )}
      </button>
    );
  };

  return (
    <aside
      style={{
        width: expanded ? 240 : 72,
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--color-surface)",
        borderRight: "1px solid var(--color-border)",
        flexShrink: 0,
        transition: `width 0.35s ${spring}`,
        overflow: "hidden",
      }}
    >
      {/* Header — click to collapse/expand */}
      <div
        onClick={() => setExpanded(!expanded)}
        style={{
          padding: "20px 16px",
          display: "flex",
          alignItems: "center",
          gap: 14,
          cursor: "pointer",
          borderBottom: "1px solid var(--color-border)",
          flexShrink: 0,
          minHeight: 72,
        }}
      >
        <img
          src={dse_new_logo}
          alt="Logo"
          style={{ width: 40, height: 40, objectFit: "contain", flexShrink: 0 }}
        />
        <div
          style={{
            opacity: expanded ? 1 : 0,
            transition: "opacity 0.15s",
            whiteSpace: "nowrap",
            overflow: "hidden",
          }}
        >
          <p style={{ ...t.titleSm, color: "var(--color-text)" }}>DSE (BSP)</p>
          <p style={{ ...t.bodySm, color: "var(--color-muted)" }}>
            Events System
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav
        style={{
          flex: 1,
          padding: "16px 12px",
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        {navItems.map((item) => (
          <NavBtn key={item.id} {...item} />
        ))}
      </nav>

      {/* Footer */}
      <div
        style={{
          padding: "12px",
          borderTop: "1px solid var(--color-border)",
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "11px 12px",
            borderRadius: 12,
            border: "none",
            cursor: "pointer",
            width: "100%",
            textAlign: "left",
            backgroundColor: "transparent",
            color: "var(--color-muted)",
            ...t.titleSm,
            whiteSpace: "nowrap",
            overflow: "hidden",
            transition: `all 0.2s ${ease}`,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "var(--color-border)";
            e.currentTarget.style.color = "var(--color-text)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
            e.currentTarget.style.color = "var(--color-muted)";
          }}
        >
          <div
            style={{
              width: 20,
              flexShrink: 0,
              display: "flex",
              justifyContent: "center",
            }}
          >
            {isLight ? <Moon size={18} /> : <Sun size={18} />}
          </div>
          <span
            style={{ opacity: expanded ? 1 : 0, transition: "opacity 0.15s" }}
          >
            {isLight ? "Dark mode" : "Light mode"}
          </span>
        </button>

        {/* User */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 12px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              flexShrink: 0,
              backgroundColor: "var(--color-accent)",
              color: "var(--color-bg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              ...t.titleSm,
              fontWeight: 700,
            }}
          >
            {adminUser?.username?.[0]?.toUpperCase() || "A"}
          </div>
          <div
            style={{
              opacity: expanded ? 1 : 0,
              transition: "opacity 0.15s",
              whiteSpace: "nowrap",
              overflow: "hidden",
              flex: 1,
            }}
          >
            <p style={{ ...t.titleSm, color: "var(--color-text)" }}>
              {adminUser?.username}
            </p>
            <p style={{ ...t.bodySm, color: "var(--color-muted)" }}>
              Administrator
            </p>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={onLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "11px 12px",
            borderRadius: 12,
            border: "none",
            cursor: "pointer",
            width: "100%",
            textAlign: "left",
            backgroundColor: "transparent",
            color: "var(--color-muted)",
            ...t.titleSm,
            whiteSpace: "nowrap",
            overflow: "hidden",
            transition: `all 0.2s ${ease}`,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "rgba(239,68,68,0.1)";
            e.currentTarget.style.color = "#ef4444";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
            e.currentTarget.style.color = "var(--color-muted)";
          }}
        >
          <div
            style={{
              width: 20,
              flexShrink: 0,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <LogOut size={18} />
          </div>
          <span
            style={{ opacity: expanded ? 1 : 0, transition: "opacity 0.15s" }}
          >
            Logout
          </span>
        </button>
      </div>
    </aside>
  );
};

// ─── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, delay = "0s" }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(id);
  }, []);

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
        opacity: mounted ? 1 : 0,
        transform: mounted ? "translateY(0)" : "translateY(12px)",
        transition: `all 0.45s ${spring} ${delay}`,
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 14,
          backgroundColor:
            "color-mix(in srgb, var(--color-accent) 10%, transparent)",
          border:
            "1px solid color-mix(in srgb, var(--color-accent) 20%, transparent)",
          color: "var(--color-accent)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon size={22} />
      </div>
      <div>
        <p
          style={{ ...t.labelMd, color: "var(--color-muted)", marginBottom: 4 }}
        >
          {label}
        </p>
        <p style={{ ...t.headlineSm, color: "var(--color-text)" }}>{value}</p>
      </div>
    </div>
  );
};

// ─── Rerun / Reactivate Modal ──────────────────────────────────────────────────
const RerunModal = ({ event, onClose, onConfirm, loading }) => {
  const [allowNew, setAllowNew] = useState(true);

  return (
    <Modal onClose={onClose}>
      <Card style={{ padding: "28px 28px 24px" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 20,
          }}
        >
          <div>
            <p
              style={{
                ...t.labelMd,
                color: "var(--color-accent)",
                marginBottom: 4,
              }}
            >
              Reactivate event
            </p>
            <h2 style={{ ...t.headlineSm, color: "var(--color-text)" }}>
              {event?.displayName || event?.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "var(--color-muted)",
              cursor: "pointer",
              padding: 4,
              display: "flex",
              borderRadius: 8,
              marginTop: 2,
            }}
          >
            <X size={18} />
          </button>
        </div>

        <p
          style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 24 }}
        >
          A new session will be created for this event. Choose how previously
          registered guests are treated.
        </p>

        {/* Choice */}
        <p
          style={{
            ...t.labelMd,
            color: "var(--color-muted)",
            marginBottom: 10,
          }}
        >
          Allow new registrations from previously registered guests?
        </p>
        <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
          {[
            {
              val: true,
              label: "Yes, allow all",
              sub: "All guests may register again",
            },
            {
              val: false,
              label: "No, keep locked",
              sub: "Previous registrations stay locked",
            },
          ].map(({ val, label, sub }) => {
            const sel = allowNew === val;
            return (
              <button
                key={String(val)}
                onClick={() => setAllowNew(val)}
                style={{
                  flex: 1,
                  padding: "14px 12px",
                  borderRadius: 16,
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  border: `1.5px solid ${sel ? "var(--color-accent)" : "var(--color-border)"}`,
                  backgroundColor: sel
                    ? "color-mix(in srgb, var(--color-accent) 10%, transparent)"
                    : "var(--color-bg)",
                  transition: `all 0.2s ${ease}`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  position: "relative",
                }}
              >
                {sel && (
                  <div
                    style={{
                      position: "absolute",
                      top: 10,
                      right: 10,
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      backgroundColor: "var(--color-accent)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Check
                      size={10}
                      strokeWidth={3}
                      style={{ color: "var(--color-bg)" }}
                    />
                  </div>
                )}
                <span
                  style={{
                    ...t.titleSm,
                    color: sel ? "var(--color-accent)" : "var(--color-text)",
                  }}
                >
                  {label}
                </span>
                <span style={{ ...t.bodySm, color: "var(--color-muted)" }}>
                  {sub}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <FilledBtn
            onClick={() => onConfirm(allowNew)}
            loading={loading}
            style={{ flex: 1 }}
          >
            Confirm reactivation
          </FilledBtn>
          <TonalBtn onClick={onClose} style={{ flexShrink: 0 }}>
            Cancel
          </TonalBtn>
        </div>
      </Card>
    </Modal>
  );
};

// ─── Password Modal ────────────────────────────────────────────────────────────
const PasswordModal = ({ username, onClose, onConfirm }) => {
  const [pw1, setPw1] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!pw1 || !pw2) return setError("Both fields are required.");
    if (pw1 !== pw2) return setError("Passwords do not match.");
    if (pw1.length < 6) return setError("Minimum 6 characters.");
    setError("");
    setLoading(true);
    await onConfirm(username, pw1);
    setLoading(false);
  };

  return (
    <Modal onClose={onClose} maxWidth={400}>
      <Card style={{ padding: "28px 28px 24px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <div>
            <p
              style={{
                ...t.labelMd,
                color: "var(--color-accent)",
                marginBottom: 4,
              }}
            >
              Account
            </p>
            <h2 style={{ ...t.titleLg, color: "var(--color-text)" }}>
              Update password
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "var(--color-muted)",
              cursor: "pointer",
              padding: 4,
              display: "flex",
              borderRadius: 8,
            }}
          >
            <X size={18} />
          </button>
        </div>
        <p
          style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 20 }}
        >
          Setting new password for{" "}
          <span style={{ color: "var(--color-text)", fontWeight: 500 }}>
            {username}
          </span>
        </p>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
            marginBottom: error ? 12 : 20,
          }}
        >
          <M3Input
            type={show ? "text" : "password"}
            value={pw1}
            onChange={(e) => setPw1(e.target.value)}
            placeholder="New password"
            showToggle={show}
            onToggleShow={() => setShow(!show)}
            autoFocus
          />
          <M3Input
            type={show ? "text" : "password"}
            value={pw2}
            onChange={(e) => setPw2(e.target.value)}
            placeholder="Confirm password"
          />
        </div>
        {error && (
          <p
            style={{
              ...t.bodySm,
              color: "#ef4444",
              backgroundColor: "rgba(239,68,68,0.08)",
              padding: "10px 14px",
              borderRadius: 10,
              marginBottom: 16,
              border: "1px solid rgba(239,68,68,0.2)",
            }}
          >
            {error}
          </p>
        )}
        <FilledBtn onClick={handleSubmit} loading={loading} fullWidth>
          Update password
        </FilledBtn>
      </Card>
    </Modal>
  );
};

// ─── Remove Modal ─────────────────────────────────────────────────────────────
const RemoveModal = ({ username, onClose, onConfirm }) => {
  const [loading, setLoading] = useState(false);
  const handleConfirm = async () => {
    setLoading(true);
    await onConfirm(username);
    setLoading(false);
  };

  return (
    <Modal onClose={onClose} maxWidth={380}>
      <Card style={{ padding: "28px 28px 24px", textAlign: "center" }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            backgroundColor: "rgba(239,68,68,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
          }}
        >
          <AlertTriangle size={26} style={{ color: "#ef4444" }} />
        </div>
        <h2
          style={{ ...t.titleLg, color: "var(--color-text)", marginBottom: 8 }}
        >
          Remove admin?
        </h2>
        <p
          style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 28 }}
        >
          Are you sure you want to remove{" "}
          <span style={{ color: "var(--color-text)", fontWeight: 500 }}>
            {username}
          </span>
          ? This cannot be undone.
        </p>
        <div style={{ display: "flex", gap: 10 }}>
          <TonalBtn onClick={onClose} style={{ flex: 1 }}>
            Cancel
          </TonalBtn>
          <button
            onClick={handleConfirm}
            disabled={loading}
            style={{
              flex: 1,
              padding: "10px 20px",
              borderRadius: 100,
              border: "none",
              backgroundColor: loading ? "rgba(239,68,68,0.3)" : "#ef4444",
              color: "#fff",
              cursor: loading ? "not-allowed" : "pointer",
              ...t.labelLg,
              transition: `all 0.2s ${ease}`,
            }}
          >
            {loading ? "Removing…" : "Yes, remove"}
          </button>
        </div>
      </Card>
    </Modal>
  );
};

// ─── Add Admin Modal ──────────────────────────────────────────────────────────
const AddAdminModal = ({ onClose, onConfirm }) => {
  const [username, setUsername] = useState("");
  const [pw1, setPw1] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!username.trim()) return setError("Username is required.");
    if (!pw1 || !pw2) return setError("Both password fields are required.");
    if (pw1 !== pw2) return setError("Passwords do not match.");
    if (pw1.length < 6) return setError("Minimum 6 characters.");
    setError("");
    setLoading(true);
    await onConfirm(username.trim(), pw1);
    setLoading(false);
  };

  return (
    <Modal onClose={onClose} maxWidth={420}>
      <Card style={{ padding: "28px 28px 24px" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 8,
          }}
        >
          <div>
            <p
              style={{
                ...t.labelMd,
                color: "var(--color-accent)",
                marginBottom: 4,
              }}
            >
              Settings
            </p>
            <h2 style={{ ...t.titleLg, color: "var(--color-text)" }}>
              Add new admin
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "var(--color-muted)",
              cursor: "pointer",
              padding: 4,
              display: "flex",
              borderRadius: 8,
            }}
          >
            <X size={18} />
          </button>
        </div>
        <p
          style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 24 }}
        >
          Create an administrator account with full system access.
        </p>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
            marginBottom: error ? 12 : 20,
          }}
        >
          <div>
            <p
              style={{
                ...t.labelMd,
                color: "var(--color-muted)",
                marginBottom: 6,
              }}
            >
              Username
            </p>
            <M3Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. jdelacruz"
              autoFocus
            />
          </div>
          <div>
            <p
              style={{
                ...t.labelMd,
                color: "var(--color-muted)",
                marginBottom: 6,
              }}
            >
              Password
            </p>
            <M3Input
              type={show ? "text" : "password"}
              value={pw1}
              onChange={(e) => setPw1(e.target.value)}
              placeholder="Password"
              showToggle={show}
              onToggleShow={() => setShow(!show)}
            />
          </div>
          <M3Input
            type={show ? "text" : "password"}
            value={pw2}
            onChange={(e) => setPw2(e.target.value)}
            placeholder="Confirm password"
          />
        </div>

        {error && (
          <p
            style={{
              ...t.bodySm,
              color: "#ef4444",
              backgroundColor: "rgba(239,68,68,0.08)",
              padding: "10px 14px",
              borderRadius: 10,
              marginBottom: 16,
              border: "1px solid rgba(239,68,68,0.2)",
            }}
          >
            {error}
          </p>
        )}
        <FilledBtn onClick={handleSubmit} loading={loading} fullWidth>
          Create account
        </FilledBtn>
      </Card>
    </Modal>
  );
};

// ─── Settings Page ─────────────────────────────────────────────────────────────
const SettingsPage = () => {
  const [users, setUsers] = useState([]);
  const [passwordTarget, setPasswordTarget] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [addOpen, setAddOpen] = useState(false);

  const fetchUsers = () =>
    fetch(`${SERVER_URL}/api/admin/users`)
      .then((r) => r.json())
      .then(setUsers)
      .catch(console.error);

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddAdmin = async (u, p) => {
    const res = await fetch(`${SERVER_URL}/api/admin/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: u, password: p }),
    });
    if (res.ok) {
      setAddOpen(false);
      fetchUsers();
    } else alert((await res.json()).error || "Failed to create admin.");
  };

  const handleUpdatePassword = async (username, newPassword) => {
    const res = await fetch(`${SERVER_URL}/api/admin/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, newPassword }),
    });
    if (res.ok) setPasswordTarget(null);
    else alert("Failed to update password.");
  };

  const handleRemove = async (username) => {
    const res = await fetch(`${SERVER_URL}/api/admin/remove-user`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username }),
    });
    if (res.ok) {
      setRemoveTarget(null);
      fetchUsers();
    } else alert((await res.json()).error || "Failed to remove user.");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      {/* Header row */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
        }}
      >
        <div>
          <h1
            style={{
              ...t.displaySm,
              color: "var(--color-text)",
              marginBottom: 6,
            }}
          >
            Settings
          </h1>
          <p style={{ ...t.bodyMd, color: "var(--color-muted)" }}>
            Manage administrator accounts
          </p>
        </div>
        <FilledBtn onClick={() => setAddOpen(true)}>
          <UserPlus size={16} /> Add admin
        </FilledBtn>
      </div>

      {/* Admin accounts table */}
      <Card noPad>
        {/* Table header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "13px 24px",
            backgroundColor: "var(--color-bg)",
            borderBottom: "1px solid var(--color-border)",
          }}
        >
          <p style={{ flex: 1, ...t.labelMd, color: "var(--color-muted)" }}>
            Username
          </p>
          <p
            style={{
              width: 160,
              textAlign: "right",
              ...t.labelMd,
              color: "var(--color-muted)",
            }}
          >
            Actions
          </p>
        </div>

        {users.length === 0 ? (
          <p
            style={{
              textAlign: "center",
              padding: "40px 24px",
              ...t.bodyMd,
              color: "var(--color-muted)",
            }}
          >
            No admin accounts found.
          </p>
        ) : (
          users.map((u, i) => (
            <div
              key={u.id}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "14px 24px",
                borderBottom:
                  i === users.length - 1
                    ? "none"
                    : "1px solid var(--color-border)",
                transition: `background-color 0.15s ${ease}`,
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor =
                  "color-mix(in srgb, var(--color-border) 40%, transparent)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "transparent")
              }
            >
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    flexShrink: 0,
                    backgroundColor:
                      "color-mix(in srgb, var(--color-accent) 15%, transparent)",
                    color: "var(--color-accent)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    ...t.titleSm,
                    fontWeight: 700,
                  }}
                >
                  {u.username[0].toUpperCase()}
                </div>
                <div>
                  <p style={{ ...t.titleSm, color: "var(--color-text)" }}>
                    {u.username}
                  </p>
                  <p style={{ ...t.bodySm, color: "var(--color-muted)" }}>
                    Created {new Date(u.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div
                style={{
                  width: 160,
                  display: "flex",
                  gap: 4,
                  justifyContent: "flex-end",
                }}
              >
                <TextBtn onClick={() => setPasswordTarget(u.username)}>
                  <KeyRound size={13} /> Update
                </TextBtn>
                <TextBtn onClick={() => setRemoveTarget(u.username)} danger>
                  <Trash2 size={13} /> Remove
                </TextBtn>
              </div>
            </div>
          ))
        )}
      </Card>

      {addOpen && (
        <AddAdminModal
          onClose={() => setAddOpen(false)}
          onConfirm={handleAddAdmin}
        />
      )}
      {passwordTarget && (
        <PasswordModal
          username={passwordTarget}
          onClose={() => setPasswordTarget(null)}
          onConfirm={handleUpdatePassword}
        />
      )}
      {removeTarget && (
        <RemoveModal
          username={removeTarget}
          onClose={() => setRemoveTarget(null)}
          onConfirm={handleRemove}
        />
      )}
    </div>
  );
};

// ─── Home Page ─────────────────────────────────────────────────────────────────
const HomePage = ({ navigate }) => {
  const [oldEvents, setOldEvents] = useState([]);
  const [globalStats, setGlobalStats] = useState({
    totalEvents: 0,
    allTimeGuests: 0,
    avgTurnout: "—",
  });
  const [rerunTarget, setRerunTarget] = useState(null);
  const [rerunLoading, setRerunLoading] = useState(false);

  useEffect(() => {
    fetch(`${SERVER_URL}/api/admin/old-events`)
      .then((r) => r.json())
      .then((data) => {
        const events = data.events || [];
        setOldEvents(events);
        setGlobalStats((p) => ({ ...p, totalEvents: events.length }));
      })
      .catch(console.error);

    fetch(`${SERVER_URL}/api/admin/stats`)
      .then((r) => r.json())
      .then((data) =>
        setGlobalStats((p) => ({
          ...p,
          allTimeGuests: data.attendees ?? 0,
          avgTurnout: data.percentQuota != null ? `${data.percentQuota}%` : "—",
        })),
      )
      .catch(console.error);
  }, []);

  const handleConfirmRerun = async (allowNew) => {
    if (!rerunTarget) return;
    setRerunLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/rerun-old-event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: rerunTarget.name,
          allowNewRegistrations: allowNew,
        }),
      });
      if (res.ok) navigate("/admin/event-monitor");
      else alert((await res.json()).error || "Rerun failed.");
    } catch {
      alert("Server connection failed.");
    } finally {
      setRerunLoading(false);
      setRerunTarget(null);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      {/* Title */}
      <div>
        <h1
          style={{
            ...t.displaySm,
            color: "var(--color-text)",
            marginBottom: 6,
          }}
        >
          System hub
        </h1>
        <p style={{ ...t.bodyMd, color: "var(--color-muted)" }}>
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Stat cards + Start event */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16,
        }}
      >
        <StatCard
          icon={Calendar}
          label="Total events hosted"
          value={globalStats.totalEvents}
          delay="0s"
        />
        <StatCard
          icon={Users}
          label="All-time guests"
          value={globalStats.allTimeGuests}
          delay="0.08s"
        />
        <StatCard
          icon={BarChart2}
          label="Avg turnout rate"
          value={globalStats.avgTurnout}
          delay="0.16s"
        />

        {/* Start event CTA */}
        <button
          onClick={() => navigate("/admin/setup")}
          style={{
            backgroundColor: "var(--color-accent)",
            border: "none",
            padding: "20px",
            borderRadius: 20,
            display: "flex",
            alignItems: "center",
            gap: 16,
            cursor: "pointer",
            textAlign: "left",
            transition: `all 0.3s ${spring}`,
            boxShadow:
              "0 4px 20px color-mix(in srgb, var(--color-accent) 30%, transparent)",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.transform = "translateY(-3px)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.transform = "translateY(0)")
          }
          onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.97)")}
          onMouseUp={(e) =>
            (e.currentTarget.style.transform = "translateY(-3px)")
          }
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              backgroundColor: "rgba(0,0,0,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <PlusCircle size={22} style={{ color: "var(--color-bg)" }} />
          </div>
          <div>
            <p
              style={{
                ...t.labelMd,
                color: "var(--color-bg)",
                opacity: 0.75,
                marginBottom: 2,
              }}
            >
              Quick action
            </p>
            <p style={{ ...t.titleMd, color: "var(--color-bg)" }}>
              Start new event
            </p>
          </div>
        </button>
      </div>

      {/* Previous events table */}
      <Card noPad>
        {/* Table header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "13px 24px",
            backgroundColor: "var(--color-bg)",
            borderBottom: "1px solid var(--color-border)",
          }}
        >
          <p style={{ flex: 1, ...t.labelMd, color: "var(--color-muted)" }}>
            Event name
          </p>
          <p style={{ width: 130, ...t.labelMd, color: "var(--color-muted)" }}>
            Date
          </p>
          <p
            style={{
              width: 172,
              textAlign: "right",
              ...t.labelMd,
              color: "var(--color-muted)",
            }}
          >
            Actions
          </p>
        </div>

        <div style={{ maxHeight: 380, overflowY: "auto" }}>
          {oldEvents.length === 0 ? (
            <p
              style={{
                textAlign: "center",
                padding: "40px 24px",
                ...t.bodyMd,
                color: "var(--color-muted)",
              }}
            >
              No previous events found.
            </p>
          ) : (
            oldEvents.map((ev, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "14px 24px",
                  borderBottom:
                    i === oldEvents.length - 1
                      ? "none"
                      : "1px solid var(--color-border)",
                  transition: `background-color 0.15s ${ease}`,
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    "color-mix(in srgb, var(--color-border) 40%, transparent)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = "transparent")
                }
              >
                <div style={{ flex: 1, overflow: "hidden", paddingRight: 16 }}>
                  <p
                    style={{
                      ...t.titleSm,
                      color: "var(--color-text)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {ev.displayName || ev.name}
                  </p>
                  <p
                    style={{
                      ...t.bodySm,
                      color: "var(--color-muted)",
                      fontFamily: "monospace",
                    }}
                  >
                    {ev.name}
                  </p>
                </div>
                <div
                  style={{
                    width: 130,
                    ...t.bodyMd,
                    color: "var(--color-muted)",
                  }}
                >
                  {ev.eventDate && ev.eventDate !== "Unknown"
                    ? ev.eventDate
                    : new Date(ev.createdAt).toLocaleDateString()}
                </div>
                <div
                  style={{
                    width: 172,
                    display: "flex",
                    gap: 4,
                    justifyContent: "flex-end",
                  }}
                >
                  <TextBtn onClick={() => setRerunTarget(ev)}>
                    <RotateCw size={13} /> Reactivate
                  </TextBtn>
                  <TextBtn
                    onClick={() =>
                      navigate(
                        `/admin/event-monitor?event=${encodeURIComponent(ev.name)}&readonly=true`,
                      )
                    }
                  >
                    <ExternalLink size={13} /> Report
                  </TextBtn>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {rerunTarget && (
        <RerunModal
          event={rerunTarget}
          onClose={() => setRerunTarget(null)}
          onConfirm={handleConfirmRerun}
          loading={rerunLoading}
        />
      )}
    </div>
  );
};

// ─── Root ──────────────────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activePage, setActivePage] = useState("home");
  const [isLight, setIsLight] = useState(false);
  const [adminUser, setAdminUser] = useState(null);

  useEffect(() => {
    const user = localStorage.getItem("adminUser");
    if (!user) navigate("/admin");
    else setAdminUser(JSON.parse(user));
  }, [navigate]);

  const toggleTheme = () => {
    setIsLight(!isLight);
    document.documentElement.classList.toggle("light-mode");
  };

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        backgroundColor: "var(--color-bg)",
        ...f,
        overflow: "hidden",
      }}
    >
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isLight={isLight}
        toggleTheme={toggleTheme}
        adminUser={adminUser}
        onLogout={() => {
          localStorage.clear();
          navigate("/admin");
        }}
      />

      <main style={{ flex: 1, overflowY: "auto", padding: "48px 40px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          {activePage === "home" && <HomePage navigate={navigate} />}
          {activePage === "settings" && <SettingsPage />}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
