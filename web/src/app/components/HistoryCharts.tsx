'use client';

import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Bar } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend 
} from 'chart.js';
import { TrendingUp, Activity, BarChart2 } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function HistoryCharts() {
  const { historyData, user } = useApp();

  const dataSteps = useMemo(() => {
    return {
      labels: historyData.map(d => d.date),
      datasets: [
        {
          label: 'Your Steps',
          data: historyData.map(d => d.mySteps),
          backgroundColor: '#10b981', // Teal/Emerald
          borderRadius: 8,
        },
        {
          label: "Brother's Steps",
          data: historyData.map(d => d.broSteps),
          backgroundColor: '#f97316', // Orange
          borderRadius: 8,
        }
      ]
    };
  }, [historyData]);

  const dataWater = useMemo(() => {
    return {
      labels: historyData.map(d => d.date),
      datasets: [
        {
          label: 'Your Hydration (ml)',
          data: historyData.map(d => d.myWater),
          backgroundColor: '#0ea5e9', // Blue/Sky
          borderRadius: 8,
        },
        {
          label: "Brother's Hydration (ml)",
          data: historyData.map(d => d.broWater),
          backgroundColor: '#f97316', // Orange
          borderRadius: 8,
        }
      ]
    };
  }, [historyData]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#a0aec0',
          font: { family: 'Inter', weight: 700, size: 10 }
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#a0aec0', font: { weight: 700 } }
      },
      y: {
        grid: { color: 'rgba(160, 174, 192, 0.1)' },
        ticks: { color: '#a0aec0', font: { weight: 700 } }
      }
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-6">
      
      {/* Steps History */}
      <div className="bg-white/60 dark:bg-[#1e1e1e]/60 backdrop-blur-xl border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#e4e7eb] dark:border-[#2d2d2d] pb-4">
          <h3 className="text-md font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <BarChart2 className="text-teal-500 w-5 h-5 shrink-0" />
            <span>Weekly Step Standings</span>
          </h3>
          <span className="text-xs font-bold text-slate-400">Last 7 Days</span>
        </div>

        <div className="h-64 relative">
          <Bar data={dataSteps} options={options as any} />
        </div>
      </div>

      {/* Hydration History */}
      <div className="bg-white/60 dark:bg-[#1e1e1e]/60 backdrop-blur-xl border border-[#e4e7eb] dark:border-[#2d2d2d] rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#e4e7eb] dark:border-[#2d2d2d] pb-4">
          <h3 className="text-md font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Activity className="text-sky-500 w-5 h-5 shrink-0" />
            <span>Weekly Hydration Comparison</span>
          </h3>
          <span className="text-xs font-bold text-slate-400">Last 7 Days</span>
        </div>

        <div className="h-64 relative">
          <Bar data={dataWater} options={options as any} />
        </div>
      </div>
    </div>
  );
}
