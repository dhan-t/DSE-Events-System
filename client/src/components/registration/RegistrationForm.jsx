import React, { useState, useRef, useEffect } from 'react';
import Webcam from 'react-webcam';
import SignatureCanvas from 'react-signature-canvas';
import { Camera, PenTool, Check, Users, X, RefreshCw } from 'lucide-react';
// ❗ Using the filename you confirmed works
import M3Button from '../common/Button.jsx';

const RegistrationForm = ({ user, onSubmit, onCancel }) => {
  const [isProxy, setIsProxy] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [signature, setSignature] = useState(null);
  const [activeModal, setActiveModal] = useState(null);

  const handleComplete = () => {
    // Photo is mandatory
    if (!photo) {
      alert("Please capture a photo before completing.");
      return;
    }

    // Prepare payload
    const payload = { 
      ...user, 
      isProxy, 
      photo, 
      signature // Signature is optional (null if not signed)
    };

    console.log("🚀 Submitting Registration:", payload);
    onSubmit(payload);
  };

  return (
    <div className="bg-bank-surface border border-bank-border rounded-[32px] p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-500">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-2xl font-black text-bank-cream tracking-tighter">Guest Registration</h2>
          <p className="text-bank-muted text-[10px] font-bold uppercase tracking-widest mt-1">
            {isProxy ? "Processing Proxy for" : "Confirming"} {user.firstName} {user.lastName}
          </p>
        </div>
        
        <button 
          onClick={() => setIsProxy(!isProxy)}
          className={`flex items-center gap-3 px-4 py-2 rounded-full border transition-all ${
            isProxy ? 'bg-bank-accent/10 border-bank-accent text-bank-accent' : 'border-bank-border text-bank-muted'
          }`}
        >
          <Users size={16} />
          <span className="text-[10px] font-black uppercase tracking-tight">Proxy Claim</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="grid grid-cols-2 gap-4">
          <DataField label="Employee ID" value={user.id} />
          <DataField label="Department" value={user.dept} />
          <div className="col-span-2">
            <DataField label="Full Name" value={`${user.firstName} ${user.lastName}`} />
          </div>
          
          <div className={`col-span-2 p-4 rounded-2xl border flex items-center gap-3 transition-all ${photo ? 'bg-bank-accent/10 border-bank-accent/30 text-bank-accent' : 'bg-bank-surface border-bank-border text-bank-muted'}`}>
            {photo ? <Check size={18} /> : <div className="w-4 h-4 rounded-full border-2 border-current animate-pulse" />}
            <p className="text-[10px] font-black uppercase tracking-widest">{photo ? "Photo Captured" : "Waiting for Photo"}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <HardwareButton 
            icon={Camera} 
            label={isProxy ? "Claimant Photo" : "Take Photo"} 
            isCaptured={!!photo}
            onClick={() => setActiveModal('camera')}
          />
          <HardwareButton 
            icon={PenTool} 
            label="Signature (Optional)" 
            isCaptured={!!signature}
            onClick={() => setActiveModal('signature')}
          />
        </div>
      </div>

      <div className="mt-10 pt-6 border-t border-bank-border flex justify-end gap-3">
        <M3Button variant="secondary" onClick={onCancel}>Cancel</M3Button>
        <M3Button variant="primary" icon={Check} onClick={handleComplete}>
          Complete Registration
        </M3Button>
      </div>

      {activeModal === 'camera' && (
        <CameraModal 
          onSave={(img) => { setPhoto(img); setActiveModal(null); }} 
          onClose={() => setActiveModal(null)} 
        />
      )}
      {activeModal === 'signature' && (
        <SignatureModal 
          onSave={(sig) => { setSignature(sig); setActiveModal(null); }} 
          onClose={() => setActiveModal(null)} 
        />
      )}
    </div>
  );
};

// --- CAMERA MODAL ---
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
    <div className="fixed inset-0 bg-bank-bg/90 backdrop-blur-xl flex items-center justify-center z-50 p-6">
      <div className="bg-bank-surface border border-bank-border rounded-[40px] p-8 w-full max-w-md shadow-2xl text-center">
        <h3 className="text-bank-cream font-black uppercase tracking-[0.3em] text-xs mb-6">Camera Capture</h3>
        <div className="relative aspect-square rounded-[32px] overflow-hidden bg-black mb-8 border-4 border-bank-border">
          {!preview ? (
            <>
              <Webcam ref={webcamRef} screenshotFormat="image/jpeg" className="w-full h-full object-cover" />
              {isCounting && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <span className="text-8xl font-black text-white drop-shadow-2xl animate-ping">{countdown}</span>
                </div>
              )}
            </>
          ) : (
            <img src={preview} className="w-full h-full object-cover animate-in fade-in" alt="Preview" />
          )}
        </div>
        <div className="flex flex-col gap-3">
          {!preview ? (
            <M3Button variant="secondary" onClick={() => setIsCounting(false)}>Pause Countdown</M3Button>
          ) : (
            <>
              <M3Button variant="primary" onClick={() => onSave(preview)}>Save Photo</M3Button>
              <M3Button variant="ghost" icon={RefreshCw} onClick={() => { setPreview(null); setCountdown(3); setIsCounting(true); }}>Retake</M3Button>
            </>
          )}
          <button onClick={onClose} className="mt-4 text-bank-muted text-[10px] font-bold uppercase tracking-widest hover:text-bank-cream transition-colors">Close</button>
        </div>
      </div>
    </div>
  );
};

// --- 🖋️ SIGNATURE MODAL (FIXED LOGIC) ---
const SignatureModal = ({ onSave, onClose }) => {
  const sigPad = useRef(null);

  const handleFinish = () => {
    // 1. Safety check: ensure the component is actually mounted and has a reference
    if (!sigPad.current) {
      console.error("❌ Signature Pad ref is null");
      return;
    }

    if (sigPad.current.isEmpty()) {
      alert("Please sign before confirming.");
      return;
    }
    
    try {
      // 2. We use getCanvas() instead of getTrimmedCanvas() first to see if it resolves
      // If this works, the issue was the 'trimming' calculation
      const canvas = sigPad.current.getCanvas();
      const dataUrl = canvas.toDataURL('image/png');
      
      console.log("🖊️ Signature Captured Successfully");
      onSave(dataUrl);
    } catch (err) {
      // 3. Log the ACTUAL error to the console so we can see the stack trace
      console.error("❌ Signature capture failed:", err);
      alert("Could not process signature. Error: " + err.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-bank-bg/90 backdrop-blur-xl flex items-center justify-center z-50 p-6">
      <div className="bg-bank-surface border border-bank-border rounded-[40px] p-8 w-full max-w-2xl shadow-2xl text-center">
        <h3 className="text-bank-cream font-black uppercase tracking-[0.3em] text-xs mb-2">Digital Signature</h3>
        <p className="text-bank-muted text-[10px] font-bold uppercase tracking-widest mb-8 italic">Sign using your mouse or trackpad</p>
        
        {/* We use a fixed height/width here to force the canvas context to initialize */}
        <div className="bg-white rounded-3xl mb-8 border-4 border-bank-border overflow-hidden flex justify-center">
          <SignatureCanvas 
            ref={sigPad}
            penColor="#1C1C1E"
            backgroundColor="rgba(255,255,255,0)" // Transparent background for the PNG
            canvasProps={{ 
              width: 500, 
              height: 250, 
              className: "cursor-crosshair" 
            }} 
          />
        </div>

        <div className="flex gap-4">
          <M3Button 
            className="flex-1" 
            variant="ghost" 
            onClick={() => sigPad.current?.clear()}
          >
            Clear Pad
          </M3Button>
          <M3Button 
            className="flex-1" 
            variant="primary" 
            onClick={handleFinish}
          >
            Confirm Signature
          </M3Button>
        </div>
        <button onClick={onClose} className="mt-6 text-bank-muted text-[10px] font-bold uppercase tracking-widest hover:text-bank-cream transition-colors">Go Back</button>
      </div>
    </div>
  );
};

const DataField = ({ label, value }) => (
  <div className="bg-bank-bg/30 p-4 rounded-2xl border border-bank-border">
    <label className="block text-[9px] font-black text-bank-accent uppercase tracking-widest mb-1">{label}</label>
    <p className="text-bank-cream font-bold text-sm truncate">{value || '---'}</p>
  </div>
);

const HardwareButton = ({ icon: Icon, label, isCaptured, onClick }) => (
  <button 
    onClick={onClick}
    className={`aspect-square rounded-[32px] border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all group overflow-hidden relative ${
      isCaptured ? 'bg-bank-accent/5 border-bank-accent' : 'bg-bank-bg/20 border-bank-border hover:border-bank-muted'
    }`}
  >
    {isCaptured ? (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-bank-accent text-bank-bg animate-in fade-in zoom-in duration-300">
        <Check size={32} strokeWidth={3} />
        <span className="text-[10px] font-black uppercase mt-2">Captured</span>
      </div>
    ) : (
      <>
        <Icon className="text-bank-muted group-hover:text-bank-accent transition-colors" size={32} />
        <span className="text-[10px] font-black uppercase text-bank-muted text-center px-4 leading-tight group-hover:text-bank-cream transition-colors">
          {label}
        </span>
      </>
    )}
  </button>
);

export default RegistrationForm;