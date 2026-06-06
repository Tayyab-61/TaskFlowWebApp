import { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  iconBg?: string;
  trend?: number;
  trendLabel?: string;
  className?: string;
}

export default function StatsCard({ title, value, icon, iconBg, trend, trendLabel, className }: StatsCardProps) {
  const TrendIcon = trend === undefined || trend === 0 ? Minus : trend > 0 ? TrendingUp : TrendingDown;
  const trendColor = trend === undefined || trend === 0 ? 'text-slate-500' : trend > 0 ? 'text-green-600' : 'text-red-500';

  return (
    <div className={cn(
      'rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-700 dark:bg-slate-800',
      className
    )}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', iconBg ?? 'bg-primary-100 dark:bg-primary-900/30')}>
          {icon}
        </div>
      </div>
      <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
      {trend !== undefined && (
        <div className={cn('mt-2 flex items-center gap-1 text-xs', trendColor)}>
          <TrendIcon className="h-3.5 w-3.5" />
          <span>{Math.abs(trend)}% {trendLabel ?? 'vs last month'}</span>
        </div>
      )}
    </div>
  );
}
