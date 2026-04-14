import React, { useState } from 'react';
import CSVUploader from '../components/admin/CSVUploader';
import EventForm from '../components/admin/EventForm';
import AdminDashboard from '../components/admin/AdminDashboard';

const Admin = () => {
  const [configStep, setConfigStep] = useState(1);
  const [masterList, setMasterList] = useState([]);
  const [eventDetails, setEventDetails] = useState({
    name: '',
    date: '',
    connectedPCs: [] // Discovery logic stays, color logic leaves
  });

  const handleCSVLoaded = (data) => {
    setMasterList(data);
    setConfigStep(2);
  };

  const handleSetupComplete = (details) => {
    setEventDetails(details);
    setConfigStep(3);
  };

  return (
    <div className="min-h-screen bg-bank-bg text-bank-cream p-6">
      <div className="max-w-7xl mx-auto">
        {configStep === 1 && (
          <div className="flex flex-col items-center justify-center min-h-[70vh]">
            <h2 className="text-3xl font-black mb-2">Event Initialization</h2>
            <p className="text-bank-muted mb-8">Upload guest masterlist to begin</p>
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