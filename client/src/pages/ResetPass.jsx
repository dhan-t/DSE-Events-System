import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, ShieldAlert, ArrowRight } from "lucide-react";
import { SERVER_URL } from "../config/server";

const ResetPass = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("");
  const [pass1, setPass1] = useState("");
  const [pass2, setPass2] = useState("");

  const handleValidate = async () => {
    const res = await fetch(`${SERVER_URL}/api/admin/validate-username`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username }),
    });
    const data = await res.json();
    if (data.exists) setStep(2);
    else alert("Access Denied: Subject not found.");
  };

  const handleFinalReset = async () => {
    if (pass1 !== pass2) return alert("Keys do not match.");
    const res = await fetch(`${SERVER_URL}/api/admin/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, newPassword: pass1 }),
    });
    if (res.ok) {
      alert("Override Successful.");
      navigate("/admin");
    }
  };

  return (
    <div className="min-h-screen bg-bank-bg flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-bank-surface border border-bank-border rounded-[40px] p-10 shadow-2xl">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-red-500">
            <ShieldAlert size={32} />
          </div>
          <h1 className="text-2xl font-black text-bank-cream uppercase italic">
            Emergency Reset
          </h1>
        </div>

        {step === 1 ? (
          <div className="space-y-6 animate-in slide-in-from-right-4">
            <input
              type="text"
              placeholder="Confirm Username"
              className="w-full p-4 bg-bank-bg border border-bank-border rounded-2xl outline-none focus:border-bank-accent text-bank-cream font-bold"
              onChange={(e) => setUsername(e.target.value)}
            />
            <button
              onClick={handleValidate}
              className="w-full py-5 bg-bank-accent text-bank-bg font-black uppercase rounded-2xl flex items-center justify-center gap-2"
            >
              Next Step <ArrowRight size={18} />
            </button>
          </div>
        ) : (
          <div className="space-y-4 animate-in slide-in-from-right-4">
            <input
              type="password"
              placeholder="New Master Key"
              className="w-full p-4 bg-bank-bg border border-bank-border rounded-2xl text-bank-cream font-bold"
              onChange={(e) => setPass1(e.target.value)}
            />
            <input
              type="password"
              placeholder="Confirm Master Key"
              className="w-full p-4 bg-bank-bg border border-bank-border rounded-2xl text-bank-cream font-bold"
              onChange={(e) => setPass2(e.target.value)}
            />
            <button
              onClick={handleFinalReset}
              className="w-full py-5 bg-red-500 text-white font-black uppercase rounded-2xl shadow-xl"
            >
              Execute Override
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResetPass;
