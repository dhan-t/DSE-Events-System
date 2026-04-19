import React from "react";
import { UploadCloud } from "lucide-react";

// Replace with your actual Master Laptop IP
const MASTER_IP = "192.168.0.84";

const CSVUploader = ({ onUpload }) => {
  const uploadFileToServer = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    console.log(
      "📤 Sending file to backend:",
      `http://${MASTER_IP}:5000/api/admin/upload-masterlist`,
    );

    try {
      const response = await fetch(
        `http://${MASTER_IP}:5000/api/admin/upload-masterlist`,
        {
          method: "POST",
          body: formData,
        },
      );

      const result = await response.json();

      if (result.success) {
        console.log(
          "✅ Server processed CSV successfully:",
          result.count,
          "rows",
        );
        if (onUpload) onUpload(result.count);
      } else {
        console.error("❌ Server Error:", result.error);
        alert("Server failed to process CSV: " + result.error);
      }
    } catch (err) {
      console.error("❌ Network Error:", err);
      alert("Could not connect to the backend. Check your IP and Firewall.");
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    uploadFileToServer(file);
  };

  return (
    <label className="w-full max-w-lg aspect-video border-2 border-dashed border-bank-border rounded-[40px] flex flex-col items-center justify-center gap-4 cursor-pointer bg-bank-surface/30 hover:bg-bank-hover hover:border-bank-accent transition-all group">
      <div className="bg-bank-accent/10 p-6 rounded-full group-hover:scale-110 transition-transform">
        <UploadCloud className="text-bank-accent" size={40} />
      </div>
      <div className="text-center px-4">
        <p className="text-bank-cream font-bold">
          Drop CSV here or click to browse
        </p>
        <p className="text-[10px] text-bank-muted uppercase font-black tracking-widest mt-1">
          Masterlist template required
        </p>
      </div>
      <input
        type="file"
        accept=".xlsx, .xls"
        className="hidden"
        onChange={handleFileChange}
      />
    </label>
  );
};

export default CSVUploader;
