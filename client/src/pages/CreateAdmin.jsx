import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldPlus, Eye, EyeOff, Loader2, User, Lock } from "lucide-react";
import { SERVER_URL } from "../config/server";

// ─── Animation Config ─────────────────────────────────────────────────────────
const spring = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";

// ─── Typography scale (Material 3) ───────────────────────────────────────────
const f = { fontFamily: "var(--font-body, 'Roboto', sans-serif)" };

const t = {
  headlineSm: { ...f, fontSize: 24, fontWeight: 600, lineHeight: "32px" },
  titleLg: { ...f, fontSize: 22, fontWeight: 500, lineHeight: "28px" },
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
    fontWeight: 600,
    lineHeight: "16px",
    letterSpacing: "0.5px",
    textTransform: "uppercase",
  },
};

// ─── M3 Animated Surface Card ────────────────────────────────────────────────
const Card = ({ children, style = {}, maxWidth = 420 }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: 24,
        padding: "40px 32px",
        width: "100%",
        maxWidth,
        margin: "auto",
        boxShadow: "0 12px 32px rgba(0,0,0,0.1)",
        // Spring Mount Animation
        opacity: mounted ? 1 : 0,
        visibility: mounted ? "visible" : "hidden", // CRITICAL: Completely remove from hit-test when hidden
        transform: mounted
          ? "translateY(0) scale(1)"
          : "translateY(20px) scale(0.95)",
        transition: `opacity 0.3s ease, transform 0.6s ${spring}, visibility 0.3s ease, pointer-events 0s linear 0.3s`,
        // Disable pointer events while animating out
        pointerEvents: mounted ? "auto" : "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ─── M3 Animated Standard Input ───────────────────────────────────────────────
const M3Input = ({
  icon: Icon,
  value,
  onChange,
  placeholder,
  type = "text",
  autoFocus,
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 16px",
        borderRadius: 16,
        backgroundColor: "var(--color-bg)",
        border: `1.5px solid ${focused ? "var(--color-accent)" : "var(--color-border)"}`,
        transition: `all 0.3s ${spring}`,
      }}
    >
      {Icon && (
        <Icon
          size={18}
          style={{
            color: focused ? "var(--color-accent)" : "var(--color-muted)",
            flexShrink: 0,
            pointerEvents: "none",
            transition: `color 0.3s ease`,
          }}
        />
      )}
      <input
        type={type}
        value={value}
        required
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

// ─── M3 Animated Password Input (With Toggle) ─────────────────────────────────
const M3PasswordInput = ({ icon: Icon, value, onChange, placeholder }) => {
  const [focused, setFocused] = useState(false);
  const [showPass, setShowPass] = useState(false);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 16px",
        borderRadius: 16,
        backgroundColor: "var(--color-bg)",
        border: `1.5px solid ${focused ? "var(--color-accent)" : "var(--color-border)"}`,
        transition: `all 0.3s ${spring}`,
      }}
    >
      {Icon && (
        <Icon
          size={18}
          style={{
            color: focused ? "var(--color-accent)" : "var(--color-muted)",
            flexShrink: 0,
            pointerEvents: "none",
            transition: `color 0.3s ease`,
          }}
        />
      )}
      <input
        type={showPass ? "text" : "password"}
        value={value}
        required
        onChange={onChange}
        placeholder={placeholder}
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
      <button
        type="button"
        onClick={() => setShowPass(!showPass)}
        title={showPass ? "Hide Password" : "Show Password"}
        style={{
          background: "none",
          border: "none",
          padding: 0,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: showPass ? "var(--color-accent)" : "var(--color-muted)",
          transition: "color 0.2s ease, transform 0.2s ease",
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.color = "var(--color-accent)")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.color = showPass
            ? "var(--color-accent)"
            : "var(--color-muted)")
        }
        onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.9)")}
        onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  );
};

// ─── M3 Animated Filled Button ────────────────────────────────────────────────
const FilledBtn = ({
  onClick,
  children,
  disabled = false,
  loading = false,
  style = {},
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
        marginTop: 8,
        padding: "12px 24px",
        borderRadius: 100,
        border: "none",
        backgroundColor:
          disabled || loading ? "var(--color-border)" : "var(--color-accent)",
        color: disabled || loading ? "var(--color-muted)" : "var(--color-bg)",
        cursor: disabled || loading ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        transform: isPressed ? "scale(0.97)" : "scale(1)",
        transition: `transform 0.3s ${spring}, background-color 0.2s, opacity 0.2s`,
        WebkitAppRegion: "no-drag", // CRITICAL FIX: Prevent Electron drag blocking
        ...t.labelLg,
        ...style,
      }}
    >
      {loading ? <Loader2 size={18} className="animate-spin" /> : children}
    </button>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const CreateAdmin = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ─── CRITICAL FIX: Force focus management on mount ──────────────────────
  useEffect(() => {
    // Reset focus from any previous component
    document.body.focus();

    // Force a repaint to invalidate Electron's hit-test cache
    setTimeout(() => {
      const firstInput = document.querySelector('input[type="text"]');
      if (firstInput) {
        firstInput.focus();
      }
    }, 100);

    // Force Chromium to recalculate layout
    window.dispatchEvent(new Event("resize"));
  }, []);
  // ───────────────────────────────────────────────────────────────────────

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (res.ok) {
        alert("Administrator account created successfully.");
        // Force focus reset before navigating
        document.body.focus();
        navigate("/admin");
      } else {
        const err = await res.json();
        setError(err.error || "Failed to create account.");
      }
    } catch (err) {
      setError("Server connection failed.");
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
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 20,
              backgroundColor: "var(--color-surface-hover)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
            }}
          >
            <ShieldPlus size={36} style={{ color: "var(--color-accent)" }} />
          </div>
          <h1
            style={{
              ...t.headlineSm,
              color: "var(--color-text)",
              marginBottom: 4,
            }}
          >
            Create Admin Account
          </h1>
        </div>

        {/* REGISTRATION FORM */}
        <form
          onSubmit={handleCreate}
          style={{ display: "flex", flexDirection: "column", gap: 20 }}
        >
          {/* Error Message */}
          {error && (
            <div
              style={{
                padding: "12px 16px",
                borderRadius: 12,
                backgroundColor: "rgba(239, 68, 68, 0.1)", // Light Red
                border: "1px solid rgba(239, 68, 68, 0.3)",
                color: "#ef4444",
                ...t.labelMd,
                textAlign: "center",
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <M3Input
              icon={User}
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
            />

            <M3PasswordInput
              icon={Lock}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <FilledBtn
            disabled={!username || !password || loading}
            loading={loading}
          >
            {loading ? "Creating your account..." : "Create Account"}
          </FilledBtn>
        </form>
      </Card>
    </div>
  );
};

export default CreateAdmin;
