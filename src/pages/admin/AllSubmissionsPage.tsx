import { useState } from 'react';
import { Search, Download, X, CheckCircle, XCircle, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { useAllSubmissions, useReviewSubmission } from '../../hooks/useSubmissions';
import { useLanguage } from '../../hooks/useLanguage';
import { useAuth } from '../../hooks/useAuth';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageLoader, LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { exportToCSV, exportToExcel } from '../../lib/exportUtils';
import { notify } from '../../lib/toast';
import type { Submission, SubmissionStatus } from '../../types';

export function AllSubmissionsPage() {
  const { data: subs, isLoading } = useAllSubmissions();
  const { mutateAsync: reviewSub } = useReviewSubmission();
  const { profile } = useAuth();
  const { lang, t } = useLanguage();

  const [search, setSearch] = useState('');
  const [uniFilter, setUniFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<SubmissionStatus | ''>('');
  const [selected, setSelected] = useState<Submission | null>(null);

  const [score, setScore] = useState('');
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  if (isLoading) return <PageLoader />;

  const filtered = subs?.filter(s => {
    const q = search.toLowerCase();
    const nameMatch = s.profile?.full_name.toLowerCase().includes(q);
    const indMatch = s.indicator?.name_uz.toLowerCase().includes(q) || s.indicator?.name_ru.toLowerCase().includes(q);
    const fMatch = !uniFilter || s.profile?.university === uniFilter;
    const stMatch = !statusFilter || s.status === statusFilter;
    return (nameMatch || indMatch || !q) && fMatch && stMatch;
  }) ?? [];

  async function handleReview(action: 'approved' | 'rejected') {
    if (!selected || !profile) {
      notify.error('Sessiya muammosi — qayta kiring');
      return;
    }
    if (action === 'rejected' && !comment.trim()) {
      notify.error(t.admin.commentRequired);
      return;
    }
    const s = Number(score);
    if (isNaN(s) || s < 0 || s > Number(selected.indicator?.max_score ?? 100)) {
      notify.error(`Ball 0 dan ${selected.indicator?.max_score ?? 100} gacha bo'lishi kerak`);
      return;
    }
    setReviewLoading(true);
    try {
      await reviewSub({
        id: selected.id,
        status: action,
        admin_score: s,
        admin_comment: comment.trim(),
        reviewed_by: profile.id,
      });
      notify.success(action === 'approved' ? `✅ Tasdiqlandi! Ball: ${s}` : '❌ Rad etildi');
      setSelected(null);
      setScore('');
      setComment('');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Noma\'lum xatolik';
      notify.error(`Xatolik: ${msg}`);
      if (import.meta.env.DEV) console.error('Review error:', e);
    } finally {
      setReviewLoading(false);
    }
  }

  function openModal(sub: Submission) {
    setSelected(sub);
    setScore(String(sub.admin_score || ''));
    setComment(sub.admin_comment || '');
  }

  const universities = [...new Set(subs?.map(s => s.profile?.university).filter(Boolean) as string[])];

  function handleExportCSV() {
    exportToCSV(filtered.map(s => ({
      'Lider': s.profile?.full_name,
      'Universitet': s.profile?.university ?? '',
      'Indikator': lang === 'uz' ? s.indicator?.name_uz : s.indicator?.name_ru,
      'Holat': s.status,
      'Ball': s.admin_score,
      'Sana': format(new Date(s.created_at), 'dd.MM.yyyy'),
    })) as Record<string, unknown>[], 'yuborishlar');
  }

  function handleExportExcel() {
    exportToExcel(filtered.map(s => ({
      'Lider': s.profile?.full_name,
      'Universitet': s.profile?.university ?? '',
      'Indikator': lang === 'uz' ? s.indicator?.name_uz : s.indicator?.name_ru,
      'Holat': s.status,
      'Ball': s.admin_score,
      'Sana': format(new Date(s.created_at), 'dd.MM.yyyy'),
    })) as Record<string, unknown>[], 'yuborishlar');
  }

  return (
    <div className="animate-fade-in">
      {/* Filters */}
      <div className="card mb-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              className="input-field pl-9" placeholder={t.common.search} />
          </div>
          <select value={uniFilter} onChange={e => setUniFilter(e.target.value)} className="input-field max-w-52">
            <option value="">Barcha universitetlar</option>
            {universities.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as SubmissionStatus | '')} className="input-field max-w-44">
            <option value="">Barcha holat</option>
            <option value="pending">{t.submissions.status.pending}</option>
            <option value="approved">{t.submissions.status.approved}</option>
            <option value="rejected">{t.submissions.status.rejected}</option>
          </select>
          {(search || uniFilter || statusFilter) && (
            <button onClick={() => { setSearch(''); setUniFilter(''); setStatusFilter(''); }}
              className="btn-ghost flex items-center gap-1 text-sm"><X size={14} />Tozalash</button>
          )}
          <div className="flex gap-2 ml-auto">
            <button onClick={handleExportCSV} className="btn-ghost flex items-center gap-1.5 text-sm"><Download size={14} />CSV</button>
            <button onClick={handleExportExcel} className="btn-ghost flex items-center gap-1.5 text-sm"><Download size={14} />Excel</button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="Yuborishlar topilmadi" />
      ) : (
        <div className="card !p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-primary-50 border-b border-primary-100">
                <th className="text-left px-4 py-3 text-xs font-semibold text-primary-500 uppercase">Lider</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-primary-500 uppercase">Indikator</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-primary-500 uppercase">Sana</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-primary-500 uppercase">Holat</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-primary-500 uppercase">Ball</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-primary-500 uppercase">Amal</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(sub => (
                <tr key={sub.id} className="border-b border-primary-50 hover:bg-primary-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-primary-900">{sub.profile?.full_name}</div>
                    <div className="text-xs text-primary-400">{sub.profile?.university}</div>
                  </td>
                  <td className="px-4 py-3 max-w-56">
                    <div className="truncate text-primary-800">{lang === 'uz' ? sub.indicator?.name_uz : sub.indicator?.name_ru}</div>
                  </td>
                  <td className="px-4 py-3 text-primary-500 whitespace-nowrap">{format(new Date(sub.created_at), 'dd.MM.yyyy')}</td>
                  <td className="px-4 py-3"><StatusBadge status={sub.status} /></td>
                  <td className="px-4 py-3 font-bold text-accent-600">{sub.status === 'approved' ? Number(sub.admin_score).toFixed(1) : '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openModal(sub)}
                      className={sub.status === 'pending' ? 'btn-accent !py-1.5 !px-3 text-xs' : 'btn-ghost !py-1.5 !px-3 text-xs'}>
                      {sub.status === 'pending' ? t.admin.evaluate : "Ko'rish"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Review Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Ishni baholash" size="xl">
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-primary-500 mb-1">Lider</div>
                <div className="font-semibold text-primary-900">{selected.profile?.full_name}</div>
              </div>
              <div>
                <div className="text-xs text-primary-500 mb-1">Indikator</div>
                <div className="font-semibold text-primary-900">{lang === 'uz' ? selected.indicator?.name_uz : selected.indicator?.name_ru}</div>
              </div>
            </div>

            <div>
              <div className="text-xs text-primary-500 mb-1">Tavsif</div>
              <p className="text-sm text-primary-800 bg-primary-50 rounded-xl p-3">{selected.description}</p>
            </div>

            {selected.file_url && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-primary-500">Yuklangan hujjat</span>
                  <a href={selected.file_url} target="_blank" rel="noreferrer"
                    className="flex items-center gap-1 text-xs text-accent-600 hover:text-accent-500 font-medium">
                    <FileText size={13} /> Yangi oynada ochish ↗
                  </a>
                </div>
                {selected.file_name?.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                  <a href={selected.file_url} target="_blank" rel="noreferrer">
                    <img src={selected.file_url} alt="preview"
                      className="w-full max-h-80 object-contain rounded-xl border border-primary-200 bg-primary-50 cursor-zoom-in hover:opacity-90 transition-opacity" />
                  </a>
                ) : selected.file_name?.match(/\.pdf$/i) ? (
                  <div className="rounded-xl border border-primary-200 overflow-hidden bg-primary-50">
                    <iframe
                      src={`${selected.file_url}#toolbar=1&navpanes=0&scrollbar=1`}
                      className="w-full"
                      style={{ height: '420px' }}
                      title={selected.file_name}
                    />
                    <div className="px-3 py-2 bg-primary-50 border-t border-primary-200 flex items-center justify-between">
                      <span className="text-xs text-primary-500 truncate">{selected.file_name}</span>
                      <a href={selected.file_url} download target="_blank" rel="noreferrer"
                        className="text-xs text-accent-600 hover:text-accent-500 font-medium flex-shrink-0 ml-2">
                        ⬇ Yuklab olish
                      </a>
                    </div>
                  </div>
                ) : (
                  <a href={selected.file_url} target="_blank" rel="noreferrer"
                    className="flex items-center gap-2 text-sm text-accent-600 hover:text-accent-500 p-3 bg-primary-50 rounded-xl border border-primary-200">
                    <FileText size={16} /> {selected.file_name}
                    <span className="ml-auto text-xs text-primary-400">Yuklab olish ↗</span>
                  </a>
                )}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">
                Ball (0 – {selected.indicator?.max_score})
              </label>
              <input type="number" value={score} onChange={e => setScore(e.target.value)}
                min={0} max={selected.indicator?.max_score} step={0.1}
                className="input-field max-w-32" />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">{t.admin.commentLabel}</label>
              <textarea value={comment} onChange={e => setComment(e.target.value)}
                rows={3} className="input-field resize-none" />
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={() => handleReview('rejected')} disabled={reviewLoading}
                className="btn-danger flex-1 flex items-center justify-center gap-2">
                {reviewLoading ? <LoadingSpinner size="sm" /> : <XCircle size={16} />}
                {t.admin.reject}
              </button>
              <button onClick={() => handleReview('approved')} disabled={reviewLoading}
                className="btn-accent flex-1 flex items-center justify-center gap-2">
                {reviewLoading ? <LoadingSpinner size="sm" /> : <CheckCircle size={16} />}
                {t.admin.approve}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
