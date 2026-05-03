import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Wifi } from "lucide-react";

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
    <div
      style={{ fontFamily: "'Roboto', sans-serif" }}
      className="min-h-screen bg-ky-bg flex items-center justify-center p-6 text-ky-text"
    >
      <div className="w-full max-w-md bg-ky-surface border border-ky-border p-10 rounded-[32px] shadow-xl space-y-6 animate-in zoom-in-95 duration-500">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-ky-button-primary/10 border border-ky-button-primary/20 rounded-2xl flex items-center justify-center mx-auto text-ky-button-primary shadow-sm">
            <Wifi size={32} />
          </div>
          <h1 className="text-2xl font-black uppercase tracking-tight">
            Terminal Setup
          </h1>
          <p className="text-ky-muted text-xs font-bold uppercase tracking-widest">
            Connect to Master Laptop
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm font-semibold text-center">
            {error}
          </div>
        )}

        {/* Form */}
        <div className="space-y-4">
          {/* Master IP Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-ky-muted mb-2">
              Master Laptop IP / Hostname
            </label>
            <input
              type="text"
              placeholder="e.g., 192.168.1.15"
              value={ipInput}
              onChange={(e) => {
                setIpInput(e.target.value);
                setError("");
              }}
              onKeyPress={handleKeyPress}
              className="w-full p-4 bg-ky-bg border border-ky-border rounded-xl text-center font-bold text-sm outline-none focus:border-ky-button-primary transition-colors text-ky-text"
            />
          </div>
        </div>

        {/* Connect Button */}
        <button
          onClick={handleConnect}
          className="w-full py-5 bg-ky-button-primary text-white font-black uppercase tracking-widest text-sm rounded-xl shadow-lg hover:bg-opacity-90 active:scale-[0.98] transition-all"
        >
          Connect Terminal
        </button>

        {/* Helper Text */}
        <p className="text-center text-ky-muted text-xs leading-relaxed">
          Make sure the Master Laptop is running and on the same network
        </p>
      </div>
    </div>
  );
}
