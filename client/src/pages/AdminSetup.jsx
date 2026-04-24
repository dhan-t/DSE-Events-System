import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldPlus,
  Upload,
  ArrowLeft,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { SERVER_URL } from "../config/server";

const AdminSetup = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    date: new Date().toISOString().split("T")[0],
  });
  const [file, setFile] = useState(null);

  // Auth Guard
  useEffect(() => {
    if (!localStorage.getItem("adminUser")) navigate("/admin");
  }, [navigate]);

  // THE ONLY HANDLESUBMIT FUNCTION ALLOWED
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please inject a Masterlist Database first.");

    setLoading(true);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("eventName", form.name);
    fd.append("eventDate", form.date);

    try {
      // PHASE 1: Upload Excel & Initialize Database
      const uploadRes = await fetch(
        `${SERVER_URL}/api/admin/upload-masterlist`,
        {
          method: "POST",
          body: fd,
        },
      );

      if (!uploadRes.ok) throw new Error("Excel processing failed.");

      // PHASE 2: Automatically trigger the live state
      const startRes = await fetch(`${SERVER_URL}/api/admin/start-event`, {
        method: "POST",
      });

      if (startRes.ok) {
        // SUCCESS: Move straight to the War Room
        navigate("/admin/event-monitor");
      } else {
        alert("Data uploaded, but failed to broadcast 'Active' status.");
      }
    } catch (err) {
      console.error("Deployment Error:", err);
      alert("Enclave Initialization Error: Check server connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bank-bg flex items-center justify-center p-6 text-bank-cream">
      <div className="w-full max-w-2xl bg-bank-surface border border-bank-border rounded-[40px] p-12 shadow-2xl animate-in zoom-in-95 duration-500">
        <div className="flex justify-between items-start mb-10">
          <button
            onClick={() => navigate("/admin/dashboard")}
            className="p-3 bg-bank-bg border border-bank-border rounded-2xl text-bank-muted hover:text-bank-accent transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="text-right">
            <div className="w-12 h-12 bg-bank-accent/10 rounded-xl flex items-center justify-center ml-auto mb-2 text-bank-accent">
              <ShieldPlus size={24} />
            </div>
            <h1 className="text-2xl font-black uppercase italic">
              Initialize Session
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-bank-muted ml-2">
                Event Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Annual Assembly"
                className="w-full p-4 bg-bank-bg border border-bank-border rounded-2xl outline-none focus:border-bank-accent font-bold"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-bank-muted ml-2">
                Execution Date
              </label>
              <input
                type="date"
                required
                className="w-full p-4 bg-bank-bg border border-bank-border rounded-2xl outline-none focus:border-bank-accent font-bold"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
          </div>

          <div className="relative group">
            <input
              type="file"
              accept=".xlsx, .xls"
              required
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              onChange={(e) => setFile(e.target.files[0])}
            />
            <div
              className={`p-16 border-2 border-dashed rounded-[32px] flex flex-col items-center gap-4 transition-all
              ${file ? "bg-bank-accent/5 border-bank-accent" : "bg-bank-bg border-bank-border group-hover:border-bank-muted"}`}
            >
              <Upload
                size={40}
                className={file ? "text-bank-accent" : "text-bank-muted"}
              />
              <p className="font-bold text-sm uppercase tracking-widest text-center">
                {file ? file.name : "Inject Masterlist Database"}
              </p>
            </div>
          </div>

          <button
            disabled={loading}
            className="w-full py-6 bg-bank-accent text-bank-bg font-black uppercase tracking-[0.2em] rounded-[24px] hover:scale-[1.02] active:scale-95 transition-all shadow-2xl disabled:opacity-50 flex items-center justify-center gap-3"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <ShieldCheck size={20} />
            )}
            {loading ? "Processing Enclave..." : "Deploy War Room"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminSetup;
