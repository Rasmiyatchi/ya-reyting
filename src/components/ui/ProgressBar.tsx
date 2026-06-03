import { cn } from '../../lib/cn';

interface Props {
  value: number;
  max: number;
  color?: 'primary' | 'accent' | 'amber' | 'red';
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export function ProgressBar({ value, max, color = 'accent', showLabel = false, size = 'md' }: Props) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const colors = {
    primary: 'bg-primary-600',
    accent: 'bg-accent-500',
    amber: 'bg-amber-400',
    red: 'bg-red-400',
  };
  const heights = { sm: 'h-1.5', md: 'h-2' };

  return (
    <div className="w-full">
      <div className={cn('w-full bg-primary-100 rounded-full overflow-hidden', heights[size])}>
        <div
          className={cn('h-full rounded-full transition-all duration-500', colors[color])}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between text-xs text-primary-400 mt-1">
          <span>{value.toFixed(1)}</span>
          <span>{max}</span>
        </div>
      )}
    </div>
  );
}
