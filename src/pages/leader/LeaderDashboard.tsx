import { Link } from 'react-router-dom';
import { Send, FileText, CheckCircle, Clock, XCircle, Plus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useMySubmissions } from '../../hooks/useSubmissions';
import { useLanguage } from '../../hooks/useLanguage';
import { StatusBadge } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { format } from 'date-fns';

const MAX_TOTAL = 100;
const CATEGORIES = [
  { uz: "O'quv-uslubiy", ru: 'Учебно-методический', max: 25 },
  { uz: 'Ilmiy-tadqiqot', ru: 'Научно-исследовательский', max: 25 },
  { uz: 'Xalqaro hamkorlik', ru: 'Международное сотрудничество', max: 25 },
  { uz: "Ma'naviy makon", ru: 'Духовно-просветительский', max: 25 },
];

export function LeaderDashboard() {
  const { profile } = useAuth();
  const { data: subs, isLoading } = useMySubmissions(profile?.id);
  const { lang, t } = useLanguage();

  if (isLoading) return <PageLoader />;

  const approved = subs?.filter(s => s.status === 'approved') ?? [];
  const pending = subs?.filter(s => s.status === 'pending') ?? [];
  const rejected = subs?.filter(s => s.status === 'rejected') ?? [];
  const totalScore = approved.reduce((s, x) => s + Number(x.admin_score), 0);
  const pct = Math.min((totalScore / MAX_TOTAL) * 100, 100);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome */}
      <div className="card bg-gradient-to-br from-primary-800 to-primary-700 text-white border-0">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-1">Salom, {profile?.full_name?.split(' ')[0]}! 👋</h2>
            <p className="text-primary-200 text-sm mb-4">
              {profile?.university}
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-accent-300">{totalScore.toFixed(1)}</span>
              <span className="text-primary-300">/ {MAX_TOTAL} ball</span>
            </div>
          </div>
          <div className="flex-shrink-0">
            {/* Circular progress */}
            <svg width="100" height="100" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="#16a085" strokeWidth="8"
                strokeDasharray={`${2 * Math.PI * 40 * pct / 100} ${2 * Math.PI * 40 * (1 - pct / 100)}`}
                strokeDashoffset={2 * Math.PI * 40 * 0.25}
                strokeLinecap="round" />
              <text x="50" y="54" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">
                {pct.toFixed(0)}%
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: CheckCircle, label: t.ratings.approved, value: approved.length, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { icon: Clock, label: t.submissions.status.pending, value: pending.length, color: 'text-amber-500', bg: 'bg-amber-50' },
          { icon: XCircle, label: t.submissions.status.rejected, value: rejected.length, color: 'text-red-500', bg: 'bg-red-50' },
          { icon: FileText, label: 'Jami yuborishlar', value: subs?.length ?? 0, color: 'text-blue-500', bg: 'bg-blue-50' },
        ].map((s, i) => (
          <div key={i} className="card animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
            <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>
              <s.icon size={20} className={s.color} />
            </div>
            <div className="text-2xl font-bold text-primary-900">{s.value}</div>
            <div className="text-xs text-primary-400 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Category progress */}
      <div className="card">
        <h3 className="font-semibold text-primary-900 mb-4">Kategoriyalar progressi</h3>
        <div className="space-y-4">
          {CATEGORIES.map(cat => {
            const score = approved
              .filter(s => s.indicator?.category_uz === cat.uz)
              .reduce((s, x) => s + Number(x.admin_score), 0);
            return (
              <div key={cat.uz}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium text-primary-800">{lang === 'uz' ? cat.uz : cat.ru}</span>
                  <span className="text-primary-500">{score.toFixed(1)} / {cat.max}</span>
                </div>
                <ProgressBar value={score} max={cat.max} showLabel={false} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent + Actions */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-primary-900">Oxirgi yuborishlar</h3>
            <Link to="/my-submissions" className="text-sm text-accent-600 hover:text-accent-500">Barchasi →</Link>
          </div>
          {subs?.slice(0, 5).map(sub => (
            <div key={sub.id} className="flex items-center gap-3 py-2.5 border-b border-primary-50 last:border-0">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-primary-900 truncate">
                  {lang === 'uz' ? sub.indicator?.name_uz : sub.indicator?.name_ru}
                </div>
                <div className="text-xs text-primary-400">{format(new Date(sub.created_at), 'dd.MM.yyyy')}</div>
              </div>
              <StatusBadge status={sub.status} />
            </div>
          ))}
          {!subs?.length && <p className="text-sm text-primary-400 text-center py-4">Hali yuborishlar yo'q</p>}
        </div>

        <div className="card flex flex-col gap-3">
          <h3 className="font-semibold text-primary-900 mb-1">Tez harakatlar</h3>
          <Link to="/submit" className="btn-accent flex items-center justify-center gap-2 w-full">
            <Plus size={18} /> Yangi ish yuborish
          </Link>
          <Link to="/my-submissions" className="btn-ghost flex items-center justify-center gap-2 w-full">
            <FileText size={18} /> Barcha ishlarim
          </Link>
          <Link to="/ratings" className="btn-ghost flex items-center justify-center gap-2 w-full">
            <Send size={18} /> Reytingni ko'rish
          </Link>
        </div>
      </div>
    </div>
  );
}
