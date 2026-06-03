import { cn } from '../../lib/cn';

interface Props { size?: 'sm' | 'md' | 'lg'; className?: string; }

export function LoadingSpinner({ size = 'md', className }: Props) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };
  return (
    <div className={cn('animate-spin rounded-full border-2 border-primary-200 border-t-primary-800', sizes[size], className)} />
  );
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-3">
        <LoadingSpinner size="lg" />
        <p className="text-sm text-primary-400 animate-pulse">Yuklanmoqda...</p>
      </div>
    </div>
  );
}
