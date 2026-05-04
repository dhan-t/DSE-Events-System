import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import dse_new_logo from "../assets/dse_new_logo.png";
import { ShieldCheck, Users, ChevronRight } from "lucide-react";

// ─── Animation Config ─────────────────────────────────────────────────────────
const spring = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";

// ─── Typography scale (Material 3) ───────────────────────────────────────────
const f = { fontFamily: "var(--font-body, 'Roboto', sans-serif)" };

const t = {
  displayMd: { ...f, fontSize: 44, fontWeight: 400, lineHeight: "52px" },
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
// Upgraded to act as a clickable portal button with hover/press animations
const PortalCard = ({ title, desc, icon: Icon, onClick, delay = "0s" }) => {
  const [mounted, setMounted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsPressed(false);
      }}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      style={{
        backgroundColor: isHovered
          ? "var(--color-surface-hover)"
          : "var(--color-surface)",
        border: `1.5px solid ${isHovered ? "var(--color-accent)" : "var(--color-border)"}`,
        borderRadius: 24,
        padding: "40px 32px",
        width: "100%",
        textAlign: "left",
        cursor: "pointer",
        position: "relative",
        overflow: "hidden",
        boxShadow: isHovered
          ? "0 12px 32px rgba(0,0,0,0.15)"
          : "0 4px 16px rgba(0,0,0,0.05)",
        // Complex Spring Animations (Mount -> Hover -> Press)
        opacity: mounted ? 1 : 0,
        transform: mounted
          ? isPressed
            ? "scale(0.97)"
            : isHovered
              ? "scale(1.02) translateY(-4px)"
              : "scale(1) translateY(0)"
          : "translateY(30px) scale(0.9)",
        transition: `all 0.4s ${spring} ${mounted ? "0s" : delay}, background-color 0.3s ease`,
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 16,
          backgroundColor: isHovered
            ? "var(--color-accent)"
            : "rgba(0,0,0,0.05)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 24,
          transition: "all 0.3s ease",
        }}
      >
        <Icon
          size={32}
          style={{
            color: isHovered ? "var(--color-bg)" : "var(--color-accent)",
            transition: "color 0.3s ease",
          }}
        />
      </div>

      <h2
        style={{ ...t.titleLg, color: "var(--color-text)", marginBottom: 12 }}
      >
        {title}
      </h2>
      <p
        style={{
          ...t.bodyMd,
          color: "var(--color-muted)",
          marginBottom: 32,
          minHeight: 40,
        }}
      >
        {desc}
      </p>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          ...t.labelLg,
          color: "var(--color-accent)",
          transform: isHovered ? "translateX(4px)" : "translateX(0)",
          transition: `transform 0.3s ${spring}`,
        }}
      >
        Access Portal <ChevronRight size={16} />
      </div>
    </button>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const Landing = () => {
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "var(--color-bg)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        overflowY: "auto",
        ...f,
      }}
    >
      <div style={{ width: "100%", maxWidth: 900, margin: "auto" }}>
        {/* Animated Header */}
        <div
          style={{
            textAlign: "center",
            marginBottom: 64,
            opacity: mounted ? 1 : 0,
            transform: mounted ? "translateY(0)" : "translateY(-20px)",
            transition: `all 0.6s ${spring}`,
          }}
        >
          <img
            src={dse_new_logo}
            alt="DSE Logo"
            style={{ width: 120, margin: "0 auto 24px" }}
          />
          <h1
            style={{
              ...t.displayMd,
              color: "var(--color-text)",
              marginBottom: 12,
              fontWeight: 600,
            }}
          >
            DSE (BSP) Credit Cooperative
          </h1>
          <p style={{ ...t.titleMd, color: "var(--color-muted)" }}>
            Unified Event Registration Platform
          </p>
        </div>

        {/* Portal Selection Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 24,
          }}
        >
          <PortalCard
            title="Administrator Portal"
            desc="Manage attendee data, coordinate operators, and monitor the event workflow in real-time."
            icon={ShieldCheck}
            onClick={() => navigate("/admin")}
            delay="0.1s" // Staggered entry animation
          />

          <PortalCard
            title="Registration Station"
            desc="Process attendee registrations with photo capture and signature collection."
            icon={Users}
            onClick={() => navigate("/register")}
            delay="0.2s" // Staggered entry animation
          />
        </div>
      </div>
    </div>
  );
};

export default Landing;
