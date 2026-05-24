import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";
import Webcam from "react-webcam";
import SignatureCanvas from "react-signature-canvas";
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
  Check,
  ChevronRight,
  ChevronLeft,
  Search,
  User,
  IdCard,
  Briefcase,
  RotateCcw as Retake,
} from "lucide-react";
import { SERVER_URL, SOCKET_URL } from "../config/server";
import LiveRegistrationTable from "../components/admin/LiveRegistrationTable";

// ─── Design tokens ────────────────────────────────────────────────────────────
const spring = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";
const ease = "cubic-bezier(0.4, 0, 0.2, 1)";
const f = { fontFamily: "var(--font-body)" };
const t = {
  displayMd: {
    ...f,
    fontSize: 36,
    fontWeight: 900,
    lineHeight: "40px",
    textTransform: "uppercase",
  },
  headlineSm: { ...f, fontSize: 24, fontWeight: 600, lineHeight: "32px" },
  titleLg: { ...f, fontSize: 20, fontWeight: 600, lineHeight: "28px" },
  titleMd: { ...f, fontSize: 16, fontWeight: 500, lineHeight: "24px" },
  bodyLg: { ...f, fontSize: 16, fontWeight: 400, lineHeight: "24px" },
  bodyMd: { ...f, fontSize: 14, fontWeight: 400, lineHeight: "20px" },
  bodySm: { ...f, fontSize: 12, fontWeight: 400, lineHeight: "16px" },
  labelLg: { ...f, fontSize: 14, fontWeight: 600, lineHeight: "20px" },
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
    fontWeight: 700,
    lineHeight: "16px",
    letterSpacing: "0.5px",
    textTransform: "uppercase",
  },
};

// ─── Shared UI primitives ─────────────────────────────────────────────────────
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
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  let bg = "var(--color-surface)",
    border = "1px solid var(--color-border)",
    col = "var(--color-text)";
  if (variant === "primary") {
    bg = "var(--color-button-primary)";
    border = "1px solid transparent";
    col = "var(--color-bg)";
  }
  if (variant === "danger") {
    bg = "rgba(239,68,68,0.1)";
    border = "1px solid rgba(239,68,68,0.5)";
    col = "#ef4444";
  }
  if (variant === "success") {
    bg = "rgba(34,197,94,0.1)";
    border = "1px solid rgba(34,197,94,0.5)";
    col = "#22c55e";
  }
  if (variant === "warning") {
    bg = "rgba(245,158,11,0.1)";
    border = "1px solid rgba(245,158,11,0.5)";
    col = "#f59e0b";
  }
  if (hovered && !disabled) {
    if (variant === "surface") {
      bg = "var(--color-surface-hover)";
      col = "var(--color-accent)";
      border = "1px solid var(--color-accent)";
    }
    if (variant === "danger") bg = "rgba(239,68,68,0.2)";
    if (variant === "success") bg = "rgba(34,197,94,0.2)";
    if (variant === "warning") bg = "rgba(245,158,11,0.2)";
    if (variant === "primary") bg = "var(--color-button-primary-hover)";
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled}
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
        backgroundColor: bg,
        border,
        color: col,
        cursor: disabled ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        gap: 8,
        opacity: disabled ? 0.5 : 1,
        transform: pressed && !disabled ? "scale(0.96)" : "scale(1)",
        transition: `all 0.2s ${ease}`,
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
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${Math.min(progress, 100)}%`,
            height: "100%",
            backgroundColor: color,
            transition: "width 1s ease",
          }}
        />
      </div>
    )}
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// MANUAL ENTRY REGISTRATION FLOW
// A modal-native version of RegistrationForm — same visual language, same steps,
// but wrapped in an overlay instead of a full-screen kiosk layout.
// The stationId is hardcoded to "ADMIN_PANEL" so the backend flags it correctly.
// ═══════════════════════════════════════════════════════════════════════════════

const STEPS = ["Find", "Claim", "Verify", "Photo", "Signature"];

// Step progress indicator (same design as RegistrationForm)
const StepBar = ({ current }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginTop: 24,
    }}
  >
    {STEPS.map((label, i) => {
      const n = i + 1;
      const done = n < current;
      const active = n === current;
      return (
        <React.Fragment key={i}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
            }}
          >
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: done
                  ? "var(--color-accent)"
                  : active
                    ? "var(--color-surface)"
                    : "transparent",
                border: `2px solid ${done || active ? "var(--color-accent)" : "var(--color-border)"}`,
                transition: `all 0.3s ${spring}`,
              }}
            >
              {done ? (
                <Check
                  size={11}
                  strokeWidth={3}
                  style={{ color: "var(--color-bg)" }}
                />
              ) : (
                <span
                  style={{
                    ...t.labelMd,
                    fontSize: 10,
                    color: active
                      ? "var(--color-accent)"
                      : "var(--color-muted)",
                  }}
                >
                  {n}
                </span>
              )}
            </div>
            <span
              style={{
                ...t.labelMd,
                fontSize: 9,
                color:
                  active || done ? "var(--color-accent)" : "var(--color-muted)",
                opacity: active || done ? 1 : 0.5,
              }}
            >
              {label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              style={{
                height: 2,
                width: 24,
                marginBottom: 16,
                backgroundColor: done
                  ? "var(--color-accent)"
                  : "var(--color-border)",
                transition: "background-color 0.3s ease",
              }}
            />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

// Filled button (same visual as RegistrationForm's FilledBtn)
const FormBtn = ({ onClick, children, disabled = false, loading = false }) => {
  const [pressed, setPressed] = useState(false);
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      onMouseDown={() => !(disabled || loading) && setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      style={{
        width: "100%",
        marginTop: 16,
        padding: "10px 20px",
        borderRadius: 100,
        border: "none",
        backgroundColor:
          disabled || loading ? "var(--color-border)" : "var(--color-accent)",
        color: disabled || loading ? "var(--color-muted)" : "var(--color-bg)",
        cursor: disabled || loading ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        transform: pressed ? "scale(0.96)" : "scale(1)",
        transition: `transform 0.25s ${spring}`,
        ...t.labelLg,
      }}
    >
      {loading ? "Processing…" : children}
    </button>
  );
};

const BackBtn = ({ onClick }) => (
  <button
    onClick={onClick}
    style={{
      background: "none",
      border: "none",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: 4,
      color: "var(--color-muted)",
      padding: 0,
      marginBottom: 12,
      ...t.labelMd,
      opacity: 0.75,
      transition: "opacity 0.15s",
    }}
    onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
    onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.75")}
  >
    <ChevronLeft size={14} /> Back
  </button>
);

const ReadField = ({ icon: Icon, value }) => (
  <div
    style={{
      flex: 1,
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "10px 12px",
      borderRadius: 10,
      backgroundColor: "var(--color-bg)",
      border: "1px solid var(--color-border)",
      opacity: 0.75,
    }}
  >
    {Icon && (
      <Icon size={14} style={{ color: "var(--color-muted)", flexShrink: 0 }} />
    )}
    <span
      style={{
        ...t.bodyMd,
        color: "var(--color-text)",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      }}
    >
      {value || "—"}
    </span>
  </div>
);

// ── Step 0: Search ─────────────────────────────────────────────────────────────
const ManualSearch = ({ onSelect }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }
    const id = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${SERVER_URL}/api/guests/search?q=${encodeURIComponent(query)}`,
        );
        const data = await res.json();
        setResults(data);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 280);
    return () => clearTimeout(id);
  }, [query]);

  const handleKey = (e) => {
    if (e.key === "Enter" && results.length > 0 && results[0].attended !== 1)
      onSelect(results[0]);
  };

  return (
    <div>
      <p
        style={{ ...t.labelSm, color: "var(--color-accent)", marginBottom: 6 }}
      >
        Step 1 of 5
      </p>
      <h3 style={{ ...t.titleLg, color: "var(--color-text)", marginBottom: 4 }}>
        Find guest
      </h3>
      <p style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 16 }}>
        Search by name or employee ID. This entry will be flagged as
        admin-assisted.
      </p>

      <div style={{ position: "relative" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 16px",
            borderRadius: 14,
            backgroundColor: "var(--color-bg)",
            border: `1.5px solid ${focused ? "var(--color-accent)" : "var(--color-border)"}`,
            transition: `border-color 0.2s ${ease}`,
          }}
        >
          <Search
            size={16}
            style={{
              color: focused ? "var(--color-accent)" : "var(--color-muted)",
              flexShrink: 0,
            }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKey}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            placeholder="Name or employee ID…"
            autoFocus
            style={{
              background: "transparent",
              border: "none",
              outline: "none",
              flex: 1,
              ...t.bodyMd,
              color: "var(--color-text)",
            }}
          />
          {loading && (
            <span style={{ ...t.bodySm, color: "var(--color-muted)" }}>…</span>
          )}
        </div>

        {results.length > 0 && (
          <div
            style={{
              position: "absolute",
              top: "calc(100% + 6px)",
              left: 0,
              right: 0,
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: 14,
              overflow: "hidden",
              boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
              zIndex: 100,
            }}
          >
            {results.map((g, idx) => {
              const claimed = g.attended === 1;
              return (
                <button
                  key={g.clientId || idx}
                  onClick={() => !claimed && onSelect(g)}
                  disabled={claimed}
                  style={{
                    width: "100%",
                    padding: "11px 16px",
                    textAlign: "left",
                    border: "none",
                    borderBottom:
                      idx < results.length - 1
                        ? "1px solid var(--color-border)"
                        : "none",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    cursor: claimed ? "not-allowed" : "pointer",
                    backgroundColor: "transparent",
                    transition: `background-color 0.12s ${ease}`,
                  }}
                  onMouseEnter={(e) =>
                    !claimed &&
                    (e.currentTarget.style.backgroundColor =
                      "var(--color-surface-hover)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "transparent")
                  }
                >
                  <div>
                    <p
                      style={{
                        ...t.titleMd,
                        color: claimed
                          ? "var(--color-muted)"
                          : "var(--color-text)",
                        textDecoration: claimed ? "line-through" : "none",
                        marginBottom: 2,
                      }}
                    >
                      {g.name}
                    </p>
                    <p style={{ ...t.bodySm, color: "var(--color-muted)" }}>
                      {g.dept} · {g.id || "N/A"}
                    </p>
                  </div>
                  {claimed ? (
                    <span
                      style={{
                        ...t.labelMd,
                        color: "var(--color-muted)",
                        padding: "2px 8px",
                        borderRadius: 100,
                        border: "1px solid var(--color-border)",
                      }}
                    >
                      Claimed
                    </span>
                  ) : (
                    <ChevronRight
                      size={14}
                      style={{ color: "var(--color-muted)" }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
      <StepBar current={1} />
    </div>
  );
};

// ── Step 1: Claim type ─────────────────────────────────────────────────────────
const ManualClaim = ({ user, onChoice, onBack }) => {
  const [selected, setSelected] = useState(null);
  return (
    <div>
      <BackBtn onClick={onBack} />
      <p
        style={{ ...t.labelSm, color: "var(--color-accent)", marginBottom: 6 }}
      >
        Step 2 of 5
      </p>
      <h3 style={{ ...t.titleLg, color: "var(--color-text)", marginBottom: 4 }}>
        Claim type
      </h3>
      <p style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 16 }}>
        Is this guest checking in themselves, or are you registering on their
        behalf?
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {[
          { val: false, label: "Guest is present", sub: "Self claim" },
          {
            val: true,
            label: "Admin proxy entry",
            sub: "Authorized representative",
          },
        ].map(({ val, label, sub }) => {
          const sel = selected === val;
          return (
            <button
              key={String(val)}
              onClick={() => setSelected(val)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 14px",
                borderRadius: 14,
                textAlign: "left",
                border: "none",
                cursor: "pointer",
                border: `1.5px solid ${sel ? "var(--color-accent)" : "var(--color-border)"}`,
                backgroundColor: sel
                  ? "var(--color-accent)"
                  : "var(--color-bg)",
                transition: `all 0.2s ${spring}`,
              }}
            >
              <div>
                <p
                  style={{
                    ...t.titleMd,
                    color: sel ? "var(--color-bg)" : "var(--color-text)",
                    marginBottom: 2,
                  }}
                >
                  {label}
                </p>
                <p
                  style={{
                    ...t.bodySm,
                    color: sel
                      ? "rgba(255,255,255,0.65)"
                      : "var(--color-muted)",
                  }}
                >
                  {sub}
                </p>
              </div>
            </button>
          );
        })}
      </div>
      <FormBtn disabled={selected === null} onClick={() => onChoice(selected)}>
        Next <ChevronRight size={15} />
      </FormBtn>
      <StepBar current={2} />
    </div>
  );
};

// ── Step 2: Verify ─────────────────────────────────────────────────────────────
const ManualVerify = ({
  user,
  isProxy,
  repName,
  setRepName,
  onNext,
  onBack,
}) => {
  const canProceed = !isProxy || repName.trim().length > 0;
  return (
    <div>
      <BackBtn onClick={onBack} />
      <p
        style={{ ...t.labelSm, color: "var(--color-accent)", marginBottom: 6 }}
      >
        Step 3 of 5
      </p>
      <h3 style={{ ...t.titleLg, color: "var(--color-text)", marginBottom: 4 }}>
        Verify details
      </h3>
      <p style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 16 }}>
        Confirm these match the guest's ID.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <ReadField icon={User} value={user?.name} />
        <div style={{ display: "flex", gap: 8 }}>
          <ReadField icon={IdCard} value={user?.id} />
          <ReadField icon={Briefcase} value={user?.dept} />
        </div>
        {isProxy && (
          <div style={{ marginTop: 6 }}>
            <p
              style={{
                ...t.labelMd,
                color: "var(--color-accent)",
                marginBottom: 6,
              }}
            >
              Your name (representative)
            </p>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 12px",
                borderRadius: 10,
                backgroundColor: "var(--color-bg)",
                border: "1.5px solid var(--color-accent)",
              }}
            >
              <UserCheck
                size={14}
                style={{ color: "var(--color-accent)", flexShrink: 0 }}
              />
              <input
                type="text"
                value={repName}
                onChange={(e) => setRepName(e.target.value)}
                placeholder="Your full name…"
                autoFocus
                style={{
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  flex: 1,
                  ...t.bodyMd,
                  color: "var(--color-text)",
                }}
              />
            </div>
          </div>
        )}
      </div>
      <FormBtn disabled={!canProceed} onClick={onNext}>
        Next <ChevronRight size={15} />
      </FormBtn>
      <StepBar current={3} />
    </div>
  );
};

// ── Step 3: Photo (optional in admin bypass) ───────────────────────────────────
const ManualPhoto = ({ photo, setPhoto, onNext, onBack }) => {
  const webcamRef = useRef(null);
  const [previewing, setPreviewing] = useState(!!photo);
  const [cameraError, setCameraError] = useState(null);
  const [shutterPressed, setShutterPressed] = useState(false);

  const capture = useCallback(() => {
    const img = webcamRef.current?.getScreenshot();
    if (img) {
      setPhoto(img);
      setPreviewing(true);
    }
  }, [setPhoto]);

  return (
    <div>
      <BackBtn onClick={onBack} />
      <p
        style={{ ...t.labelSm, color: "var(--color-accent)", marginBottom: 6 }}
      >
        Step 4 of 5
      </p>
      <h3 style={{ ...t.titleLg, color: "var(--color-text)", marginBottom: 4 }}>
        Photo capture
      </h3>
      <p style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 14 }}>
        Optional — skip if the guest declines or camera is unavailable.
      </p>

      <div
        style={{
          position: "relative",
          borderRadius: 14,
          overflow: "hidden",
          backgroundColor: "#000",
          border: "1px solid var(--color-border)",
          aspectRatio: "4/3",
          marginBottom: 12,
        }}
      >
        {!previewing ? (
          cameraError ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(0,0,0,0.8)",
              }}
            >
              <p
                style={{
                  ...t.bodyMd,
                  color: "#ef4444",
                  textAlign: "center",
                  padding: 16,
                }}
              >
                {cameraError}
              </p>
              <button
                onClick={() => setCameraError(null)}
                style={{
                  marginTop: 8,
                  padding: "6px 20px",
                  backgroundColor: "var(--color-accent)",
                  color: "var(--color-bg)",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                  ...t.labelMd,
                }}
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                mirrored
                videoConstraints={{ facingMode: "user" }}
                onUserMediaError={() => setCameraError("Camera not available.")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  pointerEvents: "none",
                }}
              >
                <svg
                  viewBox="0 0 100 130"
                  style={{ width: "28%", opacity: 0.35 }}
                  fill="none"
                >
                  <ellipse
                    cx="50"
                    cy="48"
                    rx="28"
                    ry="38"
                    stroke="white"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                  />
                  <path
                    d="M 8 130 C 8 100, 92 100, 92 130"
                    stroke="white"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                  />
                </svg>
              </div>
            </>
          )
        ) : (
          <img
            src={photo}
            alt="Captured"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}
      </div>

      <div
        style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}
      >
        {!previewing ? (
          <button
            onClick={capture}
            onMouseDown={() => setShutterPressed(true)}
            onMouseUp={() => setShutterPressed(false)}
            onMouseLeave={() => setShutterPressed(false)}
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              backgroundColor: "#fff",
              border: "4px solid var(--color-border)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: shutterPressed ? "scale(0.85)" : "scale(1)",
              transition: `transform 0.2s ${spring}`,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                backgroundColor: "#fff",
                border: "2px solid rgba(0,0,0,0.08)",
              }}
            />
          </button>
        ) : (
          <button
            onClick={() => {
              setPhoto(null);
              setPreviewing(false);
            }}
            onMouseDown={() => setShutterPressed(true)}
            onMouseUp={() => setShutterPressed(false)}
            onMouseLeave={() => setShutterPressed(false)}
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              backgroundColor: "#ef4444",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: shutterPressed ? "scale(0.88)" : "scale(1)",
              transition: `transform 0.2s ${spring}`,
            }}
          >
            <RotateCcw size={20} color="#fff" strokeWidth={2.5} />
          </button>
        )}
      </div>

      <FormBtn onClick={onNext}>
        {photo ? (
          <>
            Next <ChevronRight size={15} />
          </>
        ) : (
          "Skip photo →"
        )}
      </FormBtn>
      <StepBar current={4} />
    </div>
  );
};

// ── Step 4: Signature (optional) ───────────────────────────────────────────────
const ManualSignature = ({ setSignature, onNext, onBack, submitting }) => {
  const sigPad = useRef(null);
  const handleSave = () => {
    if (!sigPad.current || sigPad.current.isEmpty()) {
      setSignature(null);
      onNext(null);
      return;
    }
    const dataUrl = sigPad.current.getCanvas().toDataURL("image/png");
    setSignature(dataUrl);
    onNext(dataUrl);
  };
  return (
    <div>
      <BackBtn onClick={onBack} />
      <p
        style={{ ...t.labelSm, color: "var(--color-accent)", marginBottom: 6 }}
      >
        Step 5 of 5
      </p>
      <h3 style={{ ...t.titleLg, color: "var(--color-text)", marginBottom: 4 }}>
        Signature
      </h3>
      <p style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 14 }}>
        Optional — guest may sign or skip.
      </p>
      <div
        style={{
          position: "relative",
          borderRadius: 12,
          overflow: "hidden",
          border: "1.5px dashed var(--color-border)",
          backgroundColor: "#fff",
          height: 150,
          cursor: "crosshair",
          marginBottom: 6,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            bottom: "30%",
            height: 1,
            backgroundColor: "rgba(0,0,0,0.09)",
            pointerEvents: "none",
          }}
        />
        <SignatureCanvas
          ref={sigPad}
          penColor="#1a1a1a"
          backgroundColor="rgba(255,255,255,1)"
          canvasProps={{
            style: { width: "100%", height: "100%", display: "block" },
          }}
        />
      </div>
      <button
        onClick={() => sigPad.current?.clear()}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          ...t.labelMd,
          color: "var(--color-muted)",
          padding: "6px 10px",
        }}
      >
        Clear pad
      </button>
      <FormBtn onClick={handleSave} loading={submitting}>
        Complete registration
      </FormBtn>
      <StepBar current={5} />
    </div>
  );
};

// ── Manual Entry Modal (orchestrator) ─────────────────────────────────────────
const ManualEntryModal = ({ onClose, onRegistered }) => {
  const [step, setStep] = useState(0);
  const [user, setUser] = useState(null);
  const [isProxy, setIsProxy] = useState(false);
  const [repName, setRepName] = useState("");
  const [photo, setPhoto] = useState(null);
  const [signature, setSignature] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 20);
    return () => clearTimeout(id);
  }, []);

  const handleSubmit = async (finalSig) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: user.clientId,
          isProxy,
          representativeName: isProxy ? repName : "",
          photo,
          signature: typeof finalSig === "string" ? finalSig : null,
          // ADMIN_PANEL stationId tells the backend this is an admin-assisted entry
          stationId: "ADMIN_PANEL",
          isAdminBypass: true,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Registration failed.");
        return;
      }
      onRegistered?.();
      onClose();
    } catch {
      alert("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setStep(0);
    setUser(null);
    setIsProxy(false);
    setRepName("");
    setPhoto(null);
    setSignature(null);
  };

  return (
    // Overlay — clicking outside closes
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        backgroundColor: `rgba(0,0,0,${mounted ? 0.55 : 0})`,
        backdropFilter: mounted ? "blur(4px)" : "none",
        transition: `all 0.3s ${ease}`,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          opacity: mounted ? 1 : 0,
          transform: mounted
            ? "scale(1) translateY(0)"
            : "scale(0.95) translateY(16px)",
          transition: `all 0.4s ${spring}`,
        }}
      >
        <div
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: 24,
            padding: "28px 28px 24px",
            maxHeight: "90vh",
            overflowY: "auto",
          }}
        >
          {/* Modal header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor:
                    "color-mix(in srgb, var(--color-accent) 15%, transparent)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <UserPlus size={18} style={{ color: "var(--color-accent)" }} />
              </div>
              <div>
                <p style={{ ...t.labelSm, color: "var(--color-accent)" }}>
                  Admin panel
                </p>
                <p style={{ ...t.titleMd, color: "var(--color-text)" }}>
                  Manual entry
                </p>
              </div>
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

          {/* Notice banner — always visible so admin knows this is flagged */}
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              backgroundColor: "rgba(245,158,11,0.08)",
              border: "1px solid rgba(245,158,11,0.25)",
              marginBottom: 20,
            }}
          >
            <p style={{ ...t.bodySm, color: "#f59e0b" }}>
              This registration will be flagged as <strong>ADMIN_PANEL</strong>{" "}
              in the attendance log. Use only for hardware failures or VIP
              bypass.
            </p>
          </div>

          {/* Steps */}
          {step === 0 && (
            <ManualSearch
              onSelect={(g) => {
                setUser(g);
                setStep(1);
              }}
            />
          )}
          {step === 1 && (
            <ManualClaim
              user={user}
              onChoice={(p) => {
                setIsProxy(p);
                setStep(2);
              }}
              onBack={() => {
                reset();
              }}
            />
          )}
          {step === 2 && (
            <ManualVerify
              user={user}
              isProxy={isProxy}
              repName={repName}
              setRepName={setRepName}
              onNext={() => setStep(3)}
              onBack={() => setStep(1)}
            />
          )}
          {step === 3 && (
            <ManualPhoto
              photo={photo}
              setPhoto={setPhoto}
              onNext={() => setStep(4)}
              onBack={() => setStep(2)}
            />
          )}
          {step === 4 && (
            <ManualSignature
              setSignature={setSignature}
              onNext={handleSubmit}
              onBack={() => setStep(3)}
              submitting={submitting}
            />
          )}
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN EVENT DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════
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
    uptime: null,
    attendees: 0,
    percentQuota: 0,
    proxies: 0,
  });
  const [endingEvent, setEndingEvent] = useState(false);
  const [isFrozen, setIsFrozen] = useState(false);
  const [isManualEntryOpen, setIsManualEntryOpen] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("adminUser")) navigate("/admin");
    socketRef.current = io(SOCKET_URL);

    const loadInitialData = async () => {
      try {
        const stateRes = await fetch(`${SERVER_URL}/api/admin/current-state`);
        const state = await stateRes.json();
        setCurrentEvent({
          name: state.eventName || "No Event Loaded",
          date: state.eventDate || "",
          status: state.eventStatus || "empty",
        });
        // Sync frozen state from server on mount
        setIsFrozen(state.isFrozen || false);

        const [regRes, histRes] = await Promise.all([
          fetch(`${SERVER_URL}/api/admin/registrations`).then((r) => r.json()),
          fetch(`${SERVER_URL}/api/admin/machine-history`).then((r) =>
            r.json(),
          ),
        ]);
        setRegistrations(regRes.filter((u) => u.attended === 1));
        setMachineHistory(histRes);
      } catch (err) {
        console.error("Init error:", err);
      }
    };
    loadInitialData();

    const ticker = setInterval(() => {
      fetch(`${SERVER_URL}/api/admin/stats`)
        .then((r) => r.json())
        .then(setStats)
        .catch(() => {});
    }, 2000);

    socketRef.current.on("new_registration", (user) =>
      setRegistrations((prev) => {
        // Prevent duplicates if the socket fires before the state update
        if (prev.some((r) => r.clientId === user.clientId)) return prev;
        return [user, ...prev];
      }),
    );
    socketRef.current.on("update_machines", () => {
      fetch(`${SERVER_URL}/api/admin/machine-history`)
        .then((r) => r.json())
        .then(setMachineHistory)
        .catch(() => {});
    });
    // Sync freeze state when another admin changes it
    socketRef.current.on("freeze_change", ({ isFrozen: f }) => setIsFrozen(f));

    return () => {
      socketRef.current?.disconnect();
      clearInterval(ticker);
    };
  }, [navigate]);

  const currentWorkstations = useMemo(() => {
    const unique = new Map();
    machineHistory.forEach((log) => {
      if (!unique.has(log.stationId)) unique.set(log.stationId, log);
    });
    return Array.from(unique.values());
  }, [machineHistory]);

  const handleStartEvent = async () => {
    const res = await fetch(`${SERVER_URL}/api/admin/start-event`, {
      method: "POST",
    });
    if (res.ok) setCurrentEvent((p) => ({ ...p, status: "active" }));
    else alert("Failed to start event.");
  };

  const handleEndEvent = async () => {
    if (!window.confirm("End this event phase?")) return;
    setEndingEvent(true);
    const res = await fetch(`${SERVER_URL}/api/admin/end-event`, {
      method: "POST",
    });
    if (res.ok) setCurrentEvent((p) => ({ ...p, status: "ended" }));
    else alert("Failed to end event.");
    setEndingEvent(false);
  };

  // ── Freeze / Unfreeze ─────────────────────────────────────────────────────
  // Sends toggle to backend which persists it and broadcasts to all helpers.
  // The helper terminals listen to "freeze_change" and show a lock screen.
  const handleToggleFreeze = async () => {
    const newState = !isFrozen;
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/toggle-freeze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFrozen: newState }),
      });
      if (res.ok) setIsFrozen(newState);
      else alert("Failed to toggle system lock.");
    } catch {
      alert("Network error.");
    }
  };

  const handleRemoveRegistrations = async (selectedIds) => {
    const ids = Array.isArray(selectedIds) ? selectedIds : [selectedIds];
    if (!window.confirm(`Remove ${ids.length} registration(s)?`)) return false;
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/remove-registrations`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      if (res.ok) {
        setRegistrations((prev) =>
          prev.filter((r) => !ids.includes(r.clientId) && !ids.includes(r.id)),
        );
        return true;
      }
      alert((await res.json()).error || "Failed to remove.");
      return false;
    } catch {
      alert("Network error.");
      return false;
    }
  };

  const handleOpenFolder = async () => {
    const res = await fetch(`${SERVER_URL}/api/admin/open-folder`, {
      method: "POST",
    });
    if (!res.ok) alert((await res.json()).error || "Failed to open folder.");
  };

  const handleExportExcel = async () => {
    const res = await fetch(`${SERVER_URL}/api/admin/export/xlsx`);
    if (!res.ok) return alert("Failed to export.");
    const disposition = res.headers.get("Content-Disposition");
    const filename = disposition?.includes("filename=")
      ? disposition.split("filename=")[1].replace(/["']/g, "")
      : "Attendance.xlsx";
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), {
      href: url,
      download: filename,
    }).click();
    window.URL.revokeObjectURL(url);
  };

  const handleGeneratePDF = async () => {
    const res = await fetch(`${SERVER_URL}/api/admin/generate-report`, {
      method: "POST",
    });
    if (!res.ok)
      return alert((await res.json()).error || "Failed to generate report.");
    const disposition = res.headers.get("Content-Disposition");
    const filename = disposition?.includes("filename=")
      ? disposition.split("filename=")[1].replace(/["']/g, "")
      : "Report.pdf";
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), {
      href: url,
      download: filename,
    }).click();
    window.URL.revokeObjectURL(url);
  };

  const handleRerunEvent = async () => {
    const allowNew = window.confirm(
      "Allow new registrations during this rerun? (OK = Yes, Cancel = No)",
    );
    const res = await fetch(`${SERVER_URL}/api/admin/rerun-old-event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName: currentEvent.name,
        allowNewRegistrations: allowNew,
      }),
    });
    if (res.ok) setCurrentEvent((p) => ({ ...p, status: "active" }));
    else alert((await res.json()).error || "Failed to reactivate.");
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
      {/* ── Header ─────────────────────────────────────────────────────────── */}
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
                    ? "1px solid rgba(239,68,68,0.5)"
                    : "1px solid var(--color-border)",
                backgroundColor:
                  currentEvent.status === "active"
                    ? "rgba(239,68,68,0.1)"
                    : "var(--color-surface)",
                color:
                  currentEvent.status === "active"
                    ? "#ef4444"
                    : "var(--color-muted)",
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
            {isFrozen && (
              <span
                style={{
                  padding: "4px 12px",
                  borderRadius: 100,
                  ...t.labelSm,
                  border: "1px solid rgba(245,158,11,0.5)",
                  backgroundColor: "rgba(245,158,11,0.1)",
                  color: "#f59e0b",
                }}
              >
                🔒 Locked
              </span>
            )}
            <p style={{ ...t.labelSm, color: "var(--color-muted)" }}>
              {currentEvent.date || "NO DATE"}
            </p>
          </div>
          <h1 style={{ ...t.displayMd, color: "var(--color-text)" }}>
            {currentEvent.name || "Loading…"}
          </h1>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          {currentEvent.status === "active" && (
            <ActionBtn
              onClick={() => setIsManualEntryOpen(true)}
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
            <FolderOpen size={16} /> Open Folder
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
                {isFrozen ? (
                  <>
                    <Unlock size={16} /> Unlock System
                  </>
                ) : (
                  <>
                    <Lock size={16} /> Lock System
                  </>
                )}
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
              <ActionBtn
                onClick={() => {
                  socketRef.current?.disconnect();
                  navigate("/admin/dashboard");
                }}
              >
                <ArrowLeft size={16} /> Dashboard
              </ActionBtn>
            </>
          )}
        </div>
      </div>

      {/* ── Metrics ────────────────────────────────────────────────────────── */}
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

      {/* ── 70/30 split ────────────────────────────────────────────────────── */}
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
                          ? "rgba(34,197,94,0.1)"
                          : "rgba(239,68,68,0.1)",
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
                        {m.ip} · {m.nickname || "Unknown"}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </div>

      {/* ── Manual Entry Modal ─────────────────────────────────────────────── */}
      {isManualEntryOpen && (
        <ManualEntryModal
          onClose={() => setIsManualEntryOpen(false)}
          onRegistered={() => {
            // Refresh registrations list after a successful manual entry
            fetch(`${SERVER_URL}/api/admin/registrations`)
              .then((r) => r.json())
              .then((data) =>
                setRegistrations(data.filter((u) => u.attended === 1)),
              )
              .catch(() => {});
          }}
        />
      )}
    </div>
  );
};

export default EventDashboard;
