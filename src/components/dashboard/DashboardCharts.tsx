"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface ActivityChartProps {
  value: number;
  color: string;
}

export function ActivityChart({ value, color }: ActivityChartProps) {
  const data = [
    { value: value, color: color },
    { value: 100 - value, color: 'rgba(0,0,0,0.03)' },
  ];

  return (
    <div className="w-20 h-20">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            innerRadius={25}
            outerRadius={35}
            paddingAngle={0}
            dataKey="value"
            stroke="none"
            startAngle={90}
            endAngle={450}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
