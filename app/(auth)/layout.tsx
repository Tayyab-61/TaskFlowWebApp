'use client';

import { useAuth } from '@/hooks/useAuth';
import ThemeToggle from '@/components/common/ThemeToggle';
import { LayoutDashboard } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  useAuth({ requireAuth: false });

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white">
            <LayoutDashboard className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold text-slate-900 dark:text-slate-100">TaskFlow</span>
        </div>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md">
          {children}
        </div>
      </main>

      <footer className="py-4 text-center text-xs text-slate-400 dark:text-slate-600">
        © {new Date().getFullYear()} TaskFlow. Built for demo purposes.
      </footer>
    </div>
  );
}
