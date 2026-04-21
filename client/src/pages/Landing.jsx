import React from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Users, Zap } from "lucide-react";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-bank-bg text-bank-cream flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-black uppercase tracking-tighter mb-4">
            DSE (BSP) KiSys
          </h1>
          <p className="text-bank-muted text-lg font-medium">
            High-Concurrency Event Registration System
          </p>
        </div>

        {/* Mode Selection Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* ADMIN MODE */}
          <button
            onClick={() => navigate("/admin")}
            className="group relative overflow-hidden rounded-[32px] border border-bank-border bg-bank-surface p-10 hover:border-bank-accent transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-bank-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="w-20 h-20 bg-bank-accent/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-bank-accent/30 transition-colors">
                <ShieldCheck size={40} className="text-bank-accent" />
              </div>
              <h2 className="text-2xl font-black uppercase tracking-wider mb-3">
                Admin Master
              </h2>
              <p className="text-bank-muted text-sm leading-relaxed mb-6">
                Upload masterlist, manage volunteers, monitor registrations in
                real-time, and control event lifecycle.
              </p>
              <div className="text-xs font-black uppercase tracking-widest text-bank-accent">
                → Enter Admin Dashboard
              </div>
            </div>
          </button>

          {/* VOLUNTEER/SLAVE MODE */}
          <button
            onClick={() => navigate("/register")}
            className="group relative overflow-hidden rounded-[32px] border border-bank-border bg-bank-surface p-10 hover:border-bank-accent transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-bank-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="w-20 h-20 bg-bank-accent/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-bank-accent/30 transition-colors">
                <Users size={40} className="text-bank-accent" />
              </div>
              <h2 className="text-2xl font-black uppercase tracking-wider mb-3">
                Volunteer Terminal
              </h2>
              <p className="text-bank-muted text-sm leading-relaxed mb-6">
                Register event guests with photos and signatures. Wait for event
                start, then register attendees.
              </p>
              <div className="text-xs font-black uppercase tracking-widest text-bank-accent">
                → Join Registration
              </div>
            </div>
          </button>
        </div>

        {/* Footer Info */}
        <div className="mt-16 p-8 bg-bank-surface border border-bank-border rounded-2xl text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Zap size={18} className="text-bank-accent" />
            <span className="text-sm font-black uppercase tracking-widest text-bank-muted">
              Quick Connection
            </span>
          </div>
          <div className="space-y-3 text-sm">
            <p className="text-bank-cream">
              <span className="font-bold">Admin:</span>{" "}
              <span className="text-bank-accent font-mono">
                http://localhost:5173/admin
              </span>
            </p>
            <p className="text-bank-cream">
              <span className="font-bold">Volunteers:</span>{" "}
              <span className="text-bank-accent font-mono">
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
