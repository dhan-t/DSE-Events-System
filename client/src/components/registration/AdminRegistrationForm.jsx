import React, { useState, useRef, useEffect, useCallback } from "react";
import Webcam from "react-webcam";
import SignatureCanvas from "react-signature-canvas";
import {
  User,
  Users,
  IdCard,
  Briefcase,
  UserCheck,
  Check,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  X,
} from "lucide-react";

const spring = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";
const ease = "cubic-bezier(0.4, 0, 0.2, 1)";

const f = { fontFamily: "var(--font-body)" };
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

const STEPS = ["Verify", "Photo", "Signature", "Done"];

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

// ─── Animated Card ────────────────────────────────────────────────────────────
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

// ─── Centered overlay ─────────────────────────────────────────────────────────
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
        minHeight: "calc(100vh - 56px)",
        display: "flex",
        flexDirection: "column",
        padding: "24px 20px 80px",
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
// STEP 1 — Verify Details
// ═══════════════════════════════════════════════════════════════════════════════
const StepVerify = ({
  user,
  repName,
  setRepName,
  onNext,
  onBack,
  onStepClick,
}) => {
  const canProceed = repName.trim().length > 0;

  return (
    <Overlay>
      <Card>
        <BackBtn onClick={onBack} />
        <StepLabel n={1} total={4} />
        <h2
          style={{
            ...t.headlineSm,
            color: "var(--color-text)",
            marginBottom: 4,
          }}
        >
          Verify details
        </h2>
        <p
          style={{ ...t.bodyMd, color: "var(--color-muted)", marginBottom: 18 }}
        >
          Confirm the guest details and enter representative name.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <ReadField icon={User} value={user?.name} />
          <div style={{ display: "flex", gap: 10 }}>
            <ReadField icon={IdCard} value={user?.id} />
            <ReadField icon={Briefcase} value={user?.dept} />
          </div>
          <div style={{ marginTop: 6 }}>
            <p
              style={{
                ...t.labelMd,
                color: "var(--color-accent)",
                marginBottom: 8,
              }}
            >
              Your name (admin/representative)
            </p>
            <OutlinedInput
              icon={UserCheck}
              value={repName}
              onChange={(e) => setRepName(e.target.value)}
              placeholder="Enter your full name…"
              autoFocus
            />
          </div>
        </div>

        <FilledBtn disabled={!canProceed} onClick={onNext}>
          Next <ChevronRight size={16} />
        </FilledBtn>
        <StepBar current={1} onStepClick={onStepClick} />
      </Card>
    </Overlay>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 2 — Photo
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
        <StepLabel n={2} total={4} />
        <h2
          style={{
            ...t.headlineSm,
            color: "var(--color-text)",
            marginBottom: 18,
          }}
        >
          Let's take their photo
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
                      Position face within the guide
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
        <StepBar current={2} onStepClick={onStepClick} />
      </Card>
    </Overlay>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 3 — Signature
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
        <StepLabel n={3} total={4} />
        <h2
          style={{
            ...t.headlineSm,
            color: "var(--color-text)",
            marginBottom: 4,
          }}
        >
          (Optional) Their signature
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
        <StepBar current={3} onStepClick={onStepClick} />
      </Card>
    </Overlay>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 4 — Done
// ═══════════════════════════════════════════════════════════════════════════════
const StepDone = ({ onReset, user, repName, photo, signature }) => {
  const [countdown, setCountdown] = useState(4);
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
            Registration complete!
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
              <ReadField icon={UserCheck} value={`Processed by: ${repName}`} />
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
            Next entry ({countdown}s)
          </FilledBtn>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// Root — Admin Registration Form
// ═══════════════════════════════════════════════════════════════════════════════
const AdminRegistrationForm = ({ user, onSubmit, onCancel }) => {
  const [step, setStep] = useState(1);
  const [repName, setRepName] = useState("");
  const [photo, setPhoto] = useState(null);
  const [signature, setSignature] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleBack = () => setStep((prev) => Math.max(1, prev - 1));
  const handleStepClick = (n) => setStep(n);

  const handleSubmit = async (finalSig) => {
    if (submitting) return;
    setSubmitting(true);
    const payload = {
      clientId: user.clientId,
      isProxy: true, // Always true for admin bypass
      representativeName: repName,
      photo,
      signature: typeof finalSig === "string" ? finalSig : signature,
      stationId: "ADMIN_PANEL",
      isAdminBypass: true, // Mark as admin bypass
    };
    try {
      await onSubmit(payload);
      setStep(4);
    } catch (err) {
      console.error("Submission failed:", err);
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setRepName("");
    setPhoto(null);
    setSignature(null);
    onCancel();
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
      {step === 1 && (
        <Overlay>
          <Card>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <h2 style={{ ...t.titleSm, color: "var(--color-muted)" }}>
                ADMIN MANUAL ENTRY
              </h2>
              <button
                onClick={handleReset}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--color-muted)",
                  cursor: "pointer",
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <X size={18} />
              </button>
            </div>
            <StepVerify
              user={user}
              repName={repName}
              setRepName={setRepName}
              onNext={() => setStep(2)}
              onBack={handleReset}
              onStepClick={handleStepClick}
            />
          </Card>
        </Overlay>
      )}
      {step === 2 && (
        <StepPhoto
          photo={photo}
          setPhoto={setPhoto}
          onNext={() => setStep(3)}
          onBack={handleBack}
          onStepClick={handleStepClick}
        />
      )}
      {step === 3 && (
        <StepSignature
          signature={signature}
          setSignature={setSignature}
          onNext={handleSubmit}
          submitting={submitting}
          onBack={handleBack}
          onStepClick={handleStepClick}
        />
      )}
      {step === 4 && (
        <StepDone
          onReset={handleReset}
          user={user}
          repName={repName}
          photo={photo}
          signature={signature}
        />
      )}
    </div>
  );
};

export default AdminRegistrationForm;
