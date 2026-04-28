import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Database,
  UploadCloud,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  FileSpreadsheet,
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please upload a Masterlist Database first.");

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
        // SUCCESS: Move straight to Active Operations
        // Ensure this route matches whatever you named your Live Dashboard page in your router
        navigate("/admin/event-monitor");
      } else {
        alert("Data uploaded, but failed to broadcast 'Active' status.");
      }
    } catch (err) {
      console.error("Deployment Error:", err);
      alert("System Initialization Error: Check server connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{ fontFamily: "'Roboto', sans-serif" }}
      className="min-h-screen bg-ky-bg flex items-center justify-center p-6 text-ky-text"
    >
      <div className="w-full max-w-2xl bg-ky-surface border border-ky-border rounded-[32px] p-10 shadow-xl animate-in zoom-in-95 duration-500">
        {/* HEADER SECTION */}
        <div className="flex justify-between items-start mb-10">
          <button
            onClick={() => navigate("/admin/hub")} // Pointed back to the System Hub
            className="p-3 bg-ky-bg border border-ky-border rounded-xl text-ky-muted hover:text-ky-button-primary hover:border-ky-button-primary/50 transition-all"
            title="Return to System Hub"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="text-right">
            <div className="w-12 h-12 bg-ky-button-primary/10 rounded-xl flex items-center justify-center ml-auto mb-3 text-ky-button-primary border border-ky-button-primary/20">
              <Database size={24} />
            </div>
            <h1 className="text-2xl font-black uppercase tracking-tight">
              Initialize New Event
            </h1>
            <p className="text-xs font-bold text-ky-muted uppercase tracking-widest mt-1">
              Event Setup
            </p>
          </div>
        </div>

        {/* UPLOAD FORM */}
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-ky-muted ml-1">
                Event Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Q3 Townhall Assembly"
                className="w-full p-4 bg-ky-bg border border-ky-border rounded-xl outline-none focus:border-ky-button-primary font-bold text-sm transition-colors text-ky-text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-ky-muted ml-1">
                Event Date
              </label>
              <input
                type="date"
                required
                className="w-full p-4 bg-ky-bg border border-ky-border rounded-xl outline-none focus:border-ky-button-primary font-bold text-sm transition-colors text-ky-text"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
          </div>

          {/* DRAG AND DROP ZONE */}
          <div className="relative group">
            <input
              type="file"
              accept=".xlsx, .xls"
              required
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              onChange={(e) => setFile(e.target.files[0])}
            />
            <div
              className={`p-12 border-2 border-dashed rounded-2xl flex flex-col items-center gap-4 transition-all
              ${file ? "bg-ky-button-primary/5 border-ky-button-primary/50" : "bg-ky-bg border-ky-border group-hover:border-ky-muted"}`}
            >
              {file ? (
                <>
                  <FileSpreadsheet size={40} className="text-green-500" />
                  <div className="text-center">
                    <p className="font-bold text-sm text-ky-text">
                      {file.name}
                    </p>
                    <p className="text-[10px] uppercase tracking-widest text-green-500 font-bold mt-1">
                      Database Ready
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <UploadCloud
                    size={40}
                    className="text-ky-muted group-hover:text-ky-button-primary transition-colors"
                  />
                  <div className="text-center">
                    <p className="font-bold text-sm text-ky-text">
                      Upload Masterlist Database
                    </p>
                    <p className="text-[10px] uppercase tracking-widest text-ky-muted mt-1">
                      Supports .XLSX and .XLS
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* SUBMIT ACTION */}
          <button
            disabled={loading}
            className="w-full py-5 bg-ky-button-primary text-white font-black uppercase tracking-widest text-sm rounded-xl hover:bg-opacity-90 active:scale-[0.98] transition-all shadow-lg disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-3"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <CheckCircle2 size={18} />
            )}
            {loading ? "Initializing System..." : "Start Event"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminSetup;
