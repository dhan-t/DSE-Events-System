import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldPlus, Eye, EyeOff } from "lucide-react";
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
        alert("Enclave Initialized.");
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
    <div className="min-h-screen bg-bank-bg flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-bank-surface border border-bank-border rounded-[40px] p-10 shadow-2xl animate-in zoom-in-95 duration-500">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-bank-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-bank-accent">
            <ShieldPlus size={32} />
          </div>
          <h1 className="text-2xl font-black text-bank-cream uppercase italic">
            Initialize Admin
          </h1>
          <p className="text-bank-muted text-xs font-medium mt-1">
            Set master access credentials
          </p>
        </div>

        <form onSubmit={handleCreate} className="space-y-5">
          <input
            type="text"
            required
            placeholder="Master Username"
            className="w-full p-4 bg-bank-bg border border-bank-border rounded-2xl outline-none focus:border-bank-accent text-bank-cream font-bold transition-all"
            onChange={(e) => setUsername(e.target.value)}
          />
          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              required
              placeholder="Master Password"
              className="w-full p-4 bg-bank-bg border border-bank-border rounded-2xl outline-none focus:border-bank-accent transition-all pr-12"
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-4 top-4 text-bank-muted"
            >
              {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <button
            disabled={!username || !password || loading}
            className="w-full py-5 bg-bank-accent text-bank-bg font-black uppercase tracking-widest rounded-2xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-30"
          >
            {loading ? "Syncing..." : "Finalize Enclave"}
          </button>
        </form>
      </div>
    </div>
  );
};
export default CreateAdmin;
