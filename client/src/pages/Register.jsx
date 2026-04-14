import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import { UserCheck, RefreshCw, AlertCircle } from 'lucide-react';
import M3Button from '../components/common/Button';
import UserSearch from '../components/registration/UserSearch';
import RegistrationForm from '../components/registration/RegistrationForm';

// --- CONFIGURATION ---
// Replace with your Master Laptop's IP address
const MASTER_IP = '192.168.0.84'; 
const socket = io(`http://${MASTER_IP}:5000`);

const Register = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [error, setError] = useState(null);
  const [stationId] = useState(`WS-${Math.floor(1000 + Math.random() * 9000)}`);

  // 1. Workstation Heartbeat
  useEffect(() => {
    socket.emit('register_workstation', { stationId });

    // Cleanup on unmount
    return () => socket.disconnect();
  }, [stationId]);

  // 2. Handle Search (Calls the Backend API)
  // Inside Register.jsx
  const handleSearch = async (query) => {
    if (query.length < 2) return [];
    try {
      const response = await fetch(`http://${MASTER_IP}:5000/api/guests/search?q=${query}`);
      if (!response.ok) throw new Error("Search failed");
      return await response.json();
    } catch (err) {
      console.error("Network error during search:", err);
      return [];
    }
  };

  // 3. Handle Final Registration (POST to Backend)
  const handleRegistrationComplete = async (formData) => {
    setError(null);
    try {
      const response = await fetch(`http://${MASTER_IP}:5000/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          stationId // Attach which laptop did the work
        }),
      });

      if (response.ok) {
        setIsRegistered(true);
        // Auto-reset for the next person in line after 3 seconds
        setTimeout(handleReset, 3000);
      } else {
        throw new Error("Registration failed on server.");
      }
    } catch (err) {
      setError("Could not save registration. Check connection.");
    }
  };

  const handleReset = () => {
    setSelectedUser(null);
    setIsRegistered(false);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-bank-bg p-4 md:p-8 flex flex-col items-center">
      {/* 1. Header Area */}
      <div className="w-full max-w-4xl mb-8 flex justify-between items-center bg-bank-surface/30 p-4 rounded-[24px] border border-bank-border">
        <div>
          <h1 className="text-xl font-black text-bank-cream tracking-tight">Eventfie Registration</h1>
          <p className="text-[10px] text-bank-muted font-bold uppercase tracking-widest flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            Connected as {stationId}
          </p>
        </div>
        {selectedUser && (
          <M3Button variant="ghost" size="sm" icon={RefreshCw} onClick={handleReset}>
            Cancel
          </M3Button>
        )}
      </div>

      {/* 2. Error Toast */}
      {error && (
        <div className="w-full max-w-4xl mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-200 text-xs animate-in slide-in-from-top-2">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* 3. The "Agoda" Search Engine */}
      <div className={`w-full max-w-4xl transition-all duration-500 ${selectedUser ? 'scale-95 opacity-50' : 'scale-100'}`}>
        <UserSearch 
          onSelect={setSelectedUser} 
          disabled={!!selectedUser} 
          searchProvider={handleSearch} // Pass the API function to the component
        />
      </div>

      {/* 4. The Interactive Form */}
      {selectedUser && !isRegistered && (
        <div className="w-full max-w-4xl mt-6">
          <RegistrationForm 
            user={selectedUser} 
            onSubmit={handleRegistrationComplete} 
          />
        </div>
      )}

      {/* 5. Success State Overlay */}
      {isRegistered && (
        <div className="fixed inset-0 bg-bank-bg/95 backdrop-blur-xl flex flex-col items-center justify-center z-50 animate-in fade-in zoom-in duration-300">
          <div className="bg-bank-accent w-20 h-20 rounded-full flex items-center justify-center mb-6 text-bank-bg shadow-[0_0_30px_rgba(255,255,255,0.2)]">
            <UserCheck size={40} />
          </div>
          <h2 className="text-3xl font-black text-bank-cream tracking-tighter">Registration Complete</h2>
          <p className="text-bank-muted mt-2 font-medium italic">Thank you, {selectedUser.firstName}!</p>
          
          <div className="mt-12 flex flex-col items-center gap-2">
             <div className="w-48 h-1 bg-bank-border rounded-full overflow-hidden">
                <div className="h-full bg-bank-accent animate-progress" style={{ width: '100%' }} />
             </div>
             <p className="text-[10px] text-bank-muted uppercase tracking-widest font-bold">Refreshing for next guest</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Register;