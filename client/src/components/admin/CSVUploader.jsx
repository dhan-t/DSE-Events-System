import React from 'react';
import { UploadCloud } from 'lucide-react';

// Replace with your actual Master Laptop IP
const MASTER_IP = '192.168.0.84'; 

const CSVUploader = ({ onUpload }) => {
  
  // This is the function that actually sends the file to the Node.js backend
  const uploadFileToServer = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    console.log("📤 Sending file to backend:", `http://${MASTER_IP}:5000/api/admin/upload-masterlist`);

    try {
      const response = await fetch(`http://${MASTER_IP}:5000/api/admin/upload-masterlist`, {
        method: 'POST',
        body: formData, // Sending the raw file via FormData
      });
      
      const result = await response.json();
      
      if (result.success) {
        console.log("✅ Server processed CSV successfully:", result.count, "rows");
        // Tell the parent component (Admin.jsx) that we are done and how many rows we have
        if (onUpload) onUpload(result.count); 
      } else {
        console.error("❌ Server Error:", result.error);
        alert("Server failed to process CSV: " + result.error);
      }
    } catch (err) {
      console.error("❌ Network Error - Is the server running?:", err);
      alert("Could not connect to the backend. Check your IP and Firewall.");
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // 1. (Optional) You can still use PapaParse here for a quick UI preview
    // 2. The critical part is calling the upload function:
    uploadFileToServer(file);
  };

  return (
    <label className="w-full max-w-lg aspect-video border-2 border-dashed border-white/10 rounded-[40px] flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-white/5 hover:border-bank-light transition-all group">
      <div className="bg-bank-light/10 p-6 rounded-full group-hover:scale-110 transition-transform">
        <UploadCloud className="text-bank-light" size={40} />
      </div>
      <div className="text-center">
        <p className="text-bank-cream font-bold">Drop CSV here or click to browse</p>
        <p className="text-[10px] text-white/30 uppercase tracking-widest mt-1">Masterlist template required</p>
      </div>
      {/* Trigger handleFileChange when a file is picked */}
      <input 
        type="file" 
        accept=".csv" 
        className="hidden" 
        onChange={handleFileChange} 
      />
    </label>
  );
};

export default CSVUploader;