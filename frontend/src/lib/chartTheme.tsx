import React from 'react';

// Common Chart Props for Recharts
export const chartConfig = {
  xAxis: {
    axisLine: false,
    tickLine: false,
    tick: { fontSize: 11, fontWeight: 700, fill: 'var(--text-muted)', fontFamily: 'var(--font-body)' },
    dy: 10
  },
  yAxis: {
    axisLine: false,
    tickLine: false,
    tick: { fontSize: 11, fontWeight: 700, fill: 'var(--text-muted)', fontFamily: 'var(--font-body)' }
  },
  grid: {
    stroke: 'rgba(255,255,255,0.4)',
    strokeDasharray: '4 4',
    vertical: false
  },
  tooltip: {
    contentStyle: { 
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(255, 255, 255, 0.5)',
      borderRadius: '16px',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
      padding: '10px 14px'
    },
    itemStyle: { 
      fontSize: '12px', 
      fontWeight: 800, 
      fontFamily: 'var(--font-body)',
      color: 'var(--text-heading)'
    },
    labelStyle: {
      fontSize: '10px',
      fontWeight: 900,
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      color: 'var(--text-muted)',
      marginBottom: '4px'
    }
  }
};

// Custom Tooltip Component for higher fidelity
export const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-deep p-3 px-4 border-white/10 shadow-xl animate-in fade-in zoom-in-95 duration-200">
        <p className="text-[10px] font-[900] text-[var(--text-muted)] uppercase tracking-widest mb-1">{label}</p>
        <div className="space-y-1">
          {payload.map((p: any, i: number) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color || p.fill }} />
              <span className="text-[13px] font-[800] text-[var(--text-heading)]">
                {p.value} <span className="text-[11px] font-medium text-[var(--text-secondary)]">{p.name}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};
