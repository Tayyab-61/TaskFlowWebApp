'use client';

import { useState } from 'react';
import { useTheme } from 'next-themes';
import { User, Sun, Moon, Monitor, Shield, Bell, Save } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { updateCurrentUser } from '@/store/slices/authSlice';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { cn } from '@/lib/cn';

const THEME_OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector((s) => s.auth.currentUser);
  const { theme, setTheme } = useTheme();
  const [name, setName] = useState(currentUser?.name ?? '');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (!currentUser) return;
    dispatch(updateCurrentUser({ ...currentUser, name }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (!currentUser) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Manage your account preferences</p>
      </div>

      {/* Profile */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center gap-2 mb-5">
          <User className="h-4 w-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Profile</h2>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <Avatar name={currentUser.name} size="lg" />
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100">{currentUser.name}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{currentUser.email}</p>
            <span className="mt-1 inline-block rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-medium capitalize text-primary-700 dark:bg-primary-900 dark:text-primary-300">
              {currentUser.role}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <Input
            label="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Email address"
            value={currentUser.email}
            disabled
            hint="Email cannot be changed in demo mode."
          />
        </div>

        <div className="mt-4 flex items-center gap-3">
          <Button onClick={handleSave} disabled={name === currentUser.name || !name.trim()}>
            <Save className="h-4 w-4" />
            {saved ? 'Saved!' : 'Save changes'}
          </Button>
          {saved && <p className="text-sm text-green-600 dark:text-green-400">Changes saved successfully.</p>}
        </div>
      </div>

      {/* Appearance */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center gap-2 mb-5">
          <Monitor className="h-4 w-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Appearance</h2>
        </div>

        <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">Choose how TaskFlow looks to you.</p>

        <div className="grid grid-cols-3 gap-3">
          {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setTheme(value)}
              className={cn(
                'flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-sm font-medium transition-colors',
                theme === value
                  ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400 dark:hover:border-slate-600'
              )}
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Role & Permissions */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="h-4 w-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Role & Permissions</h2>
        </div>

        <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <span className="capitalize font-semibold text-slate-900 dark:text-slate-100">{currentUser.role}</span>
            <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs capitalize text-primary-700 dark:bg-primary-900 dark:text-primary-300">{currentUser.role}</span>
          </div>
          <div className="mt-3 space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
            {currentUser.role === 'admin' && (
              <>
                <p className="flex items-center gap-2"><span className="text-green-500">✓</span> View and manage all projects</p>
                <p className="flex items-center gap-2"><span className="text-green-500">✓</span> Create, edit, and delete projects</p>
                <p className="flex items-center gap-2"><span className="text-green-500">✓</span> View and manage all tasks</p>
                <p className="flex items-center gap-2"><span className="text-green-500">✓</span> Manage team members</p>
              </>
            )}
            {currentUser.role === 'manager' && (
              <>
                <p className="flex items-center gap-2"><span className="text-green-500">✓</span> View all projects</p>
                <p className="flex items-center gap-2"><span className="text-green-500">✓</span> Create and edit projects</p>
                <p className="flex items-center gap-2"><span className="text-green-500">✓</span> View and manage all tasks</p>
                <p className="flex items-center gap-2"><span className="text-slate-300">✗</span> Delete projects (admin only)</p>
              </>
            )}
            {currentUser.role === 'member' && (
              <>
                <p className="flex items-center gap-2"><span className="text-green-500">✓</span> View projects you&apos;re part of</p>
                <p className="flex items-center gap-2"><span className="text-green-500">✓</span> View and update your assigned tasks</p>
                <p className="flex items-center gap-2"><span className="text-slate-300">✗</span> Create or delete projects</p>
                <p className="flex items-center gap-2"><span className="text-slate-300">✗</span> Manage other members&apos; tasks</p>
              </>
            )}
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
          To switch roles for demo, log out and sign in with a different account.
        </p>
      </div>

      {/* Demo accounts */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="h-4 w-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Demo Accounts</h2>
        </div>
        <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900 text-sm space-y-2">
          <div className="flex justify-between">
            <span className="font-medium text-slate-700 dark:text-slate-300">Admin</span>
            <span className="text-slate-500 dark:text-slate-400">tayyab@demo.com / any password</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-slate-700 dark:text-slate-300">Manager</span>
            <span className="text-slate-500 dark:text-slate-400">muhammad@demo.com / any password</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-slate-700 dark:text-slate-300">Member</span>
            <span className="text-slate-500 dark:text-slate-400">abdul@demo.com / any password</span>
          </div>
        </div>
      </div>
    </div>
  );
}
