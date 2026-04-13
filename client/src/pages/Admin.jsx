import React, { useState, useEffect } from 'react';
import CSVUploader from '../components/admin/CSVUploader';
import EventForm from '../components/admin/EventForm';
import AdminDashboard from '../components/admin/AdminDashboard';

const Admin = () => {
  const [configStep, setConfigStep] = useState(1); // 1: Upload, 2: Configure, 3: Dashboard
  const [masterList, setMasterList] = useState([]);
  const [eventDetails, setEventDetails] = useState({
    name: '',
    date: '',
    primaryColor: '#386641',
    connectedPCs: []
  });

  // Effect to update the theme globally as the color picker moves
  useEffect(() => {
    document.documentElement.style.setProperty('--color-bank-dark', eventDetails.primaryColor);
    // Logic to auto-calculate lighter shades could go here
  }, [eventDetails.primaryColor]);

  const handleCSVLoaded = (data) => {
    setMasterList(data);
    setConfigStep(2);
  };

  const handleSetupComplete = (details) => {
    setEventDetails(details);
    setConfigStep(3);
  };

  return (
    <div className="min-h-screen bg-bank-dark text-bank-cream p-6 transition-colors duration-500">
      <div className="max-w-7xl mx-auto">
        {configStep === 1 && (
          <div className="flex flex-col items-center justify-center min-h-[70vh]">
            <h2 className="text-3xl font-black mb-2">Initialize Event</h2>
            <p className="text-bank-light mb-8 opacity-60">Upload the master guest list to begin.</p>
            <CSVUploader onUpload={handleCSVLoaded} />
          </div>
        )}

        {configStep === 2 && (
          <EventForm 
            initialData={eventDetails} 
            onSave={handleSetupComplete} 
            guestCount={masterList.length}
          />
        )}

        {configStep === 3 && (
          <AdminDashboard 
            eventDetails={eventDetails} 
            masterList={masterList} 
            onReset={() => setConfigStep(1)}
          />
        )}
      </div>
    </div>
  );
};

export default Admin;