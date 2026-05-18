"use client";

import React, { useRef, useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

interface Props {
  data: any[];
}

// Lightweight replacement for recharts' <ResponsiveContainer>, which fails to
// render its chart child under React 19 (recharts 2.x). We measure the parent
// with a ResizeObserver and pass explicit pixel dimensions to the chart.
function useContainerSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, ...size };
}

export default function WorkloadChart({ data }: Props) {
  const { ref, width, height } = useContainerSize();
  return (
    <div ref={ref} className="w-full h-full">
      {width > 0 && height > 0 && (
      <BarChart width={width} height={height} data={data} barSize={18}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
        <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
        <Legend wrapperStyle={{ fontSize: 12, paddingTop: '10px' }} iconType="circle" />
        <Bar dataKey="En curso" fill="#3b82f6" radius={[4, 4, 0, 0]} stackId="a" />
        <Bar dataKey="Pendientes" fill="#e2e8f0" radius={[4, 4, 0, 0]} stackId="a" />
        <Bar dataKey="Completadas" fill="#10b981" radius={[4, 4, 0, 0]} />
      </BarChart>
      )}
    </div>
  );
}
