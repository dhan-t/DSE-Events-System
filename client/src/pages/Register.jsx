import React, { useState, useEffect } from 'react';
import UserSearch from '../components/registration/UserSearch';
import RegistrationForm from '../components/registration/RegistrationForm';

const MASTER_IP = '192.168.0.84';

const Register = () => {
  const [eventInfo, setEventInfo] = useState({ eventName: 'Event_Name', eventDate: '' });
  const [selectedUser, setSelectedUser] = useState(null);
  const [stationId] = useState(`WS-${Math.floor(1000 + Math.random() * 9000)}`);

  // 1. Fetch Branding
  useEffect(() => {
    fetch(`http://${MASTER_IP}:5000/api/event/settings`)
      .then(res => res.json())
      .then(data => setEventInfo(data));
  }, []);

  // 2. RE-IMPLEMENTED: The Search Logic
  const handleSearch = async (query) => {
    if (query.length < 2) return [];
    try {
      const response = await fetch(`http://${MASTER_IP}:5000/api/guests/search?q=${query}`);
      return await response.json();
    } catch (err) {
      console.error("Search error:", err);
      return [];
    }
  };

  // 3. RE-IMPLEMENTED: The Submission Logic
  const handleRegistrationComplete = async (formData) => {
    try {
      const response = await fetch(`http://${MASTER_IP}:5000/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, stationId }),
      });

      if (response.ok) {
        alert("Registration Successful!");
        setSelectedUser(null);
      }
    } catch (err) {
      alert("Network Error: Could not save.");
    }
  };

  return (
    <div className="min-h-screen bg-bank-bg text-bank-cream p-6 transition-colors duration-500">
      <header className="max-w-4xl mx-auto flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-bank-accent">{eventInfo.eventName}</h1>
          <p className="text-[10px] font-black text-bank-muted tracking-widest uppercase">
            {eventInfo.eventDate || 'KESys Registration Terminal'} • {stationId}
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto">
        <UserSearch 
          onSelect={setSelectedUser} 
          disabled={!!selectedUser} 
          searchProvider={handleSearch} // 👈 ❗ THIS WAS THE MISSING LINK
        />
        
        {selectedUser && (
          <div className="mt-10">
            <RegistrationForm 
              user={selectedUser} 
              onSubmit={handleRegistrationComplete} // 👈 ❗ ADDED THIS BACK
              onCancel={() => setSelectedUser(null)} 
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default Register;