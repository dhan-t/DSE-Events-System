import React, { useState, useEffect } from 'react';
import UserSearch from '../components/registration/UserSearch';
import RegistrationForm from '../components/registration/RegistrationForm';

const MASTER_IP = '192.168.0.84';

const Register = () => {
  const [eventInfo, setEventInfo] = useState({ eventName: 'Event_Name', eventDate: '' });
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetch(`http://${MASTER_IP}:5000/api/event/settings`)
      .then(res => res.json())
      .then(data => setEventInfo(data));
  }, []);

  return (
    <div className="min-h-screen bg-bank-bg text-bank-cream p-6 transition-colors duration-500">
      <header className="max-w-4xl mx-auto flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-bank-accent">{eventInfo.eventName}</h1>
          <p className="text-[10px] font-black text-bank-muted tracking-widest uppercase">
            {eventInfo.eventDate || 'Kilusan Events System (KESys)'}
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto">
        <UserSearch 
          onSelect={setSelectedUser} 
          disabled={!!selectedUser} 
          // Passing these to ensure internal search follows theme
          className="bg-bank-surface text-bank-cream border-bank-border"
        />
        
        {selectedUser && (
          <div className="mt-10">
            <RegistrationForm 
              user={selectedUser} 
              onCancel={() => setSelectedUser(null)} 
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default Register;