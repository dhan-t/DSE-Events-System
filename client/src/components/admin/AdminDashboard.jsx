import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import { Download, X, User } from "lucide-react";
import { SERVER_URL, SOCKET_URL } from "../../config/server";
import LiveRegistrationTable from "./LiveRegistrationTable";

const AdminDashboard = () => {
  const socketRef = useRef(null);
  const [registrations, setRegistrations] = useState([]);
  const [selectedGuest, setSelectedGuest] = useState(null);

  useEffect(() => {
    socketRef.current = io(SOCKET_URL);
    fetch(`${SERVER_URL}/api/admin/registrations`)
      .then((res) => res.json())
      .then((data) => setRegistrations(data.filter((u) => u.attended === 1)));

    socketRef.current.on("new_registration", (user) => {
      setRegistrations((prev) => [user, ...prev]);
    });
    return () => socketRef.current?.disconnect();
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-bank-cream tracking-tighter">
            Live Monitor
          </h2>
          <p className="text-bank-muted text-[10px] uppercase font-bold tracking-[0.2em]">
            Attendance Stream
          </p>
        </div>
        <div className="flex gap-3">
          <div className="bg-bank-accent/10 px-5 py-2 rounded-2xl border border-bank-accent/20">
            <span className="text-bank-accent font-black text-xl">
              {registrations.length}
            </span>
            <span className="text-[10px] text-bank-accent font-bold ml-2 uppercase tracking-widest text-opacity-70">
              Present
            </span>
          </div>
          <button
            onClick={() => window.open(`${SERVER_URL}/api/admin/export/csv`)}
            className="p-3 bg-bank-surface border border-bank-border rounded-2xl text-bank-muted hover:text-bank-accent transition-all"
          >
            <Download size={20} />
          </button>
        </div>
      </div>

      <LiveRegistrationTable
        registrations={registrations}
        onRowClick={setSelectedGuest}
      />

      {selectedGuest && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-6">
          <div className="bg-bank-bg border border-bank-border rounded-[32px] w-full max-w-2xl shadow-2xl overflow-hidden">
            <div className="p-8">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-3xl font-black text-bank-cream tracking-tight">
                    {selectedGuest.firstName} {selectedGuest.lastName}
                  </h3>
                  <p className="text-bank-muted font-semibold">
                    {selectedGuest.dept} — {selectedGuest.id}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedGuest(null)}
                  className="p-2 bg-bank-surface rounded-full text-bank-muted hover:text-bank-cream"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-4">
                  <MetricCard
                    label="Registration Time"
                    value={new Date(selectedGuest.regTime).toLocaleTimeString()}
                  />
                  <MetricCard
                    label="Workstation"
                    value={selectedGuest.workstation || "Terminal 1"}
                  />
                </div>
                <div className="space-y-4">
                  <div className="aspect-square rounded-2xl bg-bank-surface border border-bank-border overflow-hidden">
                    <img
                      src={`http://${MASTER_IP}:5000/assets/photos/${selectedGuest.photoPath}`}
                      className="w-full h-full object-cover"
                      alt="Photo"
                    />
                  </div>
                  <div className="h-20 rounded-2xl bg-bank-surface border border-bank-border p-2">
                    <img
                      src={`http://${MASTER_IP}:5000/assets/signatures/${selectedGuest.sigPath}`}
                      className="w-full h-full object-contain"
                      alt="Signature"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MetricCard = ({ label, value }) => (
  <div className="bg-bank-surface p-5 rounded-2xl border border-bank-border">
    <p className="text-[10px] font-black text-bank-accent uppercase tracking-widest mb-1">
      {label}
    </p>
    <p className="text-sm font-bold text-bank-cream">{value}</p>
  </div>
);

export default AdminDashboard;
