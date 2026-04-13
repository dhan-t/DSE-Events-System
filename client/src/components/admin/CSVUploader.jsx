import React from 'react';
import Papa from 'papaparse';
import { UploadCloud } from 'lucide-react';

const CSVUploader = ({ onUpload }) => {
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        onUpload(results.data);
      }
    });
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
      <input type="file" accept=".csv" className="hidden" onChange={handleFile} />
    </label>
  );
};

export default CSVUploader;