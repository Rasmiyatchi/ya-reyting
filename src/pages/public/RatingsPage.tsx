import { useState } from 'react';
import { format } from 'date-fns';
import { useRatings } from '../../hooks/useRatings';
import { useLanguage } from '../../hooks/useLanguage';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';

const MAX_TOTAL = 100;

export function RatingsPage() {
  const { data: ratings, isLoading } = useRatings();
  const { t } = useLanguage();
  const [uniFilter, setUniFilter] = useState('');

  if (isLoading) return <PageLoader />;

  const filtered = uniFilter ? ratings?.filter(r => r.profile.university === uniFilter) : ratings;
  const top3 = ratings?.slice(0, 3) ?? [];
  const universities = [...new Set(ratings?.map(r => r.profile.university).filter(Boolean) as string[])];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary-900">{t.ratings.title}</h1>
          <p className="text-sm text-primary-400 mt-1">
            So'nggi yangilanish: {format(new Date(), 'dd.MM.yyyy HH:mm')}
          </p>
        </div>
      </div>

      {/* Podium */}
      {top3.length >= 2 && (
        <div className="flex items-end justify-center gap-4 mb-8 h-36">
          {[top3[1], top3[0], top3[2]].map((entry, i) => {
            if (!entry) return <div key={i} className="w-32" />;
            const heights = ['h-24', 'h-32', 'h-20'];
            const labels = ['🥈', '🥇', '🥉'];
            const colors = ['bg-gray-200', 'bg-amber-300', 'bg-amber-200/80'];
            return (
              <div key={entry.profile.id} className={`w-32 ${colors[i]} rounded-t-2xl ${heights[i]} flex flex-col items-center justify-end pb-3 shadow-card`}>
                <div className="text-2xl mb-1">{labels[i]}</div>
                <div className="text-xs font-semibold text-center text-primary-800 px-1 leading-tight truncate w-full text-center">
                  {entry.profile.full_name.split(' ')[0]}
                </div>
                <div className="text-sm font-bold text-primary-900">{entry.total_score.toFixed(1)}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-3 mb-4">
        <select value={uniFilter} onChange={e => setUniFilter(e.target.value)}
          className="input-field max-w-xs">
          <option value="">{t.admin.filter.all} ({t.ratings.faculty})</option>
          {universities.map(u => (
            <option key={u} value={u}>{u}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      {!filtered?.length ? (
        <EmptyState title="Reyting ma'lumotlari yo'q" />
      ) : (
        <div className="card !p-0 overflow-hidden">
          <div className="hidden md:grid grid-cols-[60px_1fr_1fr_120px_140px] gap-4 px-5 py-3 bg-primary-50 border-b border-primary-100 text-xs font-semibold text-primary-500 uppercase tracking-wider">
            <span>{t.ratings.rank}</span>
            <span>{t.ratings.name}</span>
            <span>{t.ratings.faculty}</span>
            <span>{t.ratings.totalScore}</span>
            <span>{t.ratings.progress}</span>
          </div>
          {filtered.map((entry) => (
            <div key={entry.profile.id}
              className="grid grid-cols-[60px_1fr] md:grid-cols-[60px_1fr_1fr_120px_140px] gap-4 px-5 py-4 border-b border-primary-50 hover:bg-primary-50/50 transition-colors items-center">
              <div className="font-bold text-sm text-center">
                {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : entry.rank}
              </div>
              <div>
                <div className="font-semibold text-sm text-primary-900">{entry.profile.full_name}</div>
                <div className="text-xs text-primary-400 md:hidden">
                  {entry.profile.university}
                </div>
              </div>
              <div className="hidden md:block text-sm text-primary-600 truncate">
                {entry.profile.university}
              </div>
              <div className="hidden md:flex items-center gap-1">
                <span className="font-bold text-accent-600 text-base">{entry.total_score.toFixed(1)}</span>
                <span className="text-xs text-primary-400">/{MAX_TOTAL}</span>
              </div>
              <div className="hidden md:block">
                <ProgressBar value={entry.total_score} max={MAX_TOTAL} size="sm" />
                <div className="flex gap-2 mt-1 text-xs text-primary-400">
                  <span>✓ {entry.approved_count}</span>
                  <span>⏳ {entry.pending_count}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
