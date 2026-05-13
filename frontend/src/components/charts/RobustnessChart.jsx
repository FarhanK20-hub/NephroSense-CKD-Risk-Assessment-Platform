import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, ComposedChart } from 'recharts';

export const RobustnessChart = () => {
  const data = [
    { noise: '0% (Base)', accuracy: 0.975, recall: 0.98 },
    { noise: '10%', accuracy: 0.950, recall: 0.94 },
    { noise: '20%', accuracy: 0.963, recall: 0.98 },
    { noise: '30%', accuracy: 0.925, recall: 0.98 }
  ];

  const formatPercent = (val) => `${(val * 100).toFixed(0)}%`;

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--brand-primary)" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="var(--brand-primary)" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorRec" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--brand-teal)" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="var(--brand-teal)" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-default)" />
          <XAxis dataKey="noise" axisLine={false} tickLine={false} tick={{fill: 'var(--text-secondary)', fontSize: 12}} dy={10} />
          <YAxis domain={[0.85, 1]} tickFormatter={formatPercent} axisLine={false} tickLine={false} tick={{fill: 'var(--text-secondary)', fontSize: 12}} dx={-10} />
          <Tooltip 
            contentStyle={{ borderRadius: '12px', border: '1px solid var(--border-default)', boxShadow: 'var(--shadow-md)' }}
            formatter={(value) => formatPercent(value)}
          />
          <Area type="monotone" dataKey="accuracy" stroke="none" fillOpacity={1} fill="url(#colorAcc)" />
          <Area type="monotone" dataKey="recall" stroke="none" fillOpacity={1} fill="url(#colorRec)" />
          <Line type="monotone" dataKey="accuracy" name="Accuracy" stroke="var(--brand-primary)" strokeWidth={3} dot={{r: 5, strokeWidth: 2}} activeDot={{r: 8}} />
          <Line type="monotone" dataKey="recall" name="Recall" stroke="var(--brand-teal)" strokeWidth={3} dot={{r: 5, strokeWidth: 2}} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};
