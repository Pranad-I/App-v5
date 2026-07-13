'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { NetworkActivity } from '@/lib/supabase';

type Props = {
  data: NetworkActivity[];
};

const activityLegend = [
  { label: 'Connections', color: '#2b65ff', key: 'connections' },
  { label: 'Approvals', color: '#35c25b', key: 'approvals' },
  { label: 'Blocks', color: '#ff4d57', key: 'blocks' },
  { label: 'Quarantines', color: '#f59e0b', key: 'quarantines' },
  { label: 'Unknowns', color: '#8b5cf6', key: 'unknowns' },
];

const staticCounts: Record<string, number> = {
  connections: 42,
  approvals: 18,
  blocks: 4,
  quarantines: 2,
  unknowns: 2,
};

export function NetworkActivityChart({ data }: Props) {
  const chartData = data.length > 0 ? data : [
    { hour_label: '12AM', connections: 20, approvals: 10, blocks: 2, quarantines: 1, unknowns: 1 },
    { hour_label: '4AM', connections: 15, approvals: 8, blocks: 1, quarantines: 0, unknowns: 1 },
    { hour_label: '6AM', connections: 25, approvals: 12, blocks: 3, quarantines: 1, unknowns: 0 },
    { hour_label: '8AM', connections: 35, approvals: 15, blocks: 4, quarantines: 2, unknowns: 1 },
    { hour_label: '12PM', connections: 42, approvals: 18, blocks: 4, quarantines: 2, unknowns: 2 },
    { hour_label: '4PM', connections: 38, approvals: 16, blocks: 3, quarantines: 1, unknowns: 2 },
    { hour_label: '8PM', connections: 30, approvals: 14, blocks: 2, quarantines: 1, unknowns: 1 },
    { hour_label: '12AM+', connections: 22, approvals: 10, blocks: 1, quarantines: 0, unknowns: 1 },
  ];

  return (
    <div className="grid grid-cols-[1fr_auto] gap-3">
      <div className="h-[120px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 5, left: -30, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f5" vertical={false} />
            <XAxis
              dataKey="hour_label"
              tick={{ fontSize: 6, fill: '#8b8e9d' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 6, fill: '#8b8e9d' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{ fontSize: 9, padding: '4px 8px' }}
              itemStyle={{ fontSize: 9 }}
            />
            {activityLegend.map((item) => (
              <Line
                key={item.key}
                type="monotone"
                dataKey={item.key}
                stroke={item.color}
                strokeWidth={1.5}
                dot={false}
                activeDot={{ r: 3 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex min-w-[80px] flex-col justify-center gap-2">
        {activityLegend.map((item) => (
          <div key={item.label} className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
              <span className="text-[5px] font-normal text-[#9195a1]">{item.label}</span>
            </div>
            <span className="text-[6px] font-medium text-[#8f8f98]">
              {staticCounts[item.key]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
