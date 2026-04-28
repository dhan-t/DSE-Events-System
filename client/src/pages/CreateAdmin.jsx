import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldPlus, Eye, EyeOff, Loader2 } from "lucide-react";
import { SERVER_URL } from "../config/server";

const CreateAdmin = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (res.ok) {
        alert("Administrator account provisioned successfully.");
        navigate("/admin");
      } else {
        const err = await res.json();
        alert(err.error);
      }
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
            <ShieldPlus size={32} />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tight">
            Provision Admin
          </h1>
          <p className="text-ky-muted text-xs font-bold uppercase tracking-widest mt-2">
            System Access Configuration
          </p>
        </div>

        {/* REGISTRATION FORM */}
        <form onSubmit={handleCreate} className="space-y-5">
          <input
            type="text"
            required
            placeholder="Administrator Username"
            className="w-full p-4 bg-ky-bg border border-ky-border rounded-xl outline-none focus:border-ky-button-primary text-ky-text font-bold transition-colors text-sm"
            onChange={(e) => setUsername(e.target.value)}
          />

          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              required
              placeholder="Administrator Password"
              className="w-full p-4 bg-ky-bg border border-ky-border rounded-xl outline-none focus:border-ky-button-primary text-ky-text font-bold transition-colors text-sm pr-12"
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-4 top-4 text-ky-muted hover:text-ky-button-primary transition-colors"
              title={showPass ? "Hide Password" : "Show Password"}
            >
              {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <button
            disabled={!username || !password || loading}
            className="w-full py-5 mt-2 bg-ky-button-primary text-white font-black uppercase tracking-widest text-sm rounded-xl hover:bg-opacity-90 active:scale-[0.98] transition-all shadow-lg disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : null}
            {loading ? "Provisioning..." : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateAdmin;
