import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { SERVER_URL } from "../config/server";
import {
  Layers,
  Users,
  TrendingUp,
  Key,
  UploadCloud,
  FolderOpen,
} from "lucide-react";

const SystemHub = () => {
  const navigate = useNavigate();
  const [oldEvents, setOldEvents] = useState([]);

  useEffect(() => {
    fetch(`${SERVER_URL}/api/admin/old-events`)
      .then((res) => res.json())
      .then((data) => setOldEvents(data.events || []));
  }, []);

  return (
    <div
      style={{ fontFamily: "'Roboto', sans-serif" }}
      className="min-h-screen bg-ky-bg p-8 text-ky-text"
    >
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tight">
            System Hub
          </h1>
          <p className="text-ky-muted text-sm font-bold mt-1">
            Kilusan Events System (KiESys)
          </p>
        </div>
        <button
          onClick={() => navigate("/admin/upload")}
          className="px-6 py-3 bg-ky-button-primary text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-all flex items-center gap-2 text-sm"
        >
          <UploadCloud size={18} /> Initialize New Event
        </button>
      </div>

      {/* Global Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <GlobalMetric
          icon={<Layers />}
          label="Total Events Hosted"
          value={oldEvents.length}
        />
        <GlobalMetric icon={<Users />} label="All-Time Guests" value="--" />{" "}
        {/* Requires backend aggregate route */}
        <GlobalMetric
          icon={<TrendingUp />}
          label="Average Turnout"
          value="--%"
        />
        <GlobalMetric icon={<Key />} label="Global Proxy Rate" value="--%" />
      </div>

      <div className="bg-ky-surface border border-ky-border rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-ky-border bg-ky-bg/40">
          <h3 className="text-xs font-black uppercase tracking-widest text-ky-muted">
            Event Archive
          </h3>
        </div>
        <table className="w-full text-sm text-left">
          <thead>
            <tr>
              <th className="px-6 py-4 font-black uppercase text-xs text-ky-muted border-b border-ky-border">
                Event Name
              </th>
              <th className="px-6 py-4 font-black uppercase text-xs text-ky-muted border-b border-ky-border">
                Date
              </th>
              <th className="px-6 py-4 font-black uppercase text-xs text-ky-muted border-b border-ky-border">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {oldEvents.map((evt, idx) => (
              <tr
                key={idx}
                className="border-b border-ky-border hover:bg-ky-bg/30 transition-colors"
              >
                <td className="px-6 py-4 font-bold">{evt.displayName}</td>
                <td className="px-6 py-4 text-ky-muted">{evt.eventDate}</td>
                <td className="px-6 py-4 flex gap-3">
                  <button
                    onClick={() => navigate(`/admin/review/${evt.name}`)}
                    className="text-ky-button-primary hover:underline text-xs font-bold uppercase flex items-center gap-1"
                  >
                    <FolderOpen size={14} /> Review Archive
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const GlobalMetric = ({ icon, label, value }) => (
  <div className="bg-ky-surface border border-ky-border p-6 rounded-2xl flex items-center gap-5">
    <div className="p-4 rounded-xl bg-ky-bg border border-ky-border/50 text-ky-muted">
      {icon}
    </div>
    <div>
      <p className="text-[10px] font-black text-ky-muted uppercase tracking-widest mb-1">
        {label}
      </p>
      <p className="text-2xl font-black text-ky-text">{value}</p>
    </div>
  </div>
);

export default SystemHub;
