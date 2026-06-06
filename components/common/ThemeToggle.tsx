'use client';

import { useTheme } from 'next-themes';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';

export default function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className={cn('h-9 w-9', className)} />;

  const icons = [
    { value: 'light', icon: <Sun className="h-4 w-4" />, label: 'Light mode' },
    { value: 'dark', icon: <Moon className="h-4 w-4" />, label: 'Dark mode' },
    { value: 'system', icon: <Monitor className="h-4 w-4" />, label: 'System mode' },
  ];

  const current = icons.find((i) => i.value === theme) ?? icons[2];
  const next = icons[(icons.indexOf(current) + 1) % icons.length];

  return (
    <button
      onClick={() => setTheme(next.value)}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors',
        'hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-300',
        className
      )}
      aria-label={`Switch to ${next.label}`}
      title={`Current: ${current.label}. Click for ${next.label}`}
    >
      {current.icon}
    </button>
  );
}
