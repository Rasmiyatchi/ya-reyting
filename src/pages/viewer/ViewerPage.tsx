import { useState } from 'react';
import {
  Building2, ChevronRight, ArrowLeft, CheckCircle,
  XCircle, Clock, FileText, Eye,
} from 'lucide-react';
import { format } from 'date-fns';
import { useAllSubmissions, useReviewSubmission } from '../../hooks/useSubmissions';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { PageLoader, LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { notify } from '../../lib/toast';
import type { Submission } from '../../types';

// ─── Universitetlar ro'yxati ───────────────────────────────────
function UniversityList({
  submissions,
  onSelect,
}: {
  submissions: Submission[];
  onSelect: (uni: string) => void;
}) {
  const uniMap = new Map<string, { pending: number; approved: number; rejected: number; total: number }>();
  for (const s of submissions) {
    const uni = s.profile?.university;
    if (!uni) continue;
    const cur = uniMap.get(uni) ?? { pending: 0, approved: 0, rejected: 0, total: 0 };
    cur[s.status as 'pending' | 'approved' | 'rejected']++;
    cur.total++;
    uniMap.set(uni, cur);
  }
  const universities = [...uniMap.entries()].sort((a, b) => b[1].total - a[1].total);

  if (universities.length === 0) {
    return (
      <div className="card text-center py-16">
        <Building2 size={40} className="text-primary-300 mx-auto mb-3" />
        <p className="text-primary-400">Hali hech qanday yuborishlar yo'q</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-primary-500 mb-4">Tekshirish kerak bo'lgan universitetlar:</p>
      {universities.map(([uni, stats]) => (
        <button key={uni} onClick={() => onSelect(uni)}
          className="card w-full text-left hover:shadow-card-hover transition-all duration-200 group !p-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-100 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-primary-200 transition-colors">
              <Building2 size={22} className="text-primary-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-primary-900 mb-1.5 truncate">{uni}</div>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full font-medium">
                  <Clock size={11} /> {stats.pending} kutmoqda
                </span>
                <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">
                  <CheckCircle size={11} /> {stats.approved} tasdiqlandi
                </span>
                {stats.rejected > 0 && (
                  <span className="flex items-center gap-1 text-xs text-red-500 bg-red-50 px-2 py-0.5 rounded-full font-medium">
                    <XCircle size={11} /> {stats.rejected} rad
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="text-right">
                <div className="text-lg font-bold text-primary-900">{stats.total}</div>
                <div className="text-xs text-primary-400">jami</div>
              </div>
              <ChevronRight size={18} className="text-primary-400 group-hover:text-accent-500 transition-colors" />
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

// ─── Kategoriya ranglari ──────────────────────────────────────
const CAT_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  "O'quv-uslubiy": { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' },
  'Ilmiy-tadqiqot': { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700' },
  'Xalqaro hamkorlik': { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700' },
  "Ma'naviy makon": { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700' },
};

// ─── Universitet ichidagi yuborishlar ─────────────────────────
function UniversityDetail({
  university,
  submissions,
  onBack,
  lang,
  reviewerId,
}: {
  university: string;
  submissions: Submission[];
  onBack: () => void;
  lang: string;
  reviewerId: string;
}) {
  const { mutateAsync: reviewSub } = useReviewSubmission();
  const [selected, setSelected] = useState<Submission | null>(null);
  const [score, setScore] = useState('');
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('');

  const uniSubs = submissions.filter(s => s.profile?.university === university);
  const filtered = statusFilter ? uniSubs.filter(s => s.status === statusFilter) : uniSubs;

  // Indikatorlar bo'yicha guruhlash
  const byCategory = new Map<string, Submission[]>();
  for (const s of filtered) {
    const cat = lang === 'uz' ? (s.indicator?.category_uz ?? 'Boshqa') : (s.indicator?.category_ru ?? 'Другое');
    const arr = byCategory.get(cat) ?? [];
    arr.push(s);
    byCategory.set(cat, arr);
  }

  const pending = uniSubs.filter(s => s.status === 'pending').length;
  const approved = uniSubs.filter(s => s.status === 'approved').length;
  const totalScore = uniSubs.filter(s => s.status === 'approved').reduce((sum, s) => sum + Number(s.admin_score), 0);

  function openReview(sub: Submission) {
    setSelected(sub);
    setScore(sub.status === 'approved' ? String(sub.admin_score) : '');
    setComment(sub.admin_comment ?? '');
  }

  async function handleReview(action: 'approved' | 'rejected') {
    if (!selected) return;
    if (action === 'rejected' && !comment.trim()) {
      notify.error('Rad etishda izoh majburiy'); return;
    }
    const s = Number(score);
    if (isNaN(s) || s < 0 || s > Number(selected.indicator?.max_score ?? 100)) {
      notify.error(`Ball 0 dan ${selected.indicator?.max_score} gacha bo'lishi kerak`); return;
    }
    setReviewLoading(true);
    try {
      await reviewSub({ id: selected.id, status: action, admin_score: s, admin_comment: comment.trim(), reviewed_by: reviewerId });
      notify.success(action === 'approved' ? `✅ Tasdiqlandi! Ball: ${s}` : '❌ Rad etildi');
      setSelected(null); setScore(''); setComment('');
    } catch (e: unknown) {
      notify.error(e instanceof Error ? e.message : 'Xatolik');
    } finally {
      setReviewLoading(false);
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="p-2 hover:bg-primary-100 rounded-xl transition-colors">
          <ArrowLeft size={18} className="text-primary-600" />
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-primary-900 text-lg truncate">{university}</h2>
          <p className="text-sm text-primary-400">Liderning yuborishlari</p>
        </div>
      </div>

      {/* Statistika */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Kutmoqda', value: pending, color: 'text-amber-600', bg: 'bg-amber-50', icon: Clock },
          { label: 'Tasdiqlandi', value: approved, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle },
          { label: 'Umumiy ball', value: totalScore.toFixed(1), color: 'text-accent-600', bg: 'bg-accent-50', icon: Eye },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-4 text-center`}>
            <s.icon size={18} className={`${s.color} mx-auto mb-1.5`} />
            <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-primary-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filtr */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {(['', 'pending', 'approved', 'rejected'] as const).map(st => (
          <button key={st} onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${statusFilter === st ? 'bg-primary-800 text-white' : 'bg-white border border-primary-200 text-primary-600 hover:bg-primary-50'}`}>
            {st === '' ? `Barchasi (${uniSubs.length})` : st === 'pending' ? `Kutmoqda (${uniSubs.filter(s=>s.status===st).length})` : st === 'approved' ? `Tasdiqlandi (${uniSubs.filter(s=>s.status===st).length})` : `Rad (${uniSubs.filter(s=>s.status===st).length})`}
          </button>
        ))}
      </div>

      {/* Kategoriyalar bo'yicha */}
      {filtered.length === 0 ? (
        <div className="card text-center py-10 text-primary-400 text-sm">Bu filtrda yuborishlar yo'q</div>
      ) : (
        <div className="space-y-6">
          {[...byCategory.entries()].map(([cat, catSubs]) => {
            const catKey = catSubs[0]?.indicator?.category_uz ?? cat;
            const colors = CAT_COLORS[catKey] ?? { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-700' };
            return (
              <div key={cat}>
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-3 ${colors.bg} ${colors.text}`}>
                  {cat} — {catSubs.length} ta
                </div>
                <div className="space-y-2">
                  {catSubs.map(sub => (
                    <div key={sub.id} className={`card !p-4 border ${colors.border} hover:shadow-card-hover transition-all`}>
                      <div className="flex items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-sm text-primary-900">
                              {lang === 'uz' ? sub.indicator?.name_uz : sub.indicator?.name_ru}
                            </span>
                            <span className="text-xs text-primary-400">max: {sub.indicator?.max_score}</span>
                          </div>
                          <p className="text-xs text-primary-600 line-clamp-2 mb-2">{sub.description}</p>
                          <div className="flex items-center gap-3 flex-wrap">
                            <StatusBadge status={sub.status} />
                            {sub.status === 'approved' && (
                              <span className="font-bold text-accent-600 text-sm">+{Number(sub.admin_score).toFixed(1)} ball</span>
                            )}
                            {sub.file_url && (
                              <a href={sub.file_url} target="_blank" rel="noreferrer"
                                className="flex items-center gap-1 text-xs text-accent-600 hover:text-accent-500">
                                <FileText size={12} /> Fayl
                              </a>
                            )}
                            <span className="text-xs text-primary-300">{format(new Date(sub.created_at), 'dd.MM.yyyy')}</span>
                          </div>
                          {sub.status === 'rejected' && sub.admin_comment && (
                            <p className="text-xs text-red-500 italic mt-1">Izoh: {sub.admin_comment}</p>
                          )}
                        </div>
                        <button onClick={() => openReview(sub)}
                          className={sub.status === 'pending' ? 'btn-accent !py-1.5 !px-3 text-xs flex-shrink-0' : 'btn-ghost !py-1.5 !px-3 text-xs flex-shrink-0'}>
                          {sub.status === 'pending' ? 'Baholash' : 'Ko\'rish'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Baholash modali */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Ishni baholash" size="xl">
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-primary-50 rounded-xl p-3">
                <div className="text-xs text-primary-500 mb-1">Lider</div>
                <div className="font-semibold text-primary-900">{selected.profile?.full_name}</div>
                <div className="text-xs text-primary-400">{selected.profile?.university}</div>
              </div>
              <div className="bg-primary-50 rounded-xl p-3">
                <div className="text-xs text-primary-500 mb-1">Indikator</div>
                <div className="font-semibold text-primary-900 text-sm">{lang === 'uz' ? selected.indicator?.name_uz : selected.indicator?.name_ru}</div>
                <div className="text-xs text-primary-400">Max: {selected.indicator?.max_score} ball</div>
              </div>
            </div>

            <div>
              <div className="text-xs text-primary-500 mb-1">Tavsif</div>
              <p className="text-sm text-primary-800 bg-primary-50 rounded-xl p-3 leading-relaxed">{selected.description}</p>
            </div>

            {selected.file_url && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-primary-500">Yuklangan hujjat</span>
                  <a href={selected.file_url} target="_blank" rel="noreferrer"
                    className="text-xs text-accent-600 hover:text-accent-500 font-medium">↗ Yangi oynada</a>
                </div>
                {selected.file_name?.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                  <a href={selected.file_url} target="_blank" rel="noreferrer">
                    <img src={selected.file_url} alt="preview"
                      className="w-full max-h-80 object-contain rounded-xl border border-primary-200 bg-primary-50 cursor-zoom-in" />
                  </a>
                ) : selected.file_name?.match(/\.pdf$/i) ? (
                  <div className="rounded-xl border border-primary-200 overflow-hidden">
                    <iframe src={`${selected.file_url}#toolbar=1`} className="w-full" style={{ height: '400px' }} title={selected.file_name} />
                    <div className="px-3 py-2 bg-primary-50 border-t flex items-center justify-between">
                      <span className="text-xs text-primary-500 truncate">{selected.file_name}</span>
                      <a href={selected.file_url} download target="_blank" rel="noreferrer" className="text-xs text-accent-600 font-medium">⬇ Yuklab olish</a>
                    </div>
                  </div>
                ) : (
                  <a href={selected.file_url} target="_blank" rel="noreferrer"
                    className="flex items-center gap-2 text-sm text-accent-600 p-3 bg-primary-50 rounded-xl border">
                    <FileText size={16} /> {selected.file_name}
                  </a>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-primary-700 mb-1.5">
                  Ball (0 – {selected.indicator?.max_score}) *
                </label>
                <input type="number" value={score} onChange={e => setScore(e.target.value)}
                  min={0} max={selected.indicator?.max_score} step={0.1}
                  className="input-field" placeholder="0.0" />
              </div>
              <div>
                <label className="block text-sm font-medium text-primary-700 mb-1.5">
                  Izoh {selected.status !== 'pending' ? '' : '(rad etishda majburiy)'}
                </label>
                <textarea value={comment} onChange={e => setComment(e.target.value)}
                  rows={2} className="input-field resize-none" placeholder="Izoh yozing..." />
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              <button onClick={() => handleReview('rejected')} disabled={reviewLoading}
                className="btn-danger flex-1 flex items-center justify-center gap-2">
                {reviewLoading ? <LoadingSpinner size="sm" /> : <XCircle size={16} />}
                Rad etish
              </button>
              <button onClick={() => handleReview('approved')} disabled={reviewLoading}
                className="btn-accent flex-1 flex items-center justify-center gap-2">
                {reviewLoading ? <LoadingSpinner size="sm" /> : <CheckCircle size={16} />}
                Tasdiqlash
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ─── Asosiy sahifa ────────────────────────────────────────────
export function ViewerPage() {
  const { data: subs, isLoading } = useAllSubmissions();
  const { profile } = useAuth();
  const { lang } = useLanguage();
  const [selectedUni, setSelectedUni] = useState<string | null>(null);

  if (isLoading) return <PageLoader />;

  const submissions = subs ?? [];

  return (
    <div className="animate-fade-in max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        {selectedUni ? (
          <UniversityDetail
            university={selectedUni}
            submissions={submissions}
            onBack={() => setSelectedUni(null)}
            lang={lang}
            reviewerId={profile?.id ?? ''}
          />
        ) : (
          <>
            <div className="flex items-center gap-3 mb-6">
              <Building2 size={22} className="text-primary-600" />
              <div>
                <h1 className="text-xl font-bold text-primary-900">Universitetlar bo'yicha yuborishlar</h1>
                <p className="text-sm text-primary-400">Universitetni tanlang va lider ishlarini baholang</p>
              </div>
            </div>
            <UniversityList submissions={submissions} onSelect={setSelectedUni} />
          </>
        )}
      </div>
    </div>
  );
}
