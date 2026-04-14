import React, { useState } from 'react';
import AdminDashboard from "../components/admin/AdminDashboard";
import CSVUploader from "../components/admin/CSVUploader";
import { LayoutDashboard, Upload } from 'lucide-react';

const Admin = () => {
  const [view, setView] = useState('dashboard'); // 'dashboard' or 'upload'

  return (
    <div className="min-h-screen bg-bank-bg text-bank-cream p-8 transition-colors duration-500">
      <div className="max-w-6xl mx-auto">
        
        {/* Navigation - Apple Segmented Control Style */}
        <div className="flex bg-bank-surface p-1 rounded-full w-fit mb-12 border border-bank-border shadow-sm">
          <button 
            onClick={() => setView('dashboard')}
            className={`flex items-center gap-2 px-8 py-2.5 rounded-full font-bold text-[10px] uppercase tracking-widest transition-all duration-300 ${
              view === 'dashboard' 
                ? 'bg-bank-accent text-bank-bg shadow-md' 
                : 'text-bank-muted hover:bg-bank-hover'
            }`}
          >
            <LayoutDashboard size={14} />
            Live Dashboard
          </button>
          
          <button 
            onClick={() => setView('upload')}
            className={`flex items-center gap-2 px-8 py-2.5 rounded-full font-bold text-[10px] uppercase tracking-widest transition-all duration-300 ${
              view === 'upload' 
                ? 'bg-bank-accent text-bank-bg shadow-md' 
                : 'text-bank-muted hover:bg-bank-hover'
            }`}
          >
            <Upload size={14} />
            Upload Masterlist
          </button>
        </div>

        {/* Dynamic Content Area */}
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-700">
          {view === 'dashboard' ? (
            <AdminDashboard />
          ) : (
            <div className="flex flex-col items-center justify-center pt-20">
              <div className="w-full max-w-xl bg-bank-surface p-12 rounded-[40px] border border-bank-border shadow-2xl">
                <CSVUploader onUpload={(count) => {
                  alert(`Imported ${count} guests!`);
                  setView('dashboard');
                }} />
              </div>
              <p className="mt-6 text-bank-muted text-[10px] uppercase font-black tracking-widest">
                Ensure CSV follows the standard system format
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin;