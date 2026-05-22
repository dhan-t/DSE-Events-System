import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useElectronDragRegionFix } from "../hooks/useElectronDragRegionFix";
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
} from "lucide-react";
import dse_new_logo from "../assets/dse_new_logo.png"; // Newly imported logo

const SERVER_URL = "http://localhost:5000";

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
  bodySm: {
    ...f,
    fontSize: 12,
    fontWeight: 400,
    lineHeight: "16px",
    letterSpacing: "0.25px",
  },
  labelLg: { ...f, fontSize: 14, fontWeight: 600, lineHeight: "20px" },
  labelSm: {
    ...f,
    fontSize: 11,
    fontWeight: 700,
    lineHeight: "16px",
    letterSpacing: "0.5px",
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
  style = {},
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  let bg = "var(--color-surface)";
  let border = "1px solid var(--color-border)";
  let textCol = "var(--color-text)";

  if (variant === "primary") {
    bg = "var(--color-accent)";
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
    } else if (variant === "danger") {
      bg = "rgba(239, 68, 68, 0.2)";
    } else if (variant === "primary") {
      bg = "var(--color-accent)";
    }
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
        justifyContent: "center",
        gap: 8,
        opacity: disabled ? 0.5 : isHovered && variant === "primary" ? 0.9 : 1,
        transform: isPressed && !disabled ? "scale(0.96)" : "scale(1)",
        transition: `all 0.2s ${smooth}`,
        ...t.labelLg,
        ...style,
      }}
    >
      {children}
    </button>
  );
};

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
        padding: "14px 16px",
        borderRadius: 16,
        backgroundColor: "var(--color-bg)",
        border: `1.5px solid ${focused ? "var(--color-accent)" : "var(--color-border)"}`,
        transition: `all 0.3s ${spring}`,
        position: "relative",
      }}
    >
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoFocus={autoFocus}
        required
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
          }}
        >
          {showToggle ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      )}
    </div>
  );
};

const ModalOverlay = ({ children, onClose, isOpen = true }) => {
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
        // CRITICAL: Disable pointer events when closing to prevent blocking content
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

// ─── Collapsable Shadcn-Style Sidebar ─────────────────────────────────────────
const Sidebar = ({
  activePage,
  setActivePage,
  isLight,
  toggleTheme,
  adminUser,
  onLogout,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const navItems = [
    { id: "home", icon: Home, label: "System Hub" },
    { id: "settings", icon: Settings, label: "Settings" },
  ];

  return (
    <aside
      style={{
        // 260px expanded, 80px collapsed. Transition applies to width smoothly.
        width: isExpanded ? 260 : 80,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--color-surface)",
        borderRight: "1px solid var(--color-border)",
        zIndex: 50,
        flexShrink: 0,
        transition: `width 0.4s ${spring}`,
        overflow: "hidden",
      }}
    >
      {/* Sidebar Header / Logo (Clickable to toggle) */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          padding: "24px 20px",
          display: "flex",
          alignItems: "center",
          gap: 16,
          cursor: "pointer",
          borderBottom: "1px solid var(--color-border)",
          transition: "background-color 0.2s",
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.backgroundColor = "var(--color-surface-hover)")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.backgroundColor = "transparent")
        }
      >
        <img
          src={dse_new_logo}
          alt="DSE Logo"
          style={{ width: 40, height: 40, objectFit: "contain", flexShrink: 0 }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            whiteSpace: "nowrap",
            opacity: isExpanded ? 1 : 0,
            transition: "opacity 0.2s ease",
          }}
        >
          <span style={{ ...t.labelLg, color: "var(--color-text)" }}>
            DSE (BSP)
          </span>
          <span style={{ ...t.bodySm, color: "var(--color-muted)" }}>
            Events System
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          padding: "24px 16px",
        }}
      >
        {navItems.map(({ id, icon: Icon, label }) => {
          const isActive = activePage === id;
          return (
            <button
              key={id}
              onClick={() => setActivePage(id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "12px",
                borderRadius: 12,
                cursor: "pointer",
                border: "none",
                backgroundColor: isActive
                  ? "var(--color-surface-hover)"
                  : "transparent",
                color: isActive ? "var(--color-accent)" : "var(--color-muted)",
                transition: "all 0.2s ease",
                whiteSpace: "nowrap",
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor =
                    "var(--color-surface-hover)";
                  e.currentTarget.style.color = "var(--color-text)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = "var(--color-muted)";
                }
              }}
              onMouseDown={(e) =>
                (e.currentTarget.style.transform = "scale(0.98)")
              }
              onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 24,
                  flexShrink: 0,
                }}
              >
                <Icon size={20} />
              </div>
              <span
                style={{
                  ...t.labelLg,
                  opacity: isExpanded ? 1 : 0,
                  transition: "opacity 0.2s ease",
                }}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Footer Area (Theme Toggle, Logout, Admin Profile) */}
      <div
        style={{
          padding: "16px",
          borderTop: "1px solid var(--color-border)",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <button
          onClick={toggleTheme}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "12px",
            borderRadius: 12,
            cursor: "pointer",
            border: "none",
            backgroundColor: "transparent",
            color: "var(--color-muted)",
            transition: "all 0.2s ease",
            whiteSpace: "nowrap",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor =
              "var(--color-surface-hover)";
            e.currentTarget.style.color = "var(--color-text)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
            e.currentTarget.style.color = "var(--color-muted)";
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 24,
              flexShrink: 0,
            }}
          >
            {isLight ? <Moon size={20} /> : <Sun size={20} />}
          </div>
          <span
            style={{
              ...t.labelLg,
              opacity: isExpanded ? 1 : 0,
              transition: "opacity 0.2s ease",
            }}
          >
            {isLight ? "Dark Mode" : "Light Mode"}
          </span>
        </button>

        {/* User Account Info block */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginTop: 8,
            padding: "8px",
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              flexShrink: 0,
              backgroundColor: "var(--color-accent)",
              color: "var(--color-bg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              ...t.titleMd,
              fontWeight: 700,
            }}
          >
            {adminUser?.username?.[0]?.toUpperCase() || "A"}
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              whiteSpace: "nowrap",
              opacity: isExpanded ? 1 : 0,
              transition: "opacity 0.2s ease",
            }}
          >
            <span style={{ ...t.labelLg, color: "var(--color-text)" }}>
              {adminUser?.username}
            </span>
            <span style={{ ...t.bodySm, color: "var(--color-muted)" }}>
              Administrator
            </span>
          </div>
        </div>
        <button
          onClick={onLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "12px",
            borderRadius: 12,
            cursor: "pointer",
            border: "none",
            backgroundColor: "transparent",
            color: "var(--color-muted)",
            transition: "all 0.2s ease",
            whiteSpace: "nowrap",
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
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 24,
              flexShrink: 0,
            }}
          >
            <LogOut size={20} />
          </div>
          <span
            style={{
              ...t.labelLg,
              opacity: isExpanded ? 1 : 0,
              transition: "opacity 0.2s ease",
            }}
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
  useEffect(() => setMounted(true), []);

  return (
    <div
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        padding: "20px",
        borderRadius: 24,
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
          borderRadius: 16,
          backgroundColor: "var(--color-bg)",
          border: "1px solid var(--color-border)",
          color: "var(--color-accent)",
          display: "flex",
        }}
      >
        <Icon size={24} />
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

// ─── Modals ────────────────────────────────────────────────────────────────────
const RerunModal = ({ event, onClose, onConfirm, loading, isOpen = true }) => {
  const [allowNew, setAllowNew] = useState(true);
  return (
    <ModalOverlay isOpen={isOpen} onClose={onClose}>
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
            Reactivate Event
          </h2>
          <button
            onClick={onClose}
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
          style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 24 }}
        >
          Reactivating{" "}
          <span style={{ color: "var(--color-text)", fontWeight: 600 }}>
            {event?.displayName}
          </span>
          . Choose how previous registrations are handled.
        </p>
        <div
          style={{
            backgroundColor: "var(--color-bg)",
            padding: 20,
            borderRadius: 16,
            marginBottom: 24,
          }}
        >
          <p
            style={{
              ...t.labelSm,
              color: "var(--color-muted)",
              marginBottom: 12,
            }}
          >
            Allow new registrations?
          </p>
          <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
            {[true, false].map((val) => (
              <button
                key={String(val)}
                onClick={() => setAllowNew(val)}
                style={{
                  flex: 1,
                  padding: "12px",
                  borderRadius: 12,
                  ...t.labelLg,
                  border: "none",
                  cursor: "pointer",
                  backgroundColor:
                    allowNew === val
                      ? "var(--color-accent)"
                      : "var(--color-surface)",
                  color:
                    allowNew === val ? "var(--color-bg)" : "var(--color-muted)",
                  border:
                    allowNew === val
                      ? "1px solid transparent"
                      : "1px solid var(--color-border)",
                  transition: `all 0.3s ${spring}`,
                }}
              >
                {val ? "Yes" : "No"}
              </button>
            ))}
          </div>
          <p style={{ ...t.bodySm, color: "var(--color-muted)" }}>
            {allowNew
              ? "All guests may register again in the new session."
              : "Previously registered guests will remain locked."}
          </p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <ActionBtn
            onClick={() => onConfirm(allowNew)}
            disabled={loading}
            variant="primary"
            style={{ flex: 1 }}
          >
            {loading ? "Processing..." : "Confirm"}
          </ActionBtn>
          <ActionBtn onClick={onClose} style={{ flex: 1 }}>
            Cancel
          </ActionBtn>
        </div>
      </Card>
    </ModalOverlay>
  );
};

const PasswordModal = ({ username, onClose, onConfirm, isOpen = true }) => {
  const [pw1, setPw1] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!pw1 || !pw2) return setError("Both fields are required.");
    if (pw1 !== pw2) return setError("Passwords do not match.");
    setError("");
    setLoading(true);
    await onConfirm(username, pw1);
    setLoading(false);
  };

  return (
    <ModalOverlay isOpen={isOpen} onClose={onClose}>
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
            Update Password
          </h2>
          <button
            onClick={onClose}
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
          style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 24 }}
        >
          Setting new password for{" "}
          <span style={{ color: "var(--color-accent)", fontWeight: 600 }}>
            {username}
          </span>
        </p>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            marginBottom: 24,
          }}
        >
          <M3Input
            type={show ? "text" : "password"}
            value={pw1}
            onChange={(e) => setPw1(e.target.value)}
            placeholder="New Password"
            showToggle={show}
            onToggleShow={() => setShow(!show)}
          />
          <M3Input
            type={show ? "text" : "password"}
            value={pw2}
            onChange={(e) => setPw2(e.target.value)}
            placeholder="Confirm Password"
          />
        </div>
        {error && (
          <p
            style={{
              ...t.labelMd,
              color: "#ef4444",
              backgroundColor: "rgba(239,68,68,0.1)",
              padding: "10px",
              borderRadius: 8,
              marginBottom: 16,
            }}
          >
            {error}
          </p>
        )}
        <ActionBtn
          onClick={handleSubmit}
          disabled={loading}
          variant="primary"
          style={{ width: "100%" }}
        >
          {loading ? "Saving..." : "Update Password"}
        </ActionBtn>
      </Card>
    </ModalOverlay>
  );
};

const RemoveModal = ({ username, onClose, onConfirm, isOpen = true }) => {
  const [loading, setLoading] = useState(false);
  const handleConfirm = async () => {
    setLoading(true);
    await onConfirm(username);
    setLoading(false);
  };

  return (
    <ModalOverlay isOpen={isOpen} onClose={onClose}>
      <Card style={{ padding: 32, textAlign: "center" }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            backgroundColor: "rgba(239,68,68,0.1)",
            color: "#ef4444",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 24px",
          }}
        >
          <AlertTriangle size={32} />
        </div>
        <h2
          style={{ ...t.titleLg, color: "var(--color-text)", marginBottom: 12 }}
        >
          Remove Admin?
        </h2>
        <p
          style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 32 }}
        >
          Are you sure you want to remove{" "}
          <span style={{ color: "#ef4444", fontWeight: 600 }}>{username}</span>?
          This action cannot be undone.
        </p>
        <div style={{ display: "flex", gap: 12 }}>
          <ActionBtn
            onClick={handleConfirm}
            disabled={loading}
            variant="danger"
            style={{ flex: 1 }}
          >
            {loading ? "Removing..." : "Yes, Remove"}
          </ActionBtn>
          <ActionBtn onClick={onClose} style={{ flex: 1 }}>
            Cancel
          </ActionBtn>
        </div>
      </Card>
    </ModalOverlay>
  );
};

const AddAdminModal = ({ onClose, onConfirm, isOpen = true }) => {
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
    <ModalOverlay isOpen={isOpen} onClose={onClose}>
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
            Add New Admin
          </h2>
          <button
            onClick={onClose}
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
          style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 24 }}
        >
          Create a new administrator account with full system access.
        </p>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            marginBottom: 24,
          }}
        >
          <M3Input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            autoFocus
          />
          <M3Input
            type={show ? "text" : "password"}
            value={pw1}
            onChange={(e) => setPw1(e.target.value)}
            placeholder="Password"
            showToggle={show}
            onToggleShow={() => setShow(!show)}
          />
          <M3Input
            type={show ? "text" : "password"}
            value={pw2}
            onChange={(e) => setPw2(e.target.value)}
            placeholder="Confirm Password"
          />
        </div>
        {error && (
          <p
            style={{
              ...t.labelMd,
              color: "#ef4444",
              backgroundColor: "rgba(239,68,68,0.1)",
              padding: "10px",
              borderRadius: 8,
              marginBottom: 16,
            }}
          >
            {error}
          </p>
        )}
        <ActionBtn
          onClick={handleSubmit}
          disabled={loading}
          variant="primary"
          style={{ width: "100%" }}
        >
          {loading ? "Creating..." : "Create Account"}
        </ActionBtn>
      </Card>
    </ModalOverlay>
  );
};

// ─── Settings Page ─────────────────────────────────────────────────────────────
const SettingsPage = () => {
  const [users, setUsers] = useState([]);
  const appVersion = import.meta.env.VITE_APP_VERSION || "Unknown Version";
  const [passwordTarget, setPasswordTarget] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchUsers = () =>
    fetch(`${SERVER_URL}/api/admin/users`)
      .then((r) => r.json())
      .then(setUsers)
      .catch(console.error);
  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddAdmin = async (newUsername, newPassword) => {
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: newUsername, password: newPassword }),
      });
      if (res.ok) {
        setIsAddModalOpen(false);
        fetchUsers();
      } else alert((await res.json()).error || "Failed to create new admin.");
    } catch (err) {
      alert("Network Error: Could not reach the server.");
    }
  };

  const handleUpdatePassword = async (username, newPassword) => {
    const res = await fetch(`${SERVER_URL}/api/admin/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, newPassword }),
    });
    if (res.ok) {
      setPasswordTarget(null);
      alert("Password updated successfully.");
    } else alert("Failed to update password.");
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
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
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
              ...t.displayMd,
              color: "var(--color-text)",
              marginBottom: 8,
            }}
          >
            Settings
          </h1>
          <p style={{ ...t.bodyMd, color: "var(--color-muted)" }}>
            Manage administrator accounts
          </p>
        </div>
        <ActionBtn onClick={() => setIsAddModalOpen(true)} variant="primary">
          <UserPlus size={18} /> Add Admin
        </ActionBtn>
      </div>

      <Card style={{ padding: 0, overflow: "hidden" }}>
        <div
          style={{
            display: "flex",
            padding: "16px 24px",
            backgroundColor: "var(--color-bg)",
            borderBottom: "1px solid var(--color-border)",
          }}
        >
          <p style={{ flex: 1, ...t.labelSm, color: "var(--color-muted)" }}>
            Username
          </p>
          <p
            style={{
              width: 180,
              textAlign: "right",
              ...t.labelSm,
              color: "var(--color-muted)",
            }}
          >
            Actions
          </p>
        </div>
        <div>
          {users.length === 0 ? (
            <p
              style={{
                textAlign: "center",
                padding: 40,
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
                  padding: "16px 24px",
                  borderBottom:
                    i === users.length - 1
                      ? "none"
                      : "1px solid var(--color-border)",
                  transition: `background-color 0.2s ease`,
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    "var(--color-surface-hover)")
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
                    gap: 16,
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      backgroundColor: "rgba(0,0,0,0.05)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--color-text)",
                      ...t.titleLg,
                    }}
                  >
                    {u.username[0].toUpperCase()}
                  </div>
                  <div>
                    <p style={{ ...t.titleMd, color: "var(--color-text)" }}>
                      {u.username}
                    </p>
                    <p style={{ ...t.bodySm, color: "var(--color-muted)" }}>
                      Created {new Date(u.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div
                  style={{
                    width: 180,
                    display: "flex",
                    gap: 12,
                    justifyContent: "flex-end",
                  }}
                >
                  <button
                    onClick={() => setPasswordTarget(u.username)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--color-muted)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      ...t.labelMd,
                      transition: "color 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "var(--color-accent)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "var(--color-muted)")
                    }
                  >
                    <KeyRound size={14} /> Update
                  </button>
                  <button
                    onClick={() => setRemoveTarget(u.username)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--color-muted)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      ...t.labelMd,
                      transition: "color 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "#ef4444")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "var(--color-muted)")
                    }
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
      <Card style={{ padding: 32 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div>
            <h2
              style={{
                ...t.titleLg,
                color: "var(--color-text)",
                marginBottom: 8,
              }}
            >
              System Information
            </h2>

            <p style={{ ...t.bodyMd, color: "var(--color-muted)" }}>
              Application build and architecture details
            </p>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
              paddingTop: 12,
            }}
          >
            <div>
              <p style={{ ...t.labelSm, color: "var(--color-muted)" }}>
                SOFTWARE VERSION
              </p>
              <p style={{ ...t.titleMd, color: "var(--color-text)" }}>
                V{appVersion}
              </p>
            </div>

            <div>
              <p style={{ ...t.labelSm, color: "var(--color-muted)" }}>
                ARCHITECTURE
              </p>
              <p style={{ ...t.titleMd, color: "var(--color-text)" }}>
                Enterprise Relational Mode (Local Network)
              </p>
            </div>

            <div
              style={{
                borderTop: "1px solid var(--color-border)",
                paddingTop: 16,
                marginTop: 8,
              }}
            >
              <p
                style={{
                  ...t.labelSm,
                  color: "var(--color-muted)",
                  marginBottom: 6,
                }}
              >
                DEVELOPMENT & ARCHITECTURE
              </p>

              <p style={{ ...t.titleMd, color: "var(--color-text)" }}>
                Architected and developed by Dhan Micheal Tamparong
              </p>
            </div>
          </div>
        </div>
      </Card>

      {isAddModalOpen && (
        <ModalOverlay
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
        >
          <AddAdminModal
            onClose={() => setIsAddModalOpen(false)}
            onConfirm={handleAddAdmin}
          />
        </ModalOverlay>
      )}
      {passwordTarget && (
        <ModalOverlay
          isOpen={!!passwordTarget}
          onClose={() => setPasswordTarget(null)}
        >
          <PasswordModal
            username={passwordTarget}
            onClose={() => setPasswordTarget(null)}
            onConfirm={handleUpdatePassword}
          />
        </ModalOverlay>
      )}
      {removeTarget && (
        <ModalOverlay
          isOpen={!!removeTarget}
          onClose={() => setRemoveTarget(null)}
        >
          <RemoveModal
            username={removeTarget}
            onClose={() => setRemoveTarget(null)}
            onConfirm={handleRemove}
          />
        </ModalOverlay>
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
        setGlobalStats((prev) => ({ ...prev, totalEvents: events.length }));
      })
      .catch(console.error);

    fetch(`${SERVER_URL}/api/admin/stats`)
      .then((r) => r.json())
      .then((data) => {
        setGlobalStats((prev) => ({
          ...prev,
          allTimeGuests: data.attendees ?? 0,
          avgTurnout: data.percentQuota != null ? `${data.percentQuota}%` : "—",
        }));
      })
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
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      {/* Row 1: Title */}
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
              ...t.displayMd,
              color: "var(--color-text)",
              marginBottom: 8,
            }}
          >
            System Hub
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
      </div>

      {/* Row 2: Stat cards + Start New Event */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 24,
        }}
      >
        <StatCard
          icon={Calendar}
          label="Total Events Hosted"
          value={globalStats.totalEvents}
          delay="0s"
        />
        <StatCard
          icon={Users}
          label="All-Time Guests"
          value={globalStats.allTimeGuests}
          delay="0.1s"
        />
        <StatCard
          icon={BarChart2}
          label="Avg Turnout Rate"
          value={globalStats.avgTurnout}
          delay="0.2s"
        />

        <button
          onClick={() => navigate("/admin/setup")}
          style={{
            backgroundColor: "var(--color-accent)",
            border: "none",
            padding: "20px",
            borderRadius: 24,
            display: "flex",
            alignItems: "center",
            gap: 16,
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
            cursor: "pointer",
            textAlign: "left",
            transition: `all 0.3s ${spring}`,
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.transform = "translateY(-4px)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.transform = "translateY(0)")
          }
          onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.96)")}
          onMouseUp={(e) =>
            (e.currentTarget.style.transform = "translateY(-4px)")
          }
        >
          <div
            style={{
              padding: "14px",
              borderRadius: 16,
              backgroundColor: "rgba(0,0,0,0.15)",
              color: "var(--color-bg)",
              display: "flex",
            }}
          >
            <PlusCircle size={24} />
          </div>
          <div>
            <p
              style={{
                ...t.labelSm,
                color: "var(--color-bg)",
                opacity: 0.8,
                marginBottom: 4,
              }}
            >
              Quick Action
            </p>
            <p style={{ ...t.headlineSm, color: "var(--color-bg)" }}>
              Start Event
            </p>
          </div>
        </button>
      </div>

      {/* Row 3: Previous Events Table */}
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <div
          style={{
            display: "flex",
            padding: "16px 24px",
            backgroundColor: "var(--color-bg)",
            borderBottom: "1px solid var(--color-border)",
          }}
        >
          <p style={{ flex: 1, ...t.labelSm, color: "var(--color-muted)" }}>
            Event Name
          </p>
          <p style={{ width: 140, ...t.labelSm, color: "var(--color-muted)" }}>
            Event Date
          </p>
          <p
            style={{
              width: 180,
              textAlign: "right",
              ...t.labelSm,
              color: "var(--color-muted)",
            }}
          >
            Actions
          </p>
        </div>
        <div style={{ maxHeight: 400, overflowY: "auto" }}>
          {oldEvents.length === 0 ? (
            <p
              style={{
                textAlign: "center",
                padding: 40,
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
                  padding: "16px 24px",
                  borderBottom:
                    i === oldEvents.length - 1
                      ? "none"
                      : "1px solid var(--color-border)",
                  transition: `background-color 0.2s ease`,
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    "var(--color-surface-hover)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = "transparent")
                }
              >
                <div style={{ flex: 1, overflow: "hidden", paddingRight: 16 }}>
                  <p
                    style={{
                      ...t.titleMd,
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
                    width: 140,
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
                    width: 180,
                    display: "flex",
                    gap: 12,
                    justifyContent: "flex-end",
                  }}
                >
                  <button
                    onClick={() => setRerunTarget(ev)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--color-muted)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      ...t.labelMd,
                      transition: "color 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "var(--color-accent)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "var(--color-muted)")
                    }
                  >
                    <RotateCw size={14} /> Reactivate
                  </button>
                  <button
                    onClick={() =>
                      navigate(
                        `/admin/event-monitor?event=${encodeURIComponent(ev.name)}&readonly=true`,
                      )
                    }
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--color-muted)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      ...t.labelMd,
                      transition: "color 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "var(--color-accent)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "var(--color-muted)")
                    }
                  >
                    <ExternalLink size={14} /> Report
                  </button>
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

// ─── AdminDashboard (Root) ─────────────────────────────────────────────────────
const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activePage, setActivePage] = useState("home");
  const [isLight, setIsLight] = useState(false);
  const [adminUser, setAdminUser] = useState(null);

  // CRITICAL FIX: Force Electron drag-region recalculation after component mount
  useElectronDragRegionFix([]);

  useEffect(() => {
    const user = localStorage.getItem("adminUser");
    if (!user) navigate("/admin");
    else setAdminUser(JSON.parse(user));
  }, [navigate]);

  const toggleTheme = () => {
    setIsLight(!isLight);
    document.documentElement.classList.toggle("light-mode");
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/admin");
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
        onLogout={handleLogout}
      />

      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Main scrollable content area taking up the full remaining screen */}
        <div style={{ flex: 1, overflowY: "auto", padding: "56px 40px" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>
            {activePage === "home" && <HomePage navigate={navigate} />}
            {activePage === "settings" && <SettingsPage />}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
