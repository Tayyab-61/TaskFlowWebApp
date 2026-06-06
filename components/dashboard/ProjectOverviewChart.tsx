'use client';

import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useAppSelector } from '@/store/hooks';

export default function ProjectOverviewChart() {
  const projects = useAppSelector((s) => s.projects.items);
  const tasks = useAppSelector((s) => s.tasks.items);

  const data = useMemo(() => {
    return projects.slice(0, 8).map((p) => ({
      name: p.name.length > 18 ? p.name.slice(0, 18) + '…' : p.name,
      tasks: tasks.filter((t) => t.projectId === p.id).length,
      done: tasks.filter((t) => t.projectId === p.id && t.status === 'done').length,
      color: p.color,
    }));
  }, [projects, tasks]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
      <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">Tasks per Project</h3>
      {data.length === 0 ? (
        <div className="flex h-48 items-center justify-center text-sm text-slate-400">No projects yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
              formatter={(value, name) => [value, name === 'tasks' ? 'Total Tasks' : 'Completed']}
            />
            <Bar dataKey="tasks" name="tasks" radius={[4, 4, 0, 0]} maxBarSize={32}>
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Bar>
            <Bar dataKey="done" name="done" radius={[4, 4, 0, 0]} maxBarSize={32} fill="#22c55e" opacity={0.6} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
