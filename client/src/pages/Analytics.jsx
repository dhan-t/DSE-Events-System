import React from 'react';

const Analytics = () => {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-[#f2e8cf]">Event Analytics</h1>
      <p className="text-[#a7c957]">Real-time Guest Flow & Machine Stats</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        <div className="glass-panel h-32 flex items-center justify-center">Total Registered: 0</div>
        <div className="glass-panel h-32 flex items-center justify-center">Expected: 5000</div>
        <div className="glass-panel h-32 flex items-center justify-center">Active Laptops: 0</div>
      </div>
    </div>
  );
};

export default Analytics;