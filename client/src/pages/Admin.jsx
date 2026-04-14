import React, { useState } from 'react';
import AdminDashboard from "../components/admin/AdminDashboard";
import CSVUploader from "../components/admin/CSVUploader";

const Admin = () => {
  const [view, setView] = useState('dashboard'); // 'dashboard' or 'upload'

  return (
    <div className="min-h-screen bg-bank-bg p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex gap-4 mb-8">
          <button 
            onClick={() => setView('dashboard')}
            className={`px-6 py-3 rounded-full font-bold text-xs uppercase tracking-widest transition-all ${view === 'dashboard' ? 'bg-bank-accent text-bank-bg' : 'text-bank-muted hover:bg-white/5'}`}
          >
            Live Dashboard
          </button>
          <button 
            onClick={() => setView('upload')}
            className={`px-6 py-3 rounded-full font-bold text-xs uppercase tracking-widest transition-all ${view === 'upload' ? 'bg-bank-accent text-bank-bg' : 'text-bank-muted hover:bg-white/5'}`}
          >
            Upload Masterlist
          </button>
        </div>

        {view === 'dashboard' ? (
          <AdminDashboard />
        ) : (
          <div className="flex flex-col items-center justify-center pt-20">
            <CSVUploader onUpload={(count) => {
              alert(`Imported ${count} guests!`);
              setView('dashboard');
            }} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;