import React, { useState, useRef, useEffect, useCallback } from "react";
import Webcam from "react-webcam";
import SignatureCanvas from "react-signature-canvas";
import {
  Search,
  User,
  Users,
  IdCard,
  Briefcase,
  UserCheck,
  Check,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  PenLine,
} from "lucide-react";

// ─── Animation Config ─────────────────────────────────────────────────────────
// This specific cubic-bezier perfectly mimics a physical spring (overshoot & settle)
const spring = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";

// ─── Typography scale (Material 3) ───────────────────────────────────────────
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

// ─── Step labels ──────────────────────────────────────────────────────────────
const STEPS = ["Claim", "Verify", "Photo", "Signature", "Done"];

// ─── Step progress bar ────────────────────────────────────────────────────────
const StepBar = ({ current, onStepClick }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginTop: 28,
    }}
  >
    {STEPS.map((label, i) => {
      const n = i + 1;
      const done = n < current;
      const active = n === current;
      return (
        <React.Fragment key={i}>
          <div
            onClick={() => done && onStepClick && onStepClick(n)}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 5,
              cursor: done ? "pointer" : "default",
              opacity: done ? 0.85 : 1,
              transform: active ? "scale(1.1)" : "scale(1)",
              transition: `transform 0.4s ${spring}, opacity 0.3s ease`, // Spring scale for active step
            }}
          >
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: `all 0.5s ${spring}`, // Bouncy color fills
                backgroundColor: done
                  ? "var(--color-accent)"
                  : active
                    ? "var(--color-surface)"
                    : "transparent",
                border: `2px solid ${done || active ? "var(--color-accent)" : "var(--color-border)"}`,
              }}
            >
              {done ? (
                <Check
                  size={12}
                  strokeWidth={3}
                  style={{ color: "var(--color-bg)" }}
                />
              ) : (
                <span
                  style={{
                    ...t.labelSm,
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
                ...t.labelSm,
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
                width: 28,
                marginBottom: 18,
                backgroundColor: done
                  ? "var(--color-accent)"
                  : "var(--color-border)",
                transition: "background-color 0.4s ease",
              }}
            />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

// ─── M3 Animated Surface Card ────────────────────────────────────────────────
const Card = ({ children, style = {} }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: 24,
        padding: "24px",
        width: "100%",
        position: "relative",
        // Spring Mount Animation
        opacity: mounted ? 1 : 0,
        transform: mounted
          ? "translateY(0) scale(1)"
          : "translateY(20px) scale(0.95)",
        transition: `opacity 0.3s ease, transform 0.5s ${spring}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ─── Animated Dropdown Container ──────────────────────────────────────────────
const DropdownWrapper = ({ children }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div
      style={{
        position: "absolute",
        top: "calc(100% + 8px)",
        left: 0,
        right: 0,
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: 18,
        overflow: "hidden",
        boxShadow: "0 4px 24px rgba(0,0,0,0.15)",
        zIndex: 50,
        transformOrigin: "top center",
        // Dropdown Spring Animation
        opacity: mounted ? 1 : 0,
        transform: mounted
          ? "translateY(0) scaleY(1)"
          : "translateY(-10px) scaleY(0.95)",
        transition: `opacity 0.2s ease, transform 0.4s ${spring}`,
      }}
    >
      {children}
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
        marginTop: 20,
        padding: "10px 24px",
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
        // Press-down spring animation
        transform: isPressed ? "scale(0.96)" : "scale(1)",
        transition: `transform 0.3s ${spring}, background-color 0.2s, opacity 0.2s`,
        ...t.labelLg,
        ...style,
      }}
    >
      {loading ? "Processing…" : children}
    </button>
  );
};

// ─── M3 text button ───────────────────────────────────────────────────────────
const TextBtn = ({ onClick, children }) => (
  <button
    onClick={onClick}
    style={{
      background: "none",
      border: "none",
      cursor: "pointer",
      ...t.labelMd,
      color: "var(--color-muted)",
      padding: "8px 12px",
      borderRadius: 100,
      transition: "opacity 0.2s",
    }}
    onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.7")}
    onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
  >
    {children}
  </button>
);

// ─── Top Back Button ──────────────────────────────────────────────────────────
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
      opacity: 0.8,
      transition: "opacity 0.2s",
    }}
    onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
    onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.8")}
  >
    <ChevronLeft size={16} /> Back
  </button>
);

// ─── Read-only field ──────────────────────────────────────────────────────────
const ReadField = ({ icon: Icon, value, flex = 1 }) => (
  <div
    style={{
      flex,
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "11px 14px",
      borderRadius: 12,
      backgroundColor: "var(--color-bg)",
      border: "1px solid var(--color-border)",
      opacity: 0.72,
      transition: `all 0.3s ${spring}`,
    }}
  >
    {Icon && (
      <Icon size={17} style={{ color: "var(--color-muted)", flexShrink: 0 }} />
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

// ─── Outlined input ───────────────────────────────────────────────────────────
const OutlinedInput = ({
  icon: Icon,
  value,
  onChange,
  placeholder,
  autoFocus,
}) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "11px 14px",
      borderRadius: 12,
      backgroundColor: "var(--color-bg)",
      border: "1.5px solid var(--color-accent)",
      transition: `border-color 0.3s ease, box-shadow 0.3s ${spring}`,
    }}
  >
    {Icon && (
      <Icon size={17} style={{ color: "var(--color-accent)", flexShrink: 0 }} />
    )}
    <input
      type="text"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      autoFocus={autoFocus}
      style={{
        background: "transparent",
        border: "none",
        outline: "none",
        width: "100%",
        ...t.bodyMd,
        color: "var(--color-text)",
      }}
    />
  </div>
);

// ─── Centered animated overlay (steps 1–5) ────────────────────────────────────
const Overlay = ({ children, maxWidth = 420 }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10,
        display: "flex",
        flexDirection: "column",
        padding: "24px 20px",
        backgroundColor: "var(--color-bg)",
        overflowY: "auto",
        opacity: mounted ? 1 : 0,
        transition: "opacity 0.3s ease",
      }}
    >
      <div style={{ width: "100%", maxWidth, margin: "auto" }}>{children}</div>
    </div>
  );
};

// ─── Step label chip ─────────────────────────────────────────────────────────
const StepLabel = ({ n, total }) => (
  <p style={{ ...t.labelMd, color: "var(--color-accent)", marginBottom: 6 }}>
    Step {n} of {total}
  </p>
);

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 0 — Search
// ═══════════════════════════════════════════════════════════════════════════════
const StepSearch = ({ onSelect, searchProvider, eventSettings }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const eventName = eventSettings?.name || "Loading…";
  const eventDate = eventSettings?.date || "";
  const workstation = eventSettings?.workstation || "Connecting…";

  useEffect(() => {
    const go = async () => {
      if (query.length > 1 && searchProvider) {
        const data = await searchProvider(query);
        setResults(data);
        setActiveIndex(data.length > 0 ? 0 : -1);
      } else {
        setResults([]);
        setActiveIndex(-1);
      }
    };
    const id = setTimeout(go, 280);
    return () => clearTimeout(id);
  }, [query, searchProvider]);

  const handleKeyDown = (e) => {
    if (!results.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((p) => Math.min(p + 1, results.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((p) => Math.max(p - 1, 0));
    }
    if (
      e.key === "Enter" &&
      activeIndex !== -1 &&
      results[activeIndex]?.attended !== 1
    ) {
      e.preventDefault();
      onSelect(results[activeIndex]);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "var(--color-bg)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* Header Staggered Spring Animation */}
      <div
        style={{
          paddingTop: 56,
          paddingBottom: 44,
          textAlign: "center",
          userSelect: "none",
          opacity: mounted ? 1 : 0,
          transform: mounted ? "translateY(0)" : "translateY(-20px)",
          transition: `all 0.6s ${spring}`,
        }}
      >
        <h1
          style={{
            ...t.displaySm,
            color: "var(--color-text)",
            marginBottom: 10,
          }}
        >
          {eventName}
        </h1>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
          }}
        >
          {eventDate && (
            <span style={{ ...t.bodySm, color: "var(--color-muted)" }}>
              {eventDate}
            </span>
          )}
          {eventDate && (
            <span
              style={{
                width: 3,
                height: 3,
                borderRadius: "50%",
                backgroundColor: "var(--color-muted)",
                display: "inline-block",
              }}
            />
          )}
          <span style={{ ...t.labelMd, color: "var(--color-accent)" }}>
            {workstation}
          </span>
        </div>
      </div>

      {/* Search Input Spring Animation */}
      <div
        style={{
          width: "100%",
          maxWidth: 500,
          padding: "0 20px",
          opacity: mounted ? 1 : 0,
          transform: mounted
            ? "translateY(0) scale(1)"
            : "translateY(20px) scale(0.95)",
          transition: `all 0.6s ${spring} 0.1s`, // Slight delay for stagger effect
        }}
      >
        <p
          style={{
            ...t.titleMd,
            color: "var(--color-text)",
            textAlign: "center",
            marginBottom: 20,
            fontWeight: 500,
          }}
        >
          Welcome! Search your name or BSP ID to get started.
        </p>

        <div style={{ position: "relative" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "15px 20px",
              borderRadius: 28,
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              transition: `box-shadow 0.3s ease`,
            }}
          >
            <Search
              size={20}
              style={{ color: "var(--color-muted)", flexShrink: 0 }}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. 'Dela Cruz, Juan' or BSP ID"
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

          {/* Animated Dropdown Wrapper */}
          {results.length > 0 && (
            <DropdownWrapper>
              <div style={{ maxHeight: "38vh", overflowY: "auto" }}>
                {results.map((user, idx) => {
                  const isClaimed = user.attended === 1;
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={user.clientId || idx}
                      onClick={() => !isClaimed && onSelect(user)}
                      onMouseEnter={() => !isClaimed && setActiveIndex(idx)}
                      disabled={isClaimed}
                      style={{
                        width: "100%",
                        padding: "13px 18px",
                        textAlign: "left",
                        border: "none",
                        borderBottom: "1px solid var(--color-border)",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        cursor: isClaimed ? "not-allowed" : "pointer",
                        backgroundColor: isClaimed
                          ? "transparent"
                          : isActive
                            ? "var(--color-accent)"
                            : "transparent",
                        transition: "background-color 0.15s ease",
                      }}
                    >
                      <div>
                        <p
                          style={{
                            ...t.titleSm,
                            color: isClaimed
                              ? "var(--color-muted)"
                              : isActive
                                ? "var(--color-bg)"
                                : "var(--color-text)",
                            textDecoration: isClaimed ? "line-through" : "none",
                            marginBottom: 2,
                            transition: "color 0.15s ease",
                          }}
                        >
                          {user.name}
                        </p>
                        <p
                          style={{
                            ...t.bodySm,
                            color:
                              isActive && !isClaimed
                                ? "var(--color-bg)"
                                : "var(--color-muted)",
                            opacity: 0.78,
                            transition: "color 0.15s ease",
                          }}
                        >
                          {user.dept} · {user.id || "N/A"}
                        </p>
                      </div>
                      {isClaimed ? (
                        <span
                          style={{
                            ...t.labelSm,
                            color: "var(--color-muted)",
                            padding: "3px 10px",
                            borderRadius: 100,
                            border: "1px solid var(--color-border)",
                          }}
                        >
                          Claimed
                        </span>
                      ) : isActive ? (
                        <ChevronRight
                          size={15}
                          style={{ color: "var(--color-bg)", opacity: 0.7 }}
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </DropdownWrapper>
          )}
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 1 — Claim type
// ═══════════════════════════════════════════════════════════════════════════════
const StepClaim = ({ user, onChoice, onBack, onStepClick }) => {
  const [selected, setSelected] = useState(null);

  const options = [
    {
      val: false,
      icon: User,
      label: "Yes, that's me",
    },
    {
      val: true,
      icon: Users,
      label: "No, I'm an authorized representative",
    },
  ];

  return (
    <Overlay>
      <Card>
        <BackBtn onClick={onBack} />
        <StepLabel n={1} total={5} />
        <h2
          style={{
            ...t.headlineSm,
            color: "var(--color-text)",
            marginBottom: 6,
          }}
        >
          Claim type
        </h2>
        <p
          style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 18 }}
        >
          Are you{" "}
          <strong style={{ color: "var(--color-text)", fontWeight: 500 }}>
            {user?.name}
          </strong>
          ?
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {options.map(({ val, icon: Icon, label, sub }) => {
            const sel = selected === val;

            // Custom button press state for these specific option buttons
            const [isPressed, setIsPressed] = useState(false);

            return (
              <button
                key={String(val)}
                onClick={() => setSelected(val)}
                onMouseDown={() => setIsPressed(true)}
                onMouseUp={() => setIsPressed(false)}
                onMouseLeave={() => setIsPressed(false)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "13px 14px",
                  borderRadius: 16,
                  border: "none",
                  border: `1.5px solid ${sel ? "var(--color-accent)" : "var(--color-border)"}`,
                  backgroundColor: sel
                    ? "var(--color-accent)"
                    : "var(--color-bg)",
                  cursor: "pointer",
                  textAlign: "left",
                  // Spring scaling effect
                  transform: isPressed ? "scale(0.97)" : "scale(1)",
                  transition: `transform 0.3s ${spring}, background-color 0.2s, border-color 0.2s`,
                }}
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: sel
                      ? "rgba(0,0,0,0.12)"
                      : "var(--color-surface)",
                    transition: `background-color 0.2s`,
                  }}
                >
                  <Icon
                    size={20}
                    style={{
                      color: sel ? "var(--color-bg)" : "var(--color-accent)",
                      transition: `color 0.2s`,
                    }}
                  />
                </div>
                <div>
                  <p
                    style={{
                      ...t.titleSm,
                      color: sel ? "var(--color-bg)" : "var(--color-text)",
                      marginBottom: 2,
                      transition: `color 0.2s`,
                    }}
                  >
                    {label}
                  </p>
                  {sub && (
                    <p
                      style={{
                        ...t.bodySm,
                        color: sel
                          ? "rgba(255,255,255,0.65)"
                          : "var(--color-muted)",
                        transition: `color 0.2s`,
                      }}
                    >
                      {sub}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <FilledBtn
          disabled={selected === null}
          onClick={() => onChoice(selected)}
        >
          Next <ChevronRight size={16} />
        </FilledBtn>

        <StepBar current={1} onStepClick={onStepClick} />
      </Card>
    </Overlay>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 2 — Verify attendee
// ═══════════════════════════════════════════════════════════════════════════════
const StepVerify = ({
  user,
  isProxy,
  repName,
  setRepName,
  onNext,
  onBack,
  onStepClick,
}) => {
  const canProceed = !isProxy || repName.trim().length > 0;
  const [proxyMounted, setProxyMounted] = useState(false);

  // Trigger slight animation if proxy field drops in
  useEffect(() => {
    if (isProxy) setProxyMounted(true);
  }, [isProxy]);

  return (
    <Overlay>
      <Card>
        <BackBtn onClick={onBack} />
        <StepLabel n={2} total={5} />
        <h2
          style={{
            ...t.headlineSm,
            color: "var(--color-text)",
            marginBottom: 4,
          }}
        >
          Are these details correct?
        </h2>
        <p
          style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 18 }}
        >
          Contact admin if there are any discrepancies.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <ReadField icon={User} value={user?.name} />
          <div style={{ display: "flex", gap: 10 }}>
            <ReadField icon={IdCard} value={user?.id} />
            <ReadField icon={Briefcase} value={user?.dept} />
          </div>

          {isProxy && (
            <div
              style={{
                marginTop: 6,
                // Inner Proxy Field Spring Mount
                opacity: proxyMounted ? 1 : 0,
                transform: proxyMounted ? "translateY(0)" : "translateY(-10px)",
                transition: `all 0.4s ${spring}`,
              }}
            >
              <p
                style={{
                  ...t.labelMd,
                  color: "var(--color-accent)",
                  marginBottom: 8,
                }}
              >
                Your name (representative)
              </p>
              <OutlinedInput
                icon={UserCheck}
                value={repName}
                onChange={(e) => setRepName(e.target.value)}
                placeholder="Type your full name…"
                autoFocus
              />
            </div>
          )}
        </div>

        <FilledBtn disabled={!canProceed} onClick={onNext}>
          Next <ChevronRight size={16} />
        </FilledBtn>

        <StepBar current={2} onStepClick={onStepClick} />
      </Card>
    </Overlay>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 3 — Photo
// ═══════════════════════════════════════════════════════════════════════════════
const StepPhoto = ({ photo, setPhoto, onNext, onBack, onStepClick }) => {
  const webcamRef = useRef(null);
  const [previewing, setPreviewing] = useState(!!photo);
  const [shutterPressed, setShutterPressed] = useState(false);

  const capture = useCallback(() => {
    const img = webcamRef.current?.getScreenshot();
    if (img) {
      setPhoto(img);
      setPreviewing(true);
    }
  }, [setPhoto]);

  const retake = () => {
    setPhoto(null);
    setPreviewing(false);
  };

  return (
    <Overlay>
      <Card>
        <BackBtn onClick={onBack} />
        <StepLabel n={3} total={5} />
        <h2
          style={{
            ...t.headlineSm,
            color: "var(--color-text)",
            marginBottom: 18,
          }}
        >
          Let's take your photo
        </h2>

        {/* Viewfinder */}
        <div
          style={{
            position: "relative",
            borderRadius: 16,
            overflow: "hidden",
            backgroundColor: "#000",
            border: "1px solid var(--color-border)",
            aspectRatio: "4/3",
            marginBottom: 16,
          }}
        >
          {!previewing ? (
            <>
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                mirrored
                videoConstraints={{ facingMode: "user" }}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  pointerEvents: "none",
                }}
              >
                <svg
                  viewBox="0 0 100 130"
                  style={{ width: "28%", opacity: 0.4 }}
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
                <p
                  style={{
                    ...t.bodySm,
                    color: "rgba(255,255,255,0.72)",
                    marginTop: 10,
                    backgroundColor: "rgba(0,0,0,0.32)",
                    padding: "3px 12px",
                    borderRadius: 100,
                  }}
                >
                  Position your face within the guide
                </p>
              </div>
            </>
          ) : (
            <img
              src={photo}
              alt="Captured"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          )}
        </div>

        {/* Shutter / retake */}
        <div
          style={{ display: "flex", justifyContent: "center", marginBottom: 4 }}
        >
          {!previewing ? (
            <button
              onClick={capture}
              onMouseDown={() => setShutterPressed(true)}
              onMouseUp={() => setShutterPressed(false)}
              onMouseLeave={() => setShutterPressed(false)}
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                backgroundColor: "#fff",
                border: "4px solid var(--color-border)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                // Spring camera shutter effect
                transform: shutterPressed ? "scale(0.85)" : "scale(1)",
                transition: `transform 0.25s ${spring}`,
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  backgroundColor: "#fff",
                  border: "2px solid rgba(0,0,0,0.08)",
                  transform: shutterPressed ? "scale(0.9)" : "scale(1)",
                  transition: `transform 0.25s ${spring}`,
                }}
              />
            </button>
          ) : (
            <button
              onClick={retake}
              onMouseDown={() => setShutterPressed(true)}
              onMouseUp={() => setShutterPressed(false)}
              onMouseLeave={() => setShutterPressed(false)}
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                backgroundColor: "#ef4444",
                border: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 8px rgba(239,68,68,0.28)",
                // Retake button spring
                transform: shutterPressed ? "scale(0.88)" : "scale(1)",
                transition: `transform 0.3s ${spring}`,
              }}
            >
              <RotateCcw size={22} color="#fff" strokeWidth={2.5} />
            </button>
          )}
        </div>

        <FilledBtn disabled={!photo} onClick={onNext}>
          Next <ChevronRight size={16} />
        </FilledBtn>

        <StepBar current={3} onStepClick={onStepClick} />
      </Card>
    </Overlay>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 4 — Signature
// ═══════════════════════════════════════════════════════════════════════════════
const StepSignature = ({
  signature,
  setSignature,
  onNext,
  submitting,
  onBack,
  onStepClick,
}) => {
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
    <Overlay>
      <Card>
        <BackBtn onClick={onBack} />
        <StepLabel n={4} total={5} />
        <h2
          style={{
            ...t.headlineSm,
            color: "var(--color-text)",
            marginBottom: 4,
          }}
        >
          (Optional) Your signature
        </h2>
        <p
          style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 14 }}
        >
          Sign below or skip this step.
        </p>

        {/* Pad */}
        <div
          style={{
            position: "relative",
            borderRadius: 14,
            overflow: "hidden",
            border: "1.5px dashed var(--color-border)",
            backgroundColor: "#fff",
            height: 170,
            cursor: "crosshair",
            marginBottom: 6,
            transition: `box-shadow 0.3s ${spring}`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 20,
              right: 20,
              bottom: "30%",
              height: 1,
              backgroundColor: "rgba(0,0,0,0.09)",
              pointerEvents: "none",
            }}
          />
          <PenLine
            size={13}
            style={{
              position: "absolute",
              left: 20,
              bottom: "calc(30% + 5px)",
              color: "rgba(0,0,0,0.2)",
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

        <TextBtn onClick={() => sigPad.current?.clear()}>Clear Pad</TextBtn>

        <FilledBtn onClick={handleSave} loading={submitting}>
          Complete registration
        </FilledBtn>

        <StepBar current={4} onStepClick={onStepClick} />
      </Card>
    </Overlay>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 5 — Done (The "Printed Artifact" Reveal)
// ═══════════════════════════════════════════════════════════════════════════════
const StepDone = ({ onReset, user, isProxy, repName, photo, signature }) => {
  const [countdown, setCountdown] = useState(6);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (countdown <= 0) {
      onReset();
      return;
    }
    const id = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [countdown, onReset]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "24px 20px",
        overflowY: "auto",
        opacity: mounted ? 1 : 0,
        transition: "opacity 0.4s ease",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 380,
          margin: "auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Floating Success Header */}
        <div
          style={{
            textAlign: "center",
            marginBottom: 24,
            transform: mounted ? "translateY(0)" : "translateY(30px)",
            transition: `transform 0.6s ${spring}`,
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              backgroundColor: "var(--color-button-secondary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              boxShadow: "0 0 30px rgba(34, 197, 94, 0.4)",
            }}
          >
            <Check
              size={36}
              strokeWidth={3}
              style={{ color: "var(--color-bg)" }}
            />
          </div>
          <h2 style={{ ...t.headlineSm, color: "#ffffff", fontWeight: 600 }}>
            You're all set!
          </h2>
          <p style={{ ...t.bodyMd, color: "rgba(255,255,255,0.7)" }}>
            Please proceed to the entrance.
          </p>
        </div>

        {/* The Physical Badge Artifact */}
        <div
          style={{
            width: "100%",
            backgroundColor: "var(--color-surface)",
            borderRadius: 20,
            padding: "0 24px 24px",
            boxShadow:
              "0 24px 48px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.1) inset",
            // Staggered Spring Entry
            transform: mounted
              ? "scale(1) translateY(0)"
              : "scale(0.9) translateY(40px)",
            transition: `transform 0.7s ${spring} 0.1s`,
          }}
        >
          <div
            style={{
              width: 60,
              height: 12,
              borderRadius: 10,
              backgroundColor: "rgba(0,0,0,0.8)",
              margin: "12px auto 20px",
              boxShadow: "inset 0 2px 6px rgba(0,0,0,0.8)",
            }}
          />

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
              }}
            >
              <div
                style={{
                  width: "60%",
                  aspectRatio: "4/3",
                  backgroundColor: "var(--color-bg)",
                  border: "1px solid var(--color-border)",
                  borderRadius: 12,
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {photo ? (
                  <img
                    src={photo}
                    alt="Attendee"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <User
                    size={48}
                    style={{ color: "var(--color-muted)", opacity: 0.2 }}
                  />
                )}
              </div>

              <div
                style={{
                  width: "100%",
                  height: 48,
                  backgroundColor: "var(--color-bg)",
                  border: "1px solid var(--color-border)",
                  borderRadius: 10,
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {signature ? (
                  <img
                    src={signature}
                    alt="Signature"
                    style={{
                      maxWidth: "90%",
                      maxHeight: "90%",
                      objectFit: "contain",
                    }}
                  />
                ) : (
                  <span
                    style={{
                      ...t.labelSm,
                      color: "var(--color-muted)",
                      opacity: 0.5,
                    }}
                  >
                    No signature
                  </span>
                )}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                marginTop: 8,
              }}
            >
              <ReadField icon={User} value={user?.name || "Unknown Name"} />
              <div style={{ display: "flex", gap: 8 }}>
                <ReadField icon={IdCard} value={user?.id || "N/A"} />
                <ReadField icon={Briefcase} value={user?.dept || "N/A"} />
              </div>
              {isProxy && (
                <ReadField icon={UserCheck} value={`Rep: ${repName}`} />
              )}
            </div>
          </div>
        </div>

        {/* Separated Action Button */}
        <div
          style={{
            width: "100%",
            marginTop: 32,
            transform: mounted ? "translateY(0)" : "translateY(30px)",
            transition: `transform 0.8s ${spring} 0.2s`,
          }}
        >
          <FilledBtn
            onClick={onReset}
            style={{
              backgroundColor: "var(--color-button-secondary)",
              color: "var(--color-bg)",
              boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
              marginTop: 0,
            }}
          >
            Finish & Next Attendee ({countdown}s)
          </FilledBtn>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// Root component
// ═══════════════════════════════════════════════════════════════════════════════
const RegistrationForm = ({ eventSettings, searchProvider, onSubmit }) => {
  const [step, setStep] = useState(0);
  const [user, setUser] = useState(null);
  const [isProxy, setIsProxy] = useState(false);
  const [repName, setRepName] = useState("");
  const [photo, setPhoto] = useState(null);
  const [signature, setSignature] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleUserSelect = (u) => {
    setUser(u);
    setStep(1);
  };
  const handleClaimChoice = (p) => {
    setIsProxy(p);
    setStep(2);
  };

  const handleBack = () => {
    setStep((prev) => Math.max(0, prev - 1));
  };

  const handleStepClick = (targetStepNumber) => {
    setStep(targetStepNumber);
  };

  const handleSubmit = async (finalSig) => {
    if (submitting) return;
    setSubmitting(true);
    const payload = {
      ...user,
      isProxy,
      representativeName: isProxy ? repName : "",
      photo,
      signature: typeof finalSig === "string" ? finalSig : signature,
    };
    try {
      await onSubmit(payload);
      setStep(5);
    } catch (err) {
      console.error("Submission failed:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setStep(0);
    setUser(null);
    setIsProxy(false);
    setRepName("");
    setPhoto(null);
    setSignature(null);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "var(--color-bg)",
        position: "relative",
        ...f,
      }}
    >
      {step === 0 && (
        <StepSearch
          onSelect={handleUserSelect}
          searchProvider={searchProvider}
          eventSettings={eventSettings}
        />
      )}
      {step === 1 && (
        <StepClaim
          user={user}
          onChoice={handleClaimChoice}
          onBack={handleBack}
          onStepClick={handleStepClick}
        />
      )}
      {step === 2 && (
        <StepVerify
          user={user}
          isProxy={isProxy}
          repName={repName}
          setRepName={setRepName}
          onNext={() => setStep(3)}
          onBack={handleBack}
          onStepClick={handleStepClick}
        />
      )}
      {step === 3 && (
        <StepPhoto
          photo={photo}
          setPhoto={setPhoto}
          onNext={() => setStep(4)}
          onBack={handleBack}
          onStepClick={handleStepClick}
        />
      )}
      {step === 4 && (
        <StepSignature
          signature={signature}
          setSignature={setSignature}
          onNext={handleSubmit}
          submitting={submitting}
          onBack={handleBack}
          onStepClick={handleStepClick}
        />
      )}
      {step === 5 && (
        <StepDone
          onReset={handleReset}
          user={user}
          isProxy={isProxy}
          repName={repName}
          photo={photo}
          signature={signature}
        />
      )}

      {step > 0 && step < 5 && (
        <div
          style={{
            position: "fixed",
            bottom: 20,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 20,
          }}
        ></div>
      )}
    </div>
  );
};

export default RegistrationForm;
