import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Lock, User, Loader2 } from "lucide-react";
import { SERVER_URL } from "../config/server";
import CreateAdmin from "./CreateAdmin";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // ─── SETUP GUARD: CHECK IF ANY ADMINS EXIST ─────────────
  useEffect(() => {
    fetch(`${SERVER_URL}/api/admin/check-setup`)
      .then((res) => res.json())
      .then((data) => {
        // If the database has 0 admins, force them to the creation page
        if (data.isSetup === false) {
          // Note: Make sure this matches your actual route for account creation!
          navigate("/CreateAdmin");
        }
      })
      .catch((err) => console.error("Setup check failed:", err));
  }, [navigate]);
  // ────────────────────────────────────────────────────────

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem(
          "adminUser",
          JSON.stringify({ username: data.username }),
        );
        // 🎯 Route updated to match the new 3-State Architecture
        navigate("/admin/dashboard");
      } else alert(data.error || "Authentication Failed.");
    } catch (err) {
      alert("Server connection failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{ fontFamily: "'Roboto', sans-serif" }}
      className="min-h-screen bg-ky-bg flex items-center justify-center p-6 text-ky-text"
    >
      <div className="w-full max-w-md bg-ky-surface border border-ky-border rounded-[32px] p-10 shadow-xl animate-in fade-in zoom-in-95 duration-500">
        {/* HEADER SECTION */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-ky-button-primary/10 border border-ky-button-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-5 text-ky-button-primary shadow-sm">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tight">
            KiESys Access
          </h1>
          <p className="text-ky-muted text-xs font-bold uppercase tracking-widest mt-2">
            Administrator Verification
          </p>
        </div>

        {/* AUTH FORM */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div className="relative">
            {/* ADDED: pointer-events-none so clicks pass straight through the icon */}
            <User
              className="absolute left-4 top-4 text-ky-muted pointer-events-none"
              size={18}
            />
            <input
              type="text"
              required
              placeholder="Username"
              // ADDED: style to prevent Electron drag interference
              style={{ WebkitAppRegion: "no-drag" }}
              className="w-full pl-12 pr-4 py-4 bg-ky-bg border border-ky-border rounded-xl outline-none focus:border-ky-button-primary text-ky-text font-bold transition-colors text-sm"
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="relative">
            {/* ADDED: pointer-events-none */}
            <Lock
              className="absolute left-4 top-4 text-ky-muted pointer-events-none"
              size={18}
            />
            <input
              type="password"
              required
              placeholder="Password"
              // ADDED: style to prevent Electron drag interference
              style={{ WebkitAppRegion: "no-drag" }}
              className="w-full pl-12 pr-4 py-4 bg-ky-bg border border-ky-border rounded-xl outline-none focus:border-ky-button-primary text-ky-text font-bold transition-colors text-sm"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            disabled={loading}
            className="w-full py-5 mt-2 bg-ky-button-primary text-white font-black uppercase tracking-widest text-sm rounded-xl hover:bg-opacity-90 active:scale-[0.98] transition-all shadow-lg disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              "Authenticate"
            )}
          </button>
        </form>

        {/* FOOTER ACTION */}
        <button
          onClick={() => navigate("/resetpass")}
          className="w-full mt-8 text-[10px] font-bold text-ky-muted uppercase tracking-widest hover:text-ky-button-primary transition-colors"
        >
          Reset Password
        </button>
      </div>
    </div>
  );
};

export default AdminLogin;
