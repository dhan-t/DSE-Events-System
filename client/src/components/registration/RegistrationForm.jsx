import React, { useState, useRef, useEffect } from "react";
import Webcam from "react-webcam";
import SignatureCanvas from "react-signature-canvas";
import {
  Camera,
  PenTool,
  Check,
  Users,
  User,
  UserCheck,
  Briefcase,
  IdCard,
  X,
  RefreshCw,
} from "lucide-react";
import M3Button from "../common/Button.jsx";

const RegistrationForm = ({ user, eventSettings, onSubmit, onCancel }) => {
  const [step, setStep] = useState("choice"); // 'choice' or 'form'
  const [isProxy, setIsProxy] = useState(false);
  const [repName, setRepName] = useState("");
  const [photo, setPhoto] = useState(null);
  const [signature, setSignature] = useState(null);
  const [activeModal, setActiveModal] = useState(null);

  const handleComplete = () => {
    if (!photo) {
      alert("Please capture a photo before completing.");
      return;
    }
    if (isProxy && !repName.trim()) {
      alert("Please enter the name of the Authorized Representative.");
      return;
    }

    const payload = {
      ...user,
      isProxy,
      representativeName: isProxy ? repName : "",
      photo,
      signature,
      stationId: window.localStorage.getItem("stationId") || "Terminal-1",
    };

    console.log("🚀 Submitting Registration:", payload);
    onSubmit(payload);
  };

  // --- 1. CHOICE SCREEN (Global CSS) ---
  if (step === "choice") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
        <div className="w-full max-w-lg bg-bank-surface border border-bank-border rounded-[24px] p-8 shadow-2xl">
          <h2 className="text-2xl font-bold text-bank-cream mb-2 text-center">
            Claim Type
          </h2>
          <p className="text-bank-muted text-sm text-center mb-8">
            Please select how this registration is being claimed.
          </p>

          <div className="flex flex-col gap-4 mb-8">
            <button
              onClick={() => {
                setIsProxy(false);
                setStep("form");
              }}
              className="flex items-center gap-4 p-5 rounded-2xl bg-bank-bg border-2 border-transparent hover:border-bank-accent transition-all text-left group"
            >
              <div className="p-3 bg-bank-surface rounded-full shadow-sm text-bank-muted group-hover:text-bank-accent transition-colors">
                <User size={24} />
              </div>
              <div>
                <h3 className="font-bold text-bank-cream group-hover:text-bank-accent transition-colors">
                  I am the Client
                </h3>
                <p className="text-xs text-bank-muted font-medium mt-1">
                  Claiming for myself
                </p>
              </div>
            </button>
            <button
              onClick={() => {
                setIsProxy(true);
                setStep("form");
              }}
              className="flex items-center gap-4 p-5 rounded-2xl bg-bank-bg border-2 border-transparent hover:border-bank-accent transition-all text-left group"
            >
              <div className="p-3 bg-bank-surface rounded-full shadow-sm text-bank-muted group-hover:text-bank-accent transition-colors">
                <Users size={24} />
              </div>
              <div>
                <h3 className="font-bold text-bank-cream group-hover:text-bank-accent transition-colors">
                  I am a Representative
                </h3>
                <p className="text-xs text-bank-muted font-medium mt-1">
                  Claiming on behalf of the client
                </p>
              </div>
            </button>
          </div>
          <button
            onClick={onCancel}
            className="w-full py-3 text-red-500 font-bold hover:bg-red-500/10 rounded-xl transition-colors"
          >
            Cancel Registration
          </button>
        </div>
      </div>
    );
  }

  // --- 2. MAIN FORM (Mockup Layout with Global CSS) ---
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl bg-bank-surface border border-bank-border rounded-[24px] p-8 shadow-2xl flex flex-col animate-in zoom-in-95 duration-300">
        {/* HEADER */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-bank-cream tracking-tight">
            {eventSettings?.eventName || "General Assembly"}
          </h2>
          <p className="text-sm text-bank-muted mt-1 font-medium">
            Attendance form <span className="mx-2 opacity-50">|</span>{" "}
            {eventSettings?.eventDate || "April 15, 2026"}
          </p>
        </div>

        {/* TOP ROW: Photo & Data */}
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          {/* PHOTO BOX */}
          <div
            onClick={() => !photo && setActiveModal("camera")}
            className={`w-full md:w-[220px] h-[220px] rounded-2xl flex items-center justify-center relative overflow-hidden transition-all flex-shrink-0 border-2
              ${photo ? "bg-black border-bank-border" : "bg-bank-bg cursor-pointer border-transparent hover:border-bank-accent"}`}
          >
            {photo ? (
              <div className="w-full h-full relative group">
                <img
                  src={photo}
                  alt="Verification"
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setPhoto(null);
                  }}
                  className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white font-bold"
                >
                  <RefreshCw size={24} className="mb-2" />
                  Retake Photo
                </button>
              </div>
            ) : (
              <span className="text-sm text-bank-muted font-medium">
                image here
              </span>
            )}
          </div>

          {/* INPUT FIELDS */}
          <div className="flex-1 flex flex-col gap-3 justify-start">
            <MockupInput
              icon={User}
              value={user.name || "CLIENT NAME"}
              disabled
            />

            {/* Conditional Representative Field */}
            {isProxy && (
              <div className="animate-in slide-in-from-top-2">
                <MockupInput
                  icon={UserCheck}
                  value={repName}
                  onChange={(e) => setRepName(e.target.value)}
                  placeholder="REPRESENTATIVE NAME"
                  autoFocus
                  highlight
                />
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <MockupInput icon={IdCard} value={user.id || "EMP-ID"} disabled />
              <MockupInput
                icon={Briefcase}
                value={user.dept || "DEPARTMENT"}
                disabled
              />
            </div>
          </div>
        </div>

        {/* SIGNATURE BOX */}
        <div
          onClick={() => !signature && setActiveModal("signature")}
          className={`w-full h-[120px] rounded-2xl p-4 flex items-start gap-3 relative transition-all border-2
            ${signature ? "bg-bank-surface border-bank-border" : "bg-bank-bg cursor-pointer border-transparent hover:border-bank-accent"}`}
        >
          <PenTool size={16} className="text-bank-muted mt-1 flex-shrink-0" />
          {signature ? (
            <div className="flex-1 h-full relative group">
              <img
                src={signature}
                className="h-full w-full object-contain"
                alt="Signature"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSignature(null);
                }}
                className="absolute top-0 right-0 text-xs font-bold text-white bg-red-500 px-3 py-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
              >
                Clear
              </button>
            </div>
          ) : (
            <span className="text-sm text-bank-muted font-medium mt-0.5">
              Sign here
            </span>
          )}
        </div>

        {/* ACTION BUTTONS */}
        <div className="mt-6 flex flex-col gap-3">
          <button
            onClick={handleComplete}
            className="w-full py-3.5 bg-bank-accent hover:opacity-90 text-bank-bg font-semibold rounded-[12px] flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <Check size={18} strokeWidth={3} />
            Complete registration
          </button>
          <button
            onClick={onCancel}
            className="w-full py-3.5 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-[12px] transition-all active:scale-[0.98]"
          >
            Cancel
          </button>
        </div>
      </div>

      {/* MODALS */}
      {activeModal === "camera" && (
        <CameraModal
          onSave={(img) => {
            setPhoto(img);
            setActiveModal(null);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === "signature" && (
        <SignatureModal
          onSave={(sig) => {
            setSignature(sig);
            setActiveModal(null);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  );
};

// --- CUSTOM INPUT (Global CSS Mapped) ---
const MockupInput = ({
  icon: Icon,
  value,
  placeholder,
  disabled,
  onChange,
  autoFocus,
  highlight,
}) => (
  <div
    className={`flex items-center gap-3 bg-bank-bg p-4 rounded-[12px] w-full border-2 transition-colors 
    ${!disabled ? "focus-within:border-bank-accent shadow-sm" : "border-transparent opacity-80"}
    ${highlight ? "border-bank-accent/50" : "border-transparent"}`}
  >
    {Icon && (
      <Icon
        size={18}
        className={`flex-shrink-0 ${highlight ? "text-bank-accent" : "text-bank-muted"}`}
      />
    )}
    <input
      type="text"
      value={value}
      onChange={onChange}
      disabled={disabled}
      placeholder={placeholder}
      autoFocus={autoFocus}
      className="bg-transparent outline-none w-full text-bank-cream font-medium placeholder:text-bank-muted placeholder:font-medium placeholder:uppercase text-sm"
    />
  </div>
);

// --- MODALS (Updated to use Global Variables) ---

const CameraModal = ({ onSave, onClose }) => {
  const webcamRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [countdown, setCountdown] = useState(3);
  const [isCounting, setIsCounting] = useState(true);

  useEffect(() => {
    let timer;
    if (isCounting && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (countdown === 0 && isCounting) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        setPreview(imageSrc);
        setIsCounting(false);
      }
    }
    return () => clearTimeout(timer);
  }, [countdown, isCounting]);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[60] p-6">
      <div className="bg-bank-surface border border-bank-border rounded-[24px] p-6 w-full max-w-md shadow-2xl text-center">
        <h3 className="text-bank-cream font-bold uppercase tracking-widest text-xs mb-4">
          Camera Capture
        </h3>
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-black mb-6">
          {!preview ? (
            <>
              <Webcam
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full h-full object-cover"
              />
              {isCounting && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                  <span className="text-8xl font-black text-white drop-shadow-2xl animate-ping">
                    {countdown}
                  </span>
                </div>
              )}
            </>
          ) : (
            <img
              src={preview}
              className="w-full h-full object-cover animate-in fade-in"
              alt="Preview"
            />
          )}
        </div>
        <div className="flex flex-col gap-3">
          {!preview ? (
            <button
              onClick={() => setIsCounting(false)}
              className="w-full py-3 bg-bank-bg text-bank-cream font-bold rounded-xl border border-bank-border hover:border-bank-muted transition-colors"
            >
              Pause Countdown
            </button>
          ) : (
            <>
              <button
                onClick={() => onSave(preview)}
                className="w-full py-3 bg-bank-accent text-bank-bg font-bold rounded-xl hover:opacity-90 transition-opacity"
              >
                Save Photo
              </button>
              <button
                onClick={() => {
                  setPreview(null);
                  setCountdown(3);
                  setIsCounting(true);
                }}
                className="w-full py-3 bg-bank-bg text-bank-cream font-bold rounded-xl border border-bank-border hover:border-bank-muted transition-colors"
              >
                Retake
              </button>
            </>
          )}
          <button
            onClick={onClose}
            className="mt-2 text-bank-muted font-bold text-sm hover:text-bank-cream transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const SignatureModal = ({ onSave, onClose }) => {
  const sigPad = useRef(null);

  const handleFinish = () => {
    if (!sigPad.current) return;
    if (sigPad.current.isEmpty()) {
      alert("Please sign before confirming.");
      return;
    }
    try {
      const canvas = sigPad.current.getCanvas();
      const dataUrl = canvas.toDataURL("image/png");
      onSave(dataUrl);
    } catch (err) {
      console.error("❌ Signature capture failed:", err);
      alert("Could not process signature. Error: " + err.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[60] p-6">
      <div className="bg-bank-surface border border-bank-border rounded-[24px] p-6 w-full max-w-2xl shadow-2xl text-center">
        <h3 className="text-bank-cream font-bold uppercase tracking-widest text-xs mb-2">
          Digital Signature
        </h3>
        <p className="text-bank-muted text-[10px] font-bold uppercase tracking-widest mb-6 italic">
          Sign using your mouse or trackpad
        </p>

        <div className="bg-white rounded-2xl mb-6 border-4 border-bank-border overflow-hidden flex justify-center">
          <SignatureCanvas
            ref={sigPad}
            penColor="#1C1C1E"
            backgroundColor="rgba(255,255,255,0)"
            canvasProps={{
              width: 500,
              height: 250,
              className: "cursor-crosshair",
            }}
          />
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => sigPad.current?.clear()}
            className="flex-1 py-3 bg-bank-bg border border-bank-border text-bank-cream hover:border-bank-muted transition-colors font-bold rounded-xl"
          >
            Clear Pad
          </button>
          <button
            onClick={handleFinish}
            className="flex-1 py-3 bg-bank-accent hover:opacity-90 transition-opacity text-bank-bg font-bold rounded-xl"
          >
            Confirm Signature
          </button>
        </div>
        <button
          onClick={onClose}
          className="mt-4 text-bank-muted font-bold text-sm hover:text-bank-cream transition-colors"
        >
          Go Back
        </button>
      </div>
    </div>
  );
};

export default RegistrationForm;
