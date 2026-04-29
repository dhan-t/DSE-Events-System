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
  X,
  Check,
  ChevronRight,
  RotateCcw,
  PenLine,
} from "lucide-react";

// ─── Step Progress Bar ────────────────────────────────────────────────────────
const STEPS = ["Claim", "Verify", "Photo", "Signature", "Done"];

const StepBar = ({ current, total = 5 }) => {
  return (
    <div className="flex items-center justify-center gap-0 mt-8 select-none">
      {Array.from({ length: total }).map((_, i) => {
        const stepNum = i + 1;
        const isDone = stepNum < current;
        const isActive = stepNum === current;
        const isLast = i === total - 1;

        return (
          <React.Fragment key={i}>
            <div className="flex flex-col items-center gap-1.5">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300"
                style={{
                  backgroundColor: isDone
                    ? "var(--color-accent)"
                    : isActive
                      ? "var(--color-text-base)"
                      : "transparent",
                  border: isDone
                    ? "2px solid var(--color-accent)"
                    : isActive
                      ? "2px solid var(--color-text-base)"
                      : "2px solid var(--color-border)",
                }}
              >
                {isDone ? (
                  <Check size={13} color="var(--color-bg)" strokeWidth={3} />
                ) : (
                  <span
                    className="text-[10px] font-black"
                    style={{
                      color: isActive
                        ? "var(--color-bg)"
                        : "var(--color-text-muted)",
                    }}
                  >
                    {stepNum}
                  </span>
                )}
              </div>
              <span
                className="text-[9px] font-bold uppercase tracking-wider"
                style={{
                  color: isActive
                    ? "var(--color-text-base)"
                    : isDone
                      ? "var(--color-accent)"
                      : "var(--color-text-muted)",
                }}
              >
                {STEPS[i]}
              </span>
            </div>
            {!isLast && (
              <div
                className="h-[2px] w-8 mb-5 transition-all duration-500"
                style={{
                  backgroundColor: isDone
                    ? "var(--color-accent)"
                    : "var(--color-border)",
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ─── Bento Card wrapper ───────────────────────────────────────────────────────
const BentoCard = ({ children, className = "", overflowVisible = false }) => (
  <div
    className={`w-full rounded-[32px] p-8 shadow-2xl animate-in zoom-in-95 duration-500 ${className} ${overflowVisible ? "overflow-visible" : "overflow-hidden"}`}
    style={{
      backgroundColor: "var(--color-surface)",
      border: "1px solid var(--color-border)",
      fontFamily: "'Roboto', sans-serif",
    }}
  >
    {children}
  </div>
);

// ─── Next Step Button ─────────────────────────────────────────────────────────
const NextButton = ({
  onClick,
  label = "Next",
  disabled = false,
  loading = false,
}) => (
  <button
    onClick={onClick}
    disabled={disabled || loading}
    className="w-full py-4 rounded-2xl font-bold text-sm uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed mt-6 shadow-lg"
    style={{
      backgroundColor: disabled ? "var(--color-border)" : "var(--color-accent)",
      color: disabled ? "var(--color-text-muted)" : "var(--color-bg)",
    }}
  >
    {loading ? "Processing..." : label}
    {!loading && label !== "Complete" && <ChevronRight size={18} />}
  </button>
);

// ─── STEP 0: Search ───────────────────────────────────────────────────────────
const StepSearch = ({ onSelect, searchProvider }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    const fetchResults = async () => {
      if (query.length > 1 && searchProvider) {
        const data = await searchProvider(query);
        setResults(data);
        setActiveIndex(data.length > 0 ? 0 : -1);
      } else {
        setResults([]);
        setActiveIndex(-1);
      }
    };
    const timer = setTimeout(fetchResults, 300);
    return () => clearTimeout(timer);
  }, [query, searchProvider]);

  const handleKeyDown = (e) => {
    if (results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === "Enter" && activeIndex !== -1) {
      e.preventDefault();
      if (results[activeIndex].attended !== 1) {
        onSelect(results[activeIndex]);
      }
    }
  };

  return (
    <div
      className="w-full max-w-md mx-auto"
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
      }}
    >
      <BentoCard className="text-center" overflowVisible={true}>
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm"
          style={{
            backgroundColor: "var(--color-bg)",
            border: "1px solid var(--color-border)",
          }}
        >
          <Search size={32} color="var(--color-accent)" />
        </div>
        <h2
          className="text-3xl font-black mb-2 uppercase tracking-tight"
          style={{ color: "var(--color-text-base)" }}
        >
          Who's checking in?
        </h2>
        <p
          className="text-xs font-bold uppercase tracking-widest mb-8"
          style={{ color: "var(--color-text-muted)" }}
        >
          Search for your name or ID to begin
        </p>

        <div className="relative w-full text-left z-50">
          <div
            className="flex items-center gap-3 px-5 py-4 rounded-2xl transition-all shadow-inner focus-within:ring-2 focus-within:ring-offset-0"
            style={{
              backgroundColor: "var(--color-bg)",
              border: "1.5px solid var(--color-border)",
            }}
          >
            <Search
              size={20}
              color="var(--color-text-muted)"
              style={{ flexShrink: 0 }}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="TYPE HERE..."
              autoFocus
              className="bg-transparent outline-none w-full text-sm font-bold uppercase placeholder:opacity-50"
              style={{
                color: "var(--color-text-base)",
                fontFamily: "'Roboto', sans-serif",
              }}
            />
          </div>

          {results.length > 0 && (
            <div
              className="absolute top-full left-0 right-0 mt-2 rounded-[24px] overflow-x-hidden overflow-y-auto max-h-[300px] shadow-2xl z-50 animate-in slide-in-from-top-2"
              style={{
                backgroundColor: "var(--color-surface)",
                border: "1px solid var(--color-border)",
              }}
            >
              {results.map((user, index) => {
                const isClaimed = user.attended === 1;
                const isActive = index === activeIndex;

                return (
                  <button
                    key={user.clientId || index}
                    onClick={() => !isClaimed && onSelect(user)}
                    onMouseEnter={() => !isClaimed && setActiveIndex(index)}
                    disabled={isClaimed}
                    className="w-full p-5 text-left flex justify-between items-center transition-colors border-b last:border-none"
                    style={{
                      backgroundColor: isClaimed
                        ? "var(--color-surface-hover)"
                        : isActive
                          ? "var(--color-accent)"
                          : "transparent",
                      borderColor: "var(--color-border)",
                      cursor: isClaimed ? "not-allowed" : "pointer",
                    }}
                  >
                    <div>
                      <p
                        className={`text-sm font-black uppercase ${isClaimed ? "line-through opacity-50" : ""}`}
                        style={{
                          color:
                            isActive && !isClaimed
                              ? "var(--color-bg)"
                              : "var(--color-text-base)",
                        }}
                      >
                        {user.name}
                      </p>
                      <p
                        className="text-[10px] font-bold uppercase tracking-widest mt-1"
                        style={{
                          color:
                            isActive && !isClaimed
                              ? "var(--color-bg)"
                              : "var(--color-text-muted)",
                        }}
                      >
                        {user.dept} • {user.id || "N/A"}
                      </p>
                    </div>
                    {isClaimed ? (
                      <span
                        className="text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded border"
                        style={{
                          color: "var(--color-text-muted)",
                          backgroundColor: "var(--color-surface)",
                          borderColor: "var(--color-border)",
                        }}
                      >
                        Claimed
                      </span>
                    ) : isActive ? (
                      <span
                        className="text-[9px] font-black uppercase tracking-widest"
                        style={{ color: "var(--color-bg)" }}
                      >
                        ↵ Select
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </BentoCard>
    </div>
  );
};

// ─── STEP 1: Claim Type ───────────────────────────────────────────────────────
const StepClaim = ({ user, onChoice }) => {
  const [selected, setSelected] = useState(null);

  return (
    <div
      className="w-full max-w-md mx-auto"
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
      }}
    >
      <BentoCard>
        <p
          className="text-xs font-bold uppercase tracking-widest mb-1"
          style={{ color: "var(--color-accent)" }}
        >
          Step 1
        </p>
        <h2
          className="text-xl font-bold mb-1 uppercase tracking-tight"
          style={{ color: "var(--color-text-base)" }}
        >
          Claim type
        </h2>
        <p
          className="text-sm mb-6 font-medium"
          style={{ color: "var(--color-text-muted)" }}
        >
          Who is checking in for{" "}
          <span
            className="font-bold"
            style={{ color: "var(--color-text-base)" }}
          >
            {user?.name?.split(" ")[0]}
          </span>
          ?
        </p>

        <div className="flex flex-col gap-3 mb-2">
          {[
            {
              val: false,
              icon: User,
              label: "I'm checking myself in",
              sub: "Self claim",
            },
            {
              val: true,
              icon: Users,
              label: "I'm checking in for someone else",
              sub: "Authorized representative",
            },
          ].map(({ val, icon: Icon, label, sub }) => (
            <button
              key={String(val)}
              onClick={() => setSelected(val)}
              className="flex items-center gap-4 p-4 rounded-2xl text-left transition-all active:scale-[0.98]"
              style={{
                backgroundColor:
                  selected === val ? "var(--color-accent)" : "var(--color-bg)",
                border: `1.5px solid ${selected === val ? "var(--color-accent)" : "var(--color-border)"}`,
                color:
                  selected === val
                    ? "var(--color-bg)"
                    : "var(--color-text-base)",
              }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor:
                    selected === val
                      ? "var(--color-bg)"
                      : "var(--color-surface)",
                }}
              >
                <Icon
                  size={20}
                  color={
                    selected === val
                      ? "var(--color-accent)"
                      : "var(--color-accent)"
                  }
                />
              </div>
              <div>
                <p className="text-sm font-bold uppercase">{label}</p>
                <p
                  className="text-[10px] font-bold uppercase tracking-widest mt-0.5"
                  style={{
                    color:
                      selected === val
                        ? "var(--color-bg)"
                        : "var(--color-text-muted)",
                  }}
                >
                  {sub}
                </p>
              </div>
            </button>
          ))}
        </div>
        <NextButton
          label="Next"
          disabled={selected === null}
          onClick={() => onChoice(selected)}
        />
        <StepBar current={1} />
      </BentoCard>
    </div>
  );
};

// ─── STEP 2: Verify Attendee ──────────────────────────────────────────────────
const StepVerify = ({ user, isProxy, repName, setRepName, onNext }) => {
  const canProceed = !isProxy || repName.trim().length > 0;

  return (
    <div
      className="w-full max-w-md mx-auto"
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
      }}
    >
      <BentoCard>
        <p
          className="text-xs font-bold uppercase tracking-widest mb-1"
          style={{ color: "var(--color-accent)" }}
        >
          Step 2
        </p>
        <h2
          className="text-xl font-bold mb-6 uppercase tracking-tight"
          style={{ color: "var(--color-text-base)" }}
        >
          Verify Identity
        </h2>

        <div className="flex flex-col gap-3">
          {/* Read Only Data */}
          <div
            className="flex items-center gap-3 px-4 py-3 rounded-2xl"
            style={{ backgroundColor: "var(--color-bg)", opacity: 0.6 }}
          >
            <User
              size={18}
              color="var(--color-text-muted)"
              style={{ flexShrink: 0 }}
            />
            <span
              className="w-full text-sm font-bold uppercase tracking-wider"
              style={{ color: "var(--color-text-base)" }}
            >
              {user?.name || ""}
            </span>
          </div>

          <div className="flex gap-3">
            <div
              className="flex flex-1 items-center gap-3 px-4 py-3 rounded-2xl"
              style={{ backgroundColor: "var(--color-bg)", opacity: 0.6 }}
            >
              <IdCard
                size={18}
                color="var(--color-text-muted)"
                style={{ flexShrink: 0 }}
              />
              <span
                className="w-full text-xs font-bold uppercase tracking-widest"
                style={{ color: "var(--color-text-base)" }}
              >
                {user?.id || "—"}
              </span>
            </div>
            <div
              className="flex flex-1 items-center gap-3 px-4 py-3 rounded-2xl"
              style={{ backgroundColor: "var(--color-bg)", opacity: 0.6 }}
            >
              <Briefcase
                size={18}
                color="var(--color-text-muted)"
                style={{ flexShrink: 0 }}
              />
              <span
                className="w-full text-xs font-bold uppercase tracking-widest truncate"
                style={{ color: "var(--color-text-base)" }}
              >
                {user?.dept || "—"}
              </span>
            </div>
          </div>

          {/* Proxy Input */}
          {isProxy && (
            <div className="mt-4 animate-in slide-in-from-top-2 duration-300">
              <label
                className="text-[10px] font-black uppercase tracking-widest mb-2 flex items-center gap-2"
                style={{ color: "var(--color-accent)" }}
              >
                <span
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: "var(--color-accent)" }}
                />
                Your Name (Representative)
              </label>
              <div
                className="flex items-center gap-3 px-4 py-4 rounded-2xl transition-all shadow-inner focus-within:ring-1"
                style={{
                  backgroundColor: "var(--color-bg)",
                  border: "1.5px solid var(--color-accent)",
                }}
              >
                <UserCheck
                  size={18}
                  color="var(--color-accent)"
                  style={{ flexShrink: 0 }}
                />
                <input
                  type="text"
                  value={repName}
                  onChange={(e) => setRepName(e.target.value)}
                  placeholder="TYPE YOUR FULL NAME..."
                  autoFocus
                  className="bg-transparent outline-none w-full text-sm font-bold uppercase placeholder:opacity-50"
                  style={{
                    color: "var(--color-text-base)",
                    fontFamily: "'Roboto', sans-serif",
                  }}
                />
              </div>
            </div>
          )}
        </div>
        <NextButton label="Next" disabled={!canProceed} onClick={onNext} />
        <StepBar current={2} />
      </BentoCard>
    </div>
  );
};

// ─── STEP 3: Photo ────────────────────────────────────────────────────────────
const StepPhoto = ({ photo, setPhoto, onNext }) => {
  const webcamRef = useRef(null);
  const [previewing, setPreviewing] = useState(!!photo);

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
    <div
      className="w-full max-w-md mx-auto"
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
      }}
    >
      <BentoCard>
        <p
          className="text-xs font-bold uppercase tracking-widest mb-1"
          style={{ color: "var(--color-accent)" }}
        >
          Step 3
        </p>
        <h2
          className="text-xl font-bold mb-6 uppercase tracking-tight"
          style={{ color: "var(--color-text)" }}
        >
          Photo Capture
        </h2>

        <div
          className="relative rounded-2xl overflow-hidden mb-6 bg-black"
          style={{
            aspectRatio: "4/3",
            border: "1.5px solid var(--color-border)",
          }}
        >
          {!previewing ? (
            <>
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                mirrored={true}
                videoConstraints={{ facingMode: "user" }}
                className="w-full h-full object-cover animate-in fade-in duration-1000"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <svg
                  viewBox="0 0 100 130"
                  className="w-1/3 h-auto opacity-40"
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
                <p className="text-white text-[10px] font-bold uppercase tracking-widest mt-4 bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-sm">
                  Center face in guide
                </p>
              </div>
            </>
          ) : (
            <img
              src={photo}
              alt="Captured"
              className="w-full h-full object-cover animate-in zoom-in-95 duration-200"
            />
          )}
        </div>

        <div className="flex justify-center mb-2">
          {!previewing ? (
            <button
              onClick={capture}
              className="w-16 h-16 rounded-full flex items-center justify-center transition-all active:scale-95 shadow-lg bg-white"
              style={{ border: "4px solid var(--color-border)" }}
            >
              <div
                className="w-12 h-12 rounded-full bg-white"
                style={{ border: "2px solid rgba(0,0,0,0.1)" }}
              />
            </button>
          ) : (
            <button
              onClick={retake}
              className="w-16 h-16 rounded-full flex items-center justify-center transition-all active:scale-95 shadow-lg"
              style={{ backgroundColor: "#ef4444" }}
            >
              <RotateCcw size={24} color="#fff" strokeWidth={3} />
            </button>
          )}
        </div>

        <NextButton label="Next" disabled={!photo} onClick={onNext} />
        <StepBar current={3} />
      </BentoCard>
    </div>
  );
};

// ─── STEP 4: Signature ────────────────────────────────────────────────────────
const StepSignature = ({ signature, setSignature, onNext, submitting }) => {
  const sigPad = useRef(null);

  const handleSave = () => {
    if (!sigPad.current || sigPad.current.isEmpty()) {
      setSignature(null);
      onNext();
      return;
    }
    const dataUrl = sigPad.current.getCanvas().toDataURL("image/png");
    setSignature(dataUrl);
    onNext();
  };

  const handleClear = () => {
    sigPad.current?.clear();
    setSignature(null);
  };

  return (
    <div
      className="w-full max-w-md mx-auto"
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
      }}
    >
      <BentoCard>
        <p
          className="text-xs font-bold uppercase tracking-widest mb-1"
          style={{ color: "var(--color-accent)" }}
        >
          Step 4
        </p>
        <h2
          className="text-xl font-bold mb-1 uppercase tracking-tight"
          style={{ color: "var(--color-text)" }}
        >
          (Optional) Signature
        </h2>
        <p
          className="text-xs font-bold uppercase tracking-widest mb-5 opacity-60"
          style={{ color: "var(--color-text)" }}
        >
          Sign below or skip this step.
        </p>

        <div
          className="relative rounded-2xl overflow-hidden mb-4 h-[200px] w-full"
          style={{
            border: "1.5px dashed var(--color-border)",
            backgroundColor: "#fff",
            cursor: "crosshair",
          }}
        >
          <div className="absolute left-6 bottom-[28%] translate-y-full pt-1 pointer-events-none">
            <PenLine size={15} style={{ color: "rgba(0,0,0,0.2)" }} />
          </div>
          <SignatureCanvas
            ref={sigPad}
            penColor="#1a1a1a"
            backgroundColor="rgba(255,255,255,1)"
            canvasProps={{
              className: "w-full h-full",
            }}
          />
        </div>

        <button
          onClick={handleClear}
          className="text-[10px] font-bold uppercase tracking-widest transition-colors mb-1 hover:opacity-70"
          style={{ color: "var(--color-muted)" }}
        >
          Clear Pad
        </button>

        <NextButton
          label="Complete Registration"
          onClick={handleSave}
          loading={submitting}
        />
        <StepBar current={4} />
      </BentoCard>
    </div>
  );
};

// ─── STEP 5: Done ─────────────────────────────────────────────────────────────
const StepDone = ({ onReset }) => {
  const [countdown, setCountdown] = useState(6);

  useEffect(() => {
    if (countdown <= 0) {
      onReset();
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, onReset]);

  return (
    <div
      className="w-full max-w-md mx-auto"
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
      }}
    >
      <BentoCard className="text-center">
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 animate-in zoom-in-50 duration-500 shadow-inner"
          style={{
            backgroundColor: "var(--color-button-secondary)",
            border: "4px solid var(--color-button-secondary-hover)",
          }}
        >
          <Check size={48} color="var(--color-bg)" strokeWidth={4} />
        </div>

        <h2
          className="text-3xl font-black uppercase tracking-tight mb-2"
          style={{ color: "var(--color-text-base)" }}
        >
          You're all set!
        </h2>
        <p
          className="text-xs font-bold uppercase tracking-widest mb-10"
          style={{ color: "var(--color-text-muted)" }}
        >
          Your registration is complete. <br /> You may now proceed.
        </p>

        <button
          onClick={onReset}
          className="w-full py-5 rounded-[24px] font-black text-sm uppercase tracking-widest transition-all active:scale-[0.98] shadow-lg"
          style={{
            backgroundColor: "var(--color-button-secondary)",
            color: "var(--color-bg)",
          }}
        >
          Finish ({countdown}s)
        </button>

        <div className="flex items-center justify-center gap-0 mt-8 select-none">
          {Array.from({ length: 5 }).map((_, i) => (
            <React.Fragment key={i}>
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: "var(--color-button-secondary)",
                    border: "2px solid var(--color-button-secondary)",
                  }}
                >
                  <Check size={13} color="var(--color-bg)" strokeWidth={3} />
                </div>
                <span
                  className="text-[9px] font-bold uppercase tracking-wider"
                  style={{ color: "var(--color-button-secondary)" }}
                >
                  {STEPS[i]}
                </span>
              </div>
              {i < 4 && (
                <div
                  className="h-[2px] w-8 mb-5"
                  style={{ backgroundColor: "var(--color-button-secondary)" }}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </BentoCard>
    </div>
  );
};

// ─── Root RegistrationForm ────────────────────────────────────────────────────
const RegistrationForm = ({ eventSettings, searchProvider, onSubmit }) => {
  const [step, setStep] = useState(0); // 0 = Search
  const [user, setUser] = useState(null);

  // Registration Payload State
  const [isProxy, setIsProxy] = useState(false);
  const [repName, setRepName] = useState("");
  const [photo, setPhoto] = useState(null);
  const [signature, setSignature] = useState(null);

  const [submitting, setSubmitting] = useState(false);

  const handleUserSelect = (selected) => {
    setUser(selected);
    setStep(1); // Move to Claim Type
  };

  const handleClaimChoice = (proxy) => {
    setIsProxy(proxy);
    setStep(2);
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    const payload = {
      ...user,
      isProxy,
      representativeName: isProxy ? repName : "",
      photo,
      signature,
    };
    try {
      await onSubmit(payload);
      setStep(5); // Move to Success Screen ONLY if API succeeds
    } catch (err) {
      console.error("Submission failed", err);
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
      className="w-full max-w-md mx-auto"
      style={{ fontFamily: "'Roboto', sans-serif" }}
    >
      {step === 0 && (
        <StepSearch
          onSelect={handleUserSelect}
          searchProvider={searchProvider}
        />
      )}
      {step === 1 && <StepClaim user={user} onChoice={handleClaimChoice} />}
      {step === 2 && (
        <StepVerify
          user={user}
          isProxy={isProxy}
          repName={repName}
          setRepName={setRepName}
          onNext={() => setStep(3)}
        />
      )}
      {step === 3 && (
        <StepPhoto
          photo={photo}
          setPhoto={setPhoto}
          onNext={() => setStep(4)}
        />
      )}
      {step === 4 && (
        <StepSignature
          signature={signature}
          setSignature={setSignature}
          onNext={handleSubmit}
          submitting={submitting}
        />
      )}
      {step === 5 && <StepDone onReset={handleReset} />}

      {/* Cancel button — only shows when deep in a flow (Steps 1-4) */}
      {step > 0 && step < 5 && (
        <button
          onClick={handleReset}
          className="w-full mt-4 py-3 text-[10px] font-black uppercase tracking-[0.2em] transition-colors rounded-2xl hover:opacity-70"
          style={{ color: "var(--color-text-muted)" }}
        >
          Cancel & Return to Search
        </button>
      )}
    </div>
  );
};

export default RegistrationForm;
