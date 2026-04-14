import React, { useState, useEffect } from 'react';
import { Search, UserCheck, RefreshCw, Camera, PenTool } from 'lucide-react';
import M3Button from '../components/common/Button'; // We'll move the "Dump" components next
import UserSearch from '../components/registration/UserSearch';
import RegistrationForm from '../components/registration/RegistrationForm';

const Register = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);

  // Reset the form for the next guest
  const handleReset = () => {
    setSelectedUser(null);
    setIsRegistered(false);
  };

  const handleRegistrationComplete = (data) => {
    console.log("Submitting to SQLite:", data);
    setIsRegistered(true);
    // Auto-reset after 3 seconds for the next person in line
    setTimeout(handleReset, 3000);
  };

  return (
    <div className="min-h-screen bg-bank-dark p-4 md:p-8 flex flex-col items-center">
      {/* 1. Header Area */}
      <div className="w-full max-w-4xl mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-bank-cream">DSE (BSP) Event Registration Form </h1>
          <p className="text-bank-light text-sm">Search name or Employee ID to register</p>
        </div>
        {selectedUser && (
          <M3Button variant="ghost" icon={RefreshCw} onClick={handleReset}>
            Cancel / Clear
          </M3Button>
        )}
      </div>

      {/* 2. The "Agoda" Style Search Bar */}
      <div className={`w-full max-w-4xl transition-all duration-500 ${selectedUser ? 'scale-95 opacity-50' : 'scale-100'}`}>
        <UserSearch onSelect={setSelectedUser} disabled={!!selectedUser} />
      </div>

      {/* 3. The Registration Surface (Only shows when user is selected) */}
      {selectedUser && !isRegistered && (
        <div className="w-full max-w-4xl mt-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <RegistrationForm 
            user={selectedUser} 
            onSubmit={handleRegistrationComplete} 
          />
        </div>
      )}

      {/* 4. Success State Overlay */}
      {isRegistered && (
        <div className="fixed inset-0 bg-bank-dark/90 backdrop-blur-md flex flex-col items-center justify-center z-50 animate-in zoom-in duration-300">
          <div className="bg-bank-light w-20 h-20 rounded-full flex items-center justify-center mb-4 text-bank-dark">
            <UserCheck size={40} />
          </div>
          <h2 className="text-3xl font-bold text-bank-cream">Success!</h2>
          <p className="text-bank-light mt-2">Registration for {selectedUser.name} is complete.</p>
          <p className="text-bank-cream/40 text-xs mt-8">Preparing for next guest...</p>
        </div>
      )}
    </div>
  );
};

export default Register;