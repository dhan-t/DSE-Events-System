import React, { useState, useEffect } from 'react';
import UserSearch from '../components/registration/UserSearch';
import SignaturePad from '../components/registration/SignaturePad';
import PhotoCapture from '../components/registration/PhotoCapture';

const Register = () => {
  const [step, setStep] = useState(1); // 1: Search, 2: Details/Photo, 3: Signature
  const [guestList, setGuestList] = useState([]); // All expected guests
  const [selectedUser, setSelectedUser] = useState(null);

  // Mock data for initial testing
  useEffect(() => {
    const mockGuests = [
      { id: 'EMP001', name: 'Dhan Tamparong', dept: 'IT', clientId: 'C-123' },
      { id: 'EMP002', name: 'Jane Doe', dept: 'HR', clientId: 'C-456' },
      // ...imagine 4,998 more records here
    ];
    setGuestList(mockGuests);
  }, []);

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setStep(2); // Move to Details and Photo
  };

  const handleFinalSubmit = (captureData) => {
    console.log('Final Data to Save:', { ...selectedUser, ...captureData });
    // This is where you'll call your API later
    alert('Registration Successful!');
    setStep(1); // Reset for the next person
    setSelectedUser(null);
  };

  return (
    <div className="min-h-screen p-4 flex flex-col items-center">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-[#f2e8cf]">Eventfie Registration</h1>
        <p className="text-[#a7c957]">Step {step} of 3</p>
      </header>

      <main className="w-full max-w-2xl glass-panel">
        {step === 1 && (
          <UserSearch guestList={guestList} onSelect={handleSelectUser} />
        )}
        
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Confirm Details & Take Photo</h2>
            <div className="grid grid-cols-2 gap-4 text-sm opacity-80">
              <p>Name: {selectedUser.name}</p>
              <p>ID: {selectedUser.id}</p>
            </div>
            <PhotoCapture onNext={() => setStep(3)} />
          </div>
        )}

        {step === 3 && (
          <SignaturePad onSubmit={handleFinalSubmit} onBack={() => setStep(2)} />
        )}
      </main>
    </div>
  );
};

export default Register;