import React from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Users, Zap } from "lucide-react";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-ky-bg text-ky-text flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-black uppercase tracking-tighter mb-4">
            Kiesys
          </h1>
          <p className="text-ky-muted text-lg font-medium">
            Unified Event Registration Platform
          </p>
        </div>

        {/* Portal Selection Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Administrator Portal */}
          <button
            onClick={() => navigate("/admin")}
            className="group relative overflow-hidden rounded-[32px] border border-ky-border bg-ky-surface p-10 hover:border-ky-button-primary transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-ky-button-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="w-20 h-20 bg-ky-button-secondary/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-ky-button-secondary/30 transition-colors">
                <ShieldCheck size={40} className="text-ky-button-secondary" />
              </div>
              <h2 className="text-2xl font-black uppercase tracking-wider mb-3">
                Administrator Portal
              </h2>
              <p className="text-ky-muted text-sm leading-relaxed mb-6">
                Manage attendee data, coordinate operators, monitor
                registrations in real-time, and manage event workflow.
              </p>
              <div className="text-xs font-black uppercase tracking-widest text-ky-button-primary">
                → Access Portal
              </div>
            </div>
          </button>

          {/* Registration Station */}
          <button
            onClick={() => navigate("/register")}
            className="group relative overflow-hidden rounded-[32px] border border-ky-border bg-ky-surface p-10 hover:border-ky-button-primary transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-ky-button-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="w-20 h-20 bg-ky-button-secondary/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-ky-button-secondary/30 transition-colors">
                <Users size={40} className="text-ky-button-secondary" />
              </div>
              <h2 className="text-2xl font-black uppercase tracking-wider mb-3">
                Registration Station
              </h2>
              <p className="text-ky-muted text-sm leading-relaxed mb-6">
                Process attendee registrations with photo capture and signature
                collection. Activated upon event start.
              </p>
              <div className="text-xs font-black uppercase tracking-widest text-ky-button-primary">
                → Begin Registration
              </div>
            </div>
          </button>
        </div>

        {/* Connection Info */}
        <div className="mt-16 p-8 bg-ky-surface border border-ky-border rounded-2xl text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Zap size={18} className="text-ky-button-primary" />
            <span className="text-sm font-black uppercase tracking-widest text-ky-muted">
              System Access
            </span>
          </div>
          <div className="space-y-3 text-sm">
            <p className="text-ky-text">
              <span className="font-bold">Administrator:</span>{" "}
              <span className="text-ky-button-primary font-mono">
                http://localhost:5173/admin
              </span>
            </p>
            <p className="text-ky-text">
              <span className="font-bold">Operator:</span>{" "}
              <span className="text-ky-button-primary font-mono">
                http://{window.location.hostname}:5173/register
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
