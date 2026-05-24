import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Wifi, Link } from "lucide-react";
const appVersion = import.meta.env.VITE_APP_VERSION || "Unknown Version";
const buildHash = import.meta.env.VITE_GIT_HASH || "unknown";

// ─── M3 Design Tokens & Typography ──────────────────────────────────────────
const spring = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";
const ease = "cubic-bezier(0.4, 0, 0.2, 1)";

const f = { fontFamily: "var(--font-body)" };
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
  labelSm: {
    ...f,
    fontSize: 11,
    fontWeight: 600,
    lineHeight: "16px",
    letterSpacing: "0.5px",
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
  onKeyDown,
  placeholder,
  autoFocus,
  hasError,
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
        border: `1.5px solid ${hasError ? "#ef4444" : focused ? "var(--color-accent)" : "var(--color-border)"}`,
        transition: `all 0.3s ${spring}`,
        boxShadow:
          focused && !hasError ? "0 0 0 4px rgba(242, 191, 2, 0.1)" : "none",
      }}
    >
      {Icon && (
        <Icon
          size={20}
          style={{
            color: hasError
              ? "#ef4444"
              : focused
                ? "var(--color-accent)"
                : "var(--color-muted)",
            flexShrink: 0,
            transition: "color 0.3s",
          }}
        />
      )}
      <input
        type="text"
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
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

// ─── Main TerminalSetup Component ─────────────────────────────────────────────
export default function TerminalSetup() {
  const navigate = useNavigate();
  const [ipInput, setIpInput] = useState("");
  const [error, setError] = useState("");

  const handleConnect = () => {
    const ip = ipInput.trim();

    if (!ip) {
      setError("Please enter Master Laptop IP or Hostname");
      return;
    }

    // Format the IP/Hostname with protocol and port
    let formattedIp = ip;
    if (
      !formattedIp.startsWith("http://") &&
      !formattedIp.startsWith("https://")
    ) {
      formattedIp = "http://" + formattedIp;
    }
    if (!formattedIp.includes(":5000")) {
      formattedIp = formattedIp + ":5000";
    }

    // Save to localStorage
    localStorage.setItem("masterUrl", formattedIp);

    // Navigate to Machine (registration) page where user enters workstation name
    navigate("/machine");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleConnect();
    }
  };

  return (
    <Shell>
      <Card style={{ textAlign: "center" }}>
        {/* Icon Header */}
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
          <Wifi size={32} strokeWidth={2} />
        </div>

        <h2
          style={{
            ...t.headlineSm,
            color: "var(--color-text)",
            marginBottom: 8,
          }}
        >
          Terminal Setup
        </h2>
        <p
          style={{
            ...t.bodyMd,
            color: "var(--color-muted)",
            marginBottom: error ? 16 : 32,
          }}
        >
          Connect to Master Laptop
        </p>
        {/* Automated Version Tag */}
        {/* Error Message */}
        {error && (
          <div
            style={{
              padding: "12px",
              backgroundColor: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              borderRadius: "12px",
              color: "#ef4444",
              marginBottom: 24,
              ...t.labelLg,
            }}
          >
            {error}
          </div>
        )}

        {/* Form Input */}
        <div style={{ marginBottom: 24, textAlign: "left" }}>
          <label
            style={{
              display: "block",
              ...t.labelSm,
              color: "var(--color-muted)",
              marginBottom: 8,
              textTransform: "uppercase",
            }}
          >
            Master Laptop IP / Hostname
          </label>
          <OutlinedInput
            icon={Link}
            value={ipInput}
            onChange={(e) => {
              setIpInput(e.target.value);
              setError("");
            }}
            onKeyDown={handleKeyPress}
            placeholder="e.g., 192.168.1.15"
            autoFocus
            hasError={!!error}
          />
        </div>

        {/* Action Button */}
        <FilledBtn onClick={handleConnect}>Connect Terminal</FilledBtn>

        {/* Footer Helper Text */}
        <p
          style={{
            ...t.labelSm,
            color: "var(--color-muted)",
            marginTop: 24,
            textTransform: "uppercase",
            lineHeight: 1.5,
          }}
        >
          Make sure the Master Laptop is running
          <br />
          and on the same network
        </p>

        <div>
          <p
            style={{
              ...t.labelSm,
              color: "var(--color-muted)",
              marginBottom: 6,
            }}
          >
            SOFTWARE VERSION
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <p style={{ ...t.titleMd, color: "var(--color-text)" }}>
              v{appVersion}
            </p>
            <span
              style={{
                fontFamily: "monospace",
                fontSize: 11,
                fontWeight: 600,
                color: "var(--color-muted)",
                backgroundColor: "var(--color-bg)",
                border: "1px solid var(--color-border)",
                padding: "2px 8px",
                borderRadius: 6,
                letterSpacing: "0.5px",
                textTransform: "uppercase",
              }}
            >
              {buildHash}
            </span>
          </div>
        </div>
      </Card>
    </Shell>
  );
}
