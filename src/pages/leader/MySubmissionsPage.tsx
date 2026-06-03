import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { useMySubmissions } from '../../hooks/useSubmissions';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import { StatusBadge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { exportToCSV } from '../../lib/exportUtils';
import type { SubmissionStatus } from '../../types';

export function MySubmissionsPage() {
  const { profile } = useAuth();
  const { data: subs, isLoading } = useMySubmissions(profile?.id);
  const { lang, t } = useLanguage();
  const [filter, setFilter] = useState<SubmissionStatus | 'all'>('all');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  if (isLoading) return <PageLoader />;

  const filtered = filter === 'all' ? subs : subs?.filter(s => s.status === filter);

  const TABS: { key: SubmissionStatus | 'all'; label: string }[] = [
    { key: 'all', label: 'Barchasi' },
    { key: 'pending', label: t.submissions.status.pending },
    { key: 'approved', label: t.submissions.status.approved },
    { key: 'rejected', label: t.submissions.status.rejected },
  ];

  function handleExport() {
    if (!subs?.length) return;
    exportToCSV(subs.map(s => ({
      'Indikator': lang === 'uz' ? s.indicator?.name_uz : s.indicator?.name_ru,
      'Tavsif': s.description,
      'Holat': s.status,
      'Ball': s.admin_score,
      'Izoh': s.admin_comment,
      'Sana': format(new Date(s.created_at), 'dd.MM.yyyy'),
    })) as Record<string, unknown>[], 'mening-ishlarim');
  }

  return (
    <div className="animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex gap-1 bg-primary-50 rounded-xl p-1">
          {TABS.map(tab => {
            const count = tab.key === 'all' ? subs?.length : subs?.filter(s => s.status === tab.key).length;
            return (
              <button key={tab.key} onClick={() => setFilter(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === tab.key ? 'bg-white text-primary-900 shadow-sm' : 'text-primary-500 hover:text-primary-700'}`}>
                {tab.label} {count !== undefined && <span className="text-xs ml-1 opacity-60">({count})</span>}
              </button>
            );
          })}
        </div>
        <button onClick={handleExport} className="btn-ghost flex items-center gap-2 text-sm">
          <Download size={15} /> CSV
        </button>
      </div>

      {!filtered?.length ? (
        <EmptyState
          title={t.submissions.noSubmissions}
          description="Hali hech qanday ish yuborilmagan"
          action={<Link to="/submit" className="btn-accent flex items-center gap-2"><Plus size={16} />Ish yuborish</Link>}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map(sub => {
            const isExpanded = expanded.has(sub.id);
            return (
              <div key={sub.id} className="card !p-0 overflow-hidden">
                <div className={`w-full border-l-4 ${sub.status === 'approved' ? 'border-l-emerald-500' : sub.status === 'rejected' ? 'border-l-red-400' : 'border-l-amber-400'}`}>
                  <div className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-primary-900 text-sm">
                          {lang === 'uz' ? sub.indicator?.name_uz : sub.indicator?.name_ru}
                        </div>
                        <div className="text-xs text-primary-400 mt-0.5">
                          {lang === 'uz' ? sub.indicator?.category_uz : sub.indicator?.category_ru} · {format(new Date(sub.created_at), 'dd.MM.yyyy')}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <StatusBadge status={sub.status} />
                        {sub.status === 'approved' && (
                          <span className="text-sm font-bold text-emerald-600">+{Number(sub.admin_score).toFixed(1)} ball</span>
                        )}
                        <button onClick={() => setExpanded(prev => {
                          const next = new Set(prev);
                          if (next.has(sub.id)) next.delete(sub.id); else next.add(sub.id);
                          return next;
                        })} className="p-1.5 hover:bg-primary-50 rounded-lg">
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </div>
                    </div>

                    {!isExpanded && (
                      <p className="text-sm text-primary-600 mt-2 line-clamp-2">{sub.description}</p>
                    )}
                  </div>

                  {isExpanded && (
                    <div className="px-5 pb-5 border-t border-primary-50 pt-4 space-y-3">
                      <div>
                        <div className="text-xs font-semibold text-primary-500 mb-1">Tavsif</div>
                        <p className="text-sm text-primary-700">{sub.description}</p>
                      </div>
                      {sub.file_name && (
                        <div>
                          <div className="text-xs font-semibold text-primary-500 mb-1">Fayl</div>
                          <a href={sub.file_url ?? '#'} target="_blank" rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm text-accent-600 hover:text-accent-500">
                            <Download size={14} /> {sub.file_name}
                          </a>
                        </div>
                      )}
                      {sub.status === 'rejected' && sub.admin_comment && (
                        <div className="bg-red-50 rounded-xl p-3">
                          <div className="text-xs font-semibold text-red-600 mb-1">Admin izohi</div>
                          <p className="text-sm text-red-700 italic">{sub.admin_comment}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
