import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  LogOut,
  RotateCw,
  History,
  X,
  ShieldCheck,
  ChevronRight,
  HardDrive,
  Globe, // <--- MUST HAVE THIS
} from "lucide-react";
import { SERVER_URL } from "../config/server";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [oldEvents, setOldEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [adminUser, setAdminUser] = useState(null);
  const [showRerunModal, setShowRerunModal] = useState(false);
  const [allowNewRegistrations, setAllowNewRegistrations] = useState(true);
  const [rerunLoading, setRerunLoading] = useState(false);

  useEffect(() => {
    const user = localStorage.getItem("adminUser");
    if (!user) navigate("/admin");
    else setAdminUser(JSON.parse(user));

    fetch(`${SERVER_URL}/api/admin/old-events`)
      .then((res) => res.json())
      .then((data) => setOldEvents(data.events || []));
  }, [navigate]);

  const handleRerunClick = (ev) => {
    setSelectedEvent(ev);
    setShowRerunModal(true);
    setAllowNewRegistrations(true); // Reset to default
  };

  const handleConfirmRerun = async () => {
    if (!selectedEvent) return;

    setRerunLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/rerun-old-event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: selectedEvent.name,
          allowNewRegistrations,
        }),
      });

      if (res.ok) {
        // 🚀 Launch straight into the War Room
        navigate("/admin/event-monitor");
      } else {
        const err = await res.json();
        alert(err.error);
      }
    } catch (err) {
      alert("Connection to the Vault failed.");
    } finally {
      setRerunLoading(false);
      setShowRerunModal(false);
    }
  };

  return (
    <div className="min-h-screen bg-bank-bg p-8 text-bank-cream">
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-black italic uppercase tracking-tighter">
            Command Center
          </h1>
          <p className="text-bank-muted text-[10px] font-black uppercase tracking-widest mt-1">
            Subject: {adminUser?.username}
          </p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => navigate("/admin/setup")}
            className="flex items-center gap-3 px-8 py-3 bg-bank-accent text-bank-bg font-black uppercase text-xs rounded-2xl hover:scale-105 shadow-xl transition-all"
          >
            <Plus size={20} /> Create New Session
          </button>
          <button
            onClick={() => {
              localStorage.clear();
              navigate("/admin");
            }}
            className="p-3 bg-bank-surface border border-bank-border text-bank-muted hover:text-red-500 rounded-2xl transition-all"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        <div className="space-y-6">
          <div className="bg-bank-surface border border-bank-border rounded-[32px] p-8">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-bank-accent mb-6 flex items-center gap-2">
              <HardDrive size={14} /> Node Integrity
            </h3>
            <div className="space-y-4">
              <MetricRow label="Archived Vaults" value={oldEvents.length} />
              <MetricRow
                label="Node Status"
                value="Active"
                color="text-green-500"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-6">
          <div className="bg-bank-surface border border-bank-border rounded-[32px] p-8">
            <div className="flex items-center gap-2 mb-8">
              <History size={20} className="text-bank-accent" />
              <h2 className="text-2xl font-black uppercase tracking-tight">
                Event Enclave History
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {oldEvents.map((ev, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedEvent(ev)}
                  className={`p-6 rounded-2xl border cursor-pointer transition-all ${selectedEvent?.name === ev.name ? "border-bank-accent bg-bank-accent/5" : "border-bank-border hover:border-bank-muted"}`}
                >
                  <div className="flex justify-between items-start">
                    <div className="truncate pr-4">
                      <p className="font-bold text-lg uppercase italic truncate">
                        {ev.name}
                      </p>
                      <p className="text-[10px] text-bank-muted font-black mt-1 uppercase">
                        {new Date(ev.createdAt).toLocaleDateString()} •{" "}
                        {ev.photoCount} Logs
                      </p>
                    </div>
                    <ChevronRight size={18} className="text-bank-muted" />
                  </div>
                </div>
              ))}
            </div>

            {selectedEvent && (
              <div className="mt-8 pt-8 border-t border-bank-border flex gap-4 animate-in slide-in-from-bottom-4">
                <button
                  onClick={() => handleRerunClick(selectedEvent)}
                  className="flex-1 py-5 bg-bank-accent text-bank-bg font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2 hover:scale-[1.02] transition-all"
                >
                  <RotateCw size={18} /> Rerun Enclave Session
                </button>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="px-10 py-5 bg-bank-bg border border-bank-border text-bank-muted font-bold rounded-2xl"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 🔄 RERUN MODAL */}
      {showRerunModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-bank-surface border border-bank-border rounded-[32px] p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95">
            <h2 className="text-2xl font-black uppercase italic mb-6">
              Rerun Configuration
            </h2>

            <div className="space-y-6">
              <div className="bg-bank-bg rounded-2xl p-6">
                <p className="text-bank-cream font-bold mb-4">
                  Can clients register again?
                </p>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setAllowNewRegistrations(true)}
                    className={`flex-1 py-3 px-4 rounded-xl font-black uppercase text-xs transition-all ${
                      allowNewRegistrations
                        ? "bg-bank-accent text-bank-bg"
                        : "bg-bank-border text-bank-muted"
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => setAllowNewRegistrations(false)}
                    className={`flex-1 py-3 px-4 rounded-xl font-black uppercase text-xs transition-all ${
                      !allowNewRegistrations
                        ? "bg-bank-accent text-bank-bg"
                        : "bg-bank-border text-bank-muted"
                    }`}
                  >
                    No
                  </button>
                </div>
                <p className="text-[10px] text-bank-muted mt-3 font-bold uppercase">
                  {allowNewRegistrations
                    ? "Clear slate: All previous registrations will be reset"
                    : "Locked: Previous registrants cannot claim again"}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleConfirmRerun}
                  disabled={rerunLoading}
                  className="flex-1 py-4 bg-bank-accent text-bank-bg font-black uppercase rounded-2xl hover:scale-[1.02] transition-all disabled:opacity-50"
                >
                  {rerunLoading ? "Deploying..." : "Confirm Rerun"}
                </button>
                <button
                  onClick={() => setShowRerunModal(false)}
                  className="px-6 py-4 bg-bank-bg border border-bank-border text-bank-muted font-bold rounded-2xl hover:border-bank-muted transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MetricRow = ({ label, value, color = "text-bank-cream" }) => (
  <div className="flex justify-between items-center pb-4 border-b border-bank-border/30 last:border-0 last:pb-0">
    <span className="text-bank-muted text-xs font-bold uppercase">{label}</span>
    <span className={`text-xl font-black ${color}`}>{value}</span>
  </div>
);

export default AdminDashboard;
