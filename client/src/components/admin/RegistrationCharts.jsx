import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { time: '08:00', count: 120 },
  { time: '09:00', count: 450 },
  { time: '10:00', count: 890 },
  { time: '11:00', count: 1240 },
  { time: '12:00', count: 1100 },
  { time: '13:00', count: 600 },
];

const RegistrationChart = () => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#a7c957" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#a7c957" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
        <XAxis 
          dataKey="time" 
          axisLine={false} 
          tickLine={false} 
          tick={{fill: '#a7c957', fontSize: 10}} 
          dy={10}
        />
        <YAxis 
          axisLine={false} 
          tickLine={false} 
          tick={{fill: '#a7c957', fontSize: 10}} 
        />
        <Tooltip 
          contentStyle={{ 
            backgroundColor: '#386641', 
            borderRadius: '16px', 
            border: '1px solid rgba(255,255,255,0.1)',
            fontSize: '12px',
            color: '#f2e8cf'
          }}
          itemStyle={{ color: '#a7c957' }}
        />
        <Area 
          type="monotone" 
          dataKey="count" 
          stroke="#a7c957" 
          strokeWidth={3}
          fillOpacity={1} 
          fill="url(#colorCount)" 
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default RegistrationChart;