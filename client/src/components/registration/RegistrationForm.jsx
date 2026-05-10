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

const spring = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";
const ease = "cubic-bezier(0.4, 0, 0.2, 1)";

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

const STEPS = ["Claim", "Verify", "Photo", "Signature", "Done"];

// ─── Step Bar ─────────────────────────────────────────────────────────────────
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
            onClick={() => done && onStepClick?.(n)}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 5,
              cursor: done ? "pointer" : "default",
              transform: active ? "scale(1.08)" : "scale(1)",
              transition: `transform 0.35s ${spring}`,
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
                transition: `all 0.4s ${spring}`,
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
                transition: "background-color 0.35s ease",
              }}
            />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

// ─── Animated Card (steps 1–4) ────────────────────────────────────────────────
const Card = ({ children, style = {} }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 20);
    return () => clearTimeout(id);
  }, []);
  return (
    <div
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: 24,
        padding: "24px",
        width: "100%",
        position: "relative",
        opacity: mounted ? 1 : 0,
        transform: mounted
          ? "translateY(0) scale(1)"
          : "translateY(16px) scale(0.97)",
        transition: `opacity 0.3s ease, transform 0.45s ${spring}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ─── Dropdown animation wrapper ───────────────────────────────────────────────
const DropdownWrapper = ({ children }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 10);
    return () => clearTimeout(id);
  }, []);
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
        boxShadow: "0 4px 24px rgba(0,0,0,0.14)",
        zIndex: 50,
        transformOrigin: "top center",
        opacity: mounted ? 1 : 0,
        transform: mounted
          ? "translateY(0) scaleY(1)"
          : "translateY(-8px) scaleY(0.96)",
        transition: `opacity 0.2s ease, transform 0.35s ${spring}`,
      }}
    >
      {children}
    </div>
  );
};

// ─── Filled Button ────────────────────────────────────────────────────────────
const FilledBtn = ({
  onClick,
  children,
  disabled = false,
  loading = false,
  style = {},
}) => {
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
        transform: pressed ? "scale(0.96)" : "scale(1)",
        transition: `transform 0.28s ${spring}`,
        ...t.labelLg,
        ...style,
      }}
    >
      {loading ? "Processing…" : children}
    </button>
  );
};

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
      transition: "opacity 0.15s",
    }}
    onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.65")}
    onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
  >
    {children}
  </button>
);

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
      marginBottom: 14,
      ...t.labelMd,
      opacity: 0.75,
      transition: "opacity 0.15s",
    }}
    onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
    onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.75")}
  >
    <ChevronLeft size={15} /> Go back
  </button>
);

const StepLabel = ({ n, total }) => (
  <p style={{ ...t.labelMd, color: "var(--color-accent)", marginBottom: 6 }}>
    Step {n} of {total}
  </p>
);

// ─── Read-only field ──────────────────────────────────────────────────────────
const ReadField = ({ icon: Icon, value }) => (
  <div
    style={{
      flex: 1,
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "11px 14px",
      borderRadius: 12,
      backgroundColor: "var(--color-bg)",
      border: "1px solid var(--color-border)",
      opacity: 0.72,
    }}
  >
    {Icon && (
      <Icon size={16} style={{ color: "var(--color-muted)", flexShrink: 0 }} />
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
    }}
  >
    {Icon && (
      <Icon size={16} style={{ color: "var(--color-accent)", flexShrink: 0 }} />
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

// ─── Centered overlay (steps 1–4) ─────────────────────────────────────────────
// Does NOT use position:fixed/position:absolute — it's in normal flow
// so the sticky logo bar above it is respected naturally
const Overlay = ({ children, maxWidth = 420 }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 10);
    return () => clearTimeout(id);
  }, []);
  return (
    <div
      style={{
        width: "100%",
        minHeight: "calc(100vh - 56px)", // 56px = compact logo bar height
        display: "flex",
        flexDirection: "column",
        padding: "24px 20px 80px", // 80px bottom so cancel btn never overlaps
        opacity: mounted ? 1 : 0,
        transition: "opacity 0.25s ease",
        overflowY: "auto",
      }}
    >
      <div style={{ width: "100%", maxWidth, margin: "auto" }}>{children}</div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 0 — Search
// ═══════════════════════════════════════════════════════════════════════════════
const StepSearch = ({
  onSelect,
  searchProvider,
  eventSettings,
  onFocusChange,
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [focused, setFocused] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 20);
    return () => clearTimeout(id);
  }, []);

  // Tell parent (Register) when search bar is focused so logo can compact
  useEffect(() => {
    onFocusChange?.(focused || results.length > 0);
  }, [focused, results.length]);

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

  // Header shrinks when focused (same visual feedback as the logo)
  const headerCompact = focused || results.length > 0;

  return (
    <div
      style={{
        minHeight: "calc(100vh - 100px)",
        backgroundColor: "var(--color-bg)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* Event header — shrinks when search bar is active */}
      <div
        style={{
          paddingTop: headerCompact ? 24 : 48,
          paddingBottom: headerCompact ? 20 : 40,
          textAlign: "center",
          userSelect: "none",
          transition: `padding 0.45s ${spring}`,
          opacity: mounted ? 1 : 0,
          transform: mounted ? "translateY(0)" : "translateY(-12px)",
          transitionProperty: "padding, opacity, transform",
          transitionDuration: `0.45s, 0.5s, 0.5s`,
          transitionTimingFunction: `${spring}, ease, ${spring}`,
        }}
      >
        <h1
          style={{
            ...t.displaySm,
            color: "var(--color-text)",
            marginBottom: 8,
            fontSize: headerCompact ? 26 : 36,
            transition: `font-size 0.45s ${spring}`,
          }}
        >
          {eventName
            ?.split(" ")
            .map(
              (word) =>
                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
            )
            .join(" ")}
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

      {/* Search box */}
      <div
        style={{
          width: "100%",
          maxWidth: 500,
          padding: "0 20px",
          opacity: mounted ? 1 : 0,
          transform: mounted ? "translateY(0)" : "translateY(14px)",
          transition: `all 0.5s ${spring} 0.08s`,
        }}
      >
        <p
          style={{
            ...t.titleMd,
            color: "var(--color-text)",
            textAlign: "center",
            marginBottom: 18,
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
              border: `1px solid ${focused ? "var(--color-accent)" : "var(--color-border)"}`,
              boxShadow: focused
                ? `0 0 0 3px color-mix(in srgb, var(--color-accent) 15%, transparent)`
                : "0 1px 4px rgba(0,0,0,0.06)",
              transition: `border-color 0.2s ${ease}, box-shadow 0.25s ${ease}`,
            }}
          >
            <Search
              size={20}
              style={{
                color: focused ? "var(--color-accent)" : "var(--color-muted)",
                flexShrink: 0,
                transition: "color 0.2s",
              }}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 150)}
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
                        transition: `background-color 0.12s ${ease}`,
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
                          size={14}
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
          {[
            {
              val: false,
              icon: User,
              label: "Yes, that's me",
              sub: "I'm claiming my own registration",
            },
            {
              val: true,
              icon: Users,
              label: "No, I'm an authorized representative",
              sub: "Claiming on behalf of someone else",
            },
          ].map(({ val, icon: Icon, label, sub }) => {
            const sel = selected === val;
            const [pressed, setPressed] = useState(false);
            return (
              <button
                key={String(val)}
                onClick={() => setSelected(val)}
                onMouseDown={() => setPressed(true)}
                onMouseUp={() => setPressed(false)}
                onMouseLeave={() => setPressed(false)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "13px 14px",
                  borderRadius: 16,
                  border: `1.5px solid ${sel ? "var(--color-accent)" : "var(--color-border)"}`,
                  backgroundColor: sel
                    ? "var(--color-accent)"
                    : "var(--color-bg)",
                  cursor: "pointer",
                  textAlign: "left",
                  transform: pressed ? "scale(0.97)" : "scale(1)",
                  transition: `transform 0.28s ${spring}, background-color 0.2s, border-color 0.2s`,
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
                    transition: "background-color 0.2s",
                  }}
                >
                  <Icon
                    size={19}
                    style={{
                      color: sel ? "var(--color-bg)" : "var(--color-accent)",
                      transition: "color 0.2s",
                    }}
                  />
                </div>
                <div>
                  <p
                    style={{
                      ...t.titleSm,
                      color: sel ? "var(--color-bg)" : "var(--color-text)",
                      marginBottom: 2,
                      transition: "color 0.2s",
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
                      transition: "color 0.2s",
                    }}
                  >
                    {sub}
                  </p>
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
// STEP 2 — Verify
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
  useEffect(() => {
    if (isProxy) {
      const id = setTimeout(() => setProxyMounted(true), 20);
      return () => clearTimeout(id);
    }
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
                opacity: proxyMounted ? 1 : 0,
                transform: proxyMounted ? "translateY(0)" : "translateY(-8px)",
                transition: `all 0.38s ${spring}`,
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
  const [cameraError, setCameraError] = useState(null);

  const capture = useCallback(() => {
    const img = webcamRef.current?.getScreenshot();
    if (img) {
      setPhoto(img);
      setPreviewing(true);
    }
  }, [setPhoto]);

  const handleUserMediaError = (error) => {
    console.error("Camera access error:", error);
    setCameraError("Camera not available. Please check permissions.");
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
              {cameraError ? (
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
                      padding: "20px",
                    }}
                  >
                    {cameraError}
                  </p>
                  <button
                    onClick={() => {
                      setCameraError(null);
                      setPreviewing(false);
                    }}
                    style={{
                      marginTop: 16,
                      padding: "8px 24px",
                      backgroundColor: "var(--color-accent)",
                      color: "var(--color-bg)",
                      border: "none",
                      borderRadius: 8,
                      cursor: "pointer",
                      ...t.labelSm,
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
                    onUserMediaError={handleUserMediaError}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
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
              )}
            </>
          ) : (
            <img
              src={photo}
              alt="Captured"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          )}
        </div>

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
                transform: shutterPressed ? "scale(0.85)" : "scale(1)",
                transition: `transform 0.22s ${spring}`,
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
                  transition: `transform 0.22s ${spring}`,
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
                transform: shutterPressed ? "scale(0.88)" : "scale(1)",
                transition: `transform 0.25s ${spring}`,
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

        <TextBtn onClick={() => sigPad.current?.clear()}>Clear pad</TextBtn>
        <FilledBtn onClick={handleSave} loading={submitting}>
          Complete registration
        </FilledBtn>
        <StepBar current={4} onStepClick={onStepClick} />
      </Card>
    </Overlay>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 5 — Done
// ═══════════════════════════════════════════════════════════════════════════════
const StepDone = ({ onReset, user, isProxy, repName, photo, signature }) => {
  const [countdown, setCountdown] = useState(6);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 20);
    return () => clearTimeout(id);
  }, []);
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
        backgroundColor: "rgba(0,0,0,0.78)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "24px 20px",
        overflowY: "auto",
        opacity: mounted ? 1 : 0,
        transition: "opacity 0.35s ease",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 360,
          margin: "auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Header */}
        <div
          style={{
            textAlign: "center",
            marginBottom: 22,
            transform: mounted ? "translateY(0)" : "translateY(24px)",
            transition: `transform 0.55s ${spring}`,
          }}
        >
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: "50%",
              backgroundColor: "#22c55e",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 14px",
              boxShadow: "0 0 28px rgba(34,197,94,0.4)",
            }}
          >
            <Check size={32} strokeWidth={3} style={{ color: "#fff" }} />
          </div>
          <h2 style={{ ...t.headlineSm, color: "#fff", fontWeight: 600 }}>
            You're all set!
          </h2>
        </div>

        {/* Badge artifact */}
        <div
          style={{
            width: "100%",
            backgroundColor: "var(--color-surface)",
            borderRadius: 20,
            padding: "0 22px 22px",
            boxShadow:
              "0 24px 48px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08) inset",
            transform: mounted
              ? "scale(1) translateY(0)"
              : "scale(0.92) translateY(32px)",
            transition: `transform 0.65s ${spring} 0.08s`,
          }}
        >
          {/* Badge clip */}
          <div
            style={{
              width: 52,
              height: 10,
              borderRadius: 8,
              backgroundColor: "rgba(0,0,0,0.75)",
              margin: "10px auto 18px",
              boxShadow: "inset 0 2px 5px rgba(0,0,0,0.7)",
            }}
          />

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
            }}
          >
            {/* Photo */}
            <div
              style={{
                width: "58%",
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
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <User
                  size={44}
                  style={{ color: "var(--color-muted)", opacity: 0.2 }}
                />
              )}
            </div>
            {/* Signature */}
            <div
              style={{
                width: "100%",
                height: 46,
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
            {/* Info fields */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                width: "100%",
                marginTop: 6,
              }}
            >
              <ReadField icon={User} value={user?.name || "Unknown"} />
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

        {/* Finish button */}
        <div
          style={{
            width: "100%",
            marginTop: 28,
            transform: mounted ? "translateY(0)" : "translateY(24px)",
            transition: `transform 0.7s ${spring} 0.15s`,
          }}
        >
          <FilledBtn
            onClick={onReset}
            style={{
              backgroundColor: "#22c55e",
              color: "#fff",
              boxShadow: "0 4px 16px rgba(0,0,0,0.28)",
              marginTop: 0,
            }}
          >
            You can close this anytime ({countdown}s)
          </FilledBtn>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// Root
// ═══════════════════════════════════════════════════════════════════════════════
const RegistrationForm = ({
  eventSettings,
  searchProvider,
  onSubmit,
  onLogoCompactChange,
}) => {
  const [step, setStep] = useState(0);
  const [user, setUser] = useState(null);
  const [isProxy, setIsProxy] = useState(false);
  const [repName, setRepName] = useState("");
  const [photo, setPhoto] = useState(null);
  const [signature, setSignature] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Any step > 0 means the user is in a card flow → compact logo
  useEffect(() => {
    onLogoCompactChange?.(step > 0);
  }, [step]);

  const handleUserSelect = (u) => {
    setUser(u);
    setStep(1);
  };
  const handleClaimChoice = (p) => {
    setIsProxy(p);
    setStep(2);
  };
  const handleBack = () => setStep((prev) => Math.max(0, prev - 1));
  const handleStepClick = (n) => setStep(n);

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
        minHeight: "100%",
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
          // Step 0 can also trigger compact via focus — handled inside StepSearch
          onFocusChange={(focused) => onLogoCompactChange?.(focused)}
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

      {/* Cancel button — floats at bottom when in steps 1–4 */}
      {step > 0 && step < 5 && (
        <div
          style={{
            position: "fixed",
            bottom: 16,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 30,
          }}
        >
          <button
            onClick={handleReset}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              ...t.labelMd,
              color: "var(--color-muted)",
              padding: "10px 20px",
              borderRadius: 100,
              transition: "opacity 0.15s",
              opacity: 0.7,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.7")}
          >
            Cancel and return to search
          </button>
        </div>
      )}
    </div>
  );
};

export default RegistrationForm;
