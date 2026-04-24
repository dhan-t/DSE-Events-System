import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Lock, User, Loader2 } from "lucide-react";
import { SERVER_URL } from "../config/server";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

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
        navigate("/admin/dashboard");
      } else alert(data.error || "Authentication Failed.");
    } catch (err) {
      alert("Server offline.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bank-bg flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-bank-surface border border-bank-border rounded-[40px] p-10 shadow-2xl animate-in fade-in duration-700">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-bank-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-bank-accent">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-3xl font-black text-bank-cream uppercase italic tracking-tighter">
            AURA Access
          </h1>
          <p className="text-bank-muted text-[10px] font-black uppercase tracking-widest mt-1">
            Personnel Verification Required
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <User className="absolute left-4 top-4 text-bank-muted" size={18} />
            <input
              type="text"
              required
              placeholder="Username"
              className="w-full pl-12 pr-4 py-4 bg-bank-bg border border-bank-border rounded-2xl outline-none focus:border-bank-accent text-bank-cream font-bold"
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-4 text-bank-muted" size={18} />
            <input
              type="password"
              required
              placeholder="Password"
              className="w-full pl-12 pr-4 py-4 bg-bank-bg border border-bank-border rounded-2xl outline-none focus:border-bank-accent text-bank-cream font-bold"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            disabled={loading}
            className="w-full py-5 bg-bank-accent text-bank-bg font-black uppercase tracking-widest rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-xl"
          >
            {loading ? (
              <Loader2 className="animate-spin mx-auto" size={20} />
            ) : (
              "Authorize Entry"
            )}
          </button>
        </form>

        <button
          onClick={() => navigate("/resetpass")}
          className="w-full mt-8 text-[9px] font-black text-bank-muted uppercase tracking-[0.2em] hover:text-bank-accent transition-colors"
        >
          Emergency Key Reset
        </button>
      </div>
    </div>
  );
};

export default AdminLogin;
