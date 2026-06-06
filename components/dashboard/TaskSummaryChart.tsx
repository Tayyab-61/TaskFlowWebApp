'use client';

import { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAppSelector } from '@/store/hooks';
import { TASK_STATUSES } from '@/lib/constants';

const COLORS = ['#94a3b8', '#3b82f6', '#f59e0b', '#22c55e'];

export default function TaskSummaryChart() {
  const tasks = useAppSelector((s) => s.tasks.items);

  const data = useMemo(() => {
    return TASK_STATUSES.map((s, i) => ({
      name: s.label,
      value: tasks.filter((t) => t.status === s.value).length,
      color: COLORS[i],
    })).filter((d) => d.value > 0);
  }, [tasks]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
      <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">Task Distribution</h3>
      {data.length === 0 ? (
        <div className="flex h-48 items-center justify-center text-sm text-slate-400">No tasks yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.color} strokeWidth={0} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => [value, 'Tasks']}
              contentStyle={{
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '12px',
              }}
            />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
