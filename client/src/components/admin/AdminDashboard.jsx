import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import LiveRegistrationTable from './LiveRegistrationTable';

const MASTER_IP = '192.168.0.84'; 

const AdminDashboard = () => {
  const [registrations, setRegistrations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const socketRef = useRef(null); // Use a ref to prevent multiple connections

  useEffect(() => {
    console.log("🛠️ AdminDashboard Mounted");

    const fetchInitialData = async () => {
      try {
        const res = await fetch(`http://${MASTER_IP}:5000/api/admin/registrations`);
        const data = await res.json();
        
        // GUARD: Ensure data is actually an array before filtering
        if (Array.isArray(data)) {
          setRegistrations(data.filter(u => u.attended === 1));
        } else {
          console.error("⚠️ Expected array but got:", data);
        }
      } catch (err) {
        console.error("❌ Fetch Error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();

    // SOCKET SETUP
    if (!socketRef.current) {
      socketRef.current = io(`http://${MASTER_IP}:5000`);
      
      socketRef.current.on('connect', () => console.log("📡 Socket Connected!"));
      
      socketRef.current.on('new_registration', (newGuest) => {
        console.log("🔔 New Registration Received:", newGuest);
        setRegistrations(prev => {
          if (prev.find(g => g.id === newGuest.id)) return prev;
          return [newGuest, ...prev];
        });
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, []);

  if (isLoading) return <div className="text-bank-muted p-10 text-center animate-pulse">Initializing Live Feed...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-bank-cream tracking-tighter">Live Attendance</h2>
          <p className="text-bank-muted text-xs uppercase font-bold tracking-widest">Real-time Guest Feed</p>
        </div>
        <div className="bg-bank-accent/10 px-4 py-2 rounded-full border border-bank-accent/20">
          <span className="text-bank-accent font-black text-xl">{registrations.length}</span>
          <span className="text-[10px] text-bank-accent/60 font-bold ml-2 uppercase">Checked In</span>
        </div>
      </div>

      <LiveRegistrationTable registrations={registrations} />
    </div>
  );
};

export default AdminDashboard;