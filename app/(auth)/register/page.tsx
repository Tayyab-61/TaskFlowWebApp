import RegisterForm from '@/components/auth/RegisterForm';
import { UserPlus } from 'lucide-react';

export const metadata = {
  title: 'Create Account — TaskFlow',
};

export default function RegisterPage() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 text-white">
          <UserPlus className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Create an account</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Start managing your projects today</p>
      </div>
      <RegisterForm />
    </div>
  );
}
