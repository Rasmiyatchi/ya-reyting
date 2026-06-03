import { Link } from 'react-router-dom';
import {
  Users, Clock, CheckCircle, ArrowRight,
  TrendingUp, Award, BarChart2,
} from 'lucide-react';
import { format } from 'date-fns';
import { useAllSubmissions } from '../../hooks/useSubmissions';
import { useRatings } from '../../hooks/useRatings';
import { useLanguage } from '../../hooks/useLanguage';
import { StatusBadge } from '../../components/ui/Badge';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { ProgressBar } from '../../components/ui/ProgressBar';

const CATEGORIES = [
  { uz: "O'quv-uslubiy", max: 25, color: 'bg-blue-500' },
  { uz: 'Ilmiy-tadqiqot', max: 25, color: 'bg-purple-500' },
  { uz: 'Xalqaro hamkorlik', max: 25, color: 'bg-amber-500' },
  { uz: "Ma'naviy makon", max: 25, color: 'bg-emerald-500' },
];

export function AdminDashboard() {
  const { data: subs, isLoading } = useAllSubmissions();
  const { data: ratings } = useRatings();
  const { lang } = useLanguage();

  if (isLoading) return <PageLoader />;

  const today = new Date().toDateString();
  const thisMonth = new Date().getMonth();
  const todayNew = subs?.filter(s => new Date(s.created_at).toDateString() === today).length ?? 0;
  const pending = subs?.filter(s => s.status === 'pending') ?? [];
  const approved = subs?.filter(s => s.status === 'approved') ?? [];
  const rejected = subs?.filter(s => s.status === 'rejected') ?? [];
  const approvedThisMonth = approved.filter(s => new Date(s.reviewed_at ?? '').getMonth() === thisMonth).length;
  const totalScore = approved.reduce((sum, s) => sum + Number(s.admin_score), 0);
  const approvalRate = subs?.length ? Math.round((approved.length / subs.length) * 100) : 0;
  const pendingPreview = pending.slice(0, 5);
  const top5 = ratings?.slice(0, 5) ?? [];

  return (
    <div className="space-y-5 animate-fade-in">

      {/* ── Asosiy metrikalar ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Users, label: 'Jami liderlar', value: ratings?.length ?? 0, sub: `${top5.length > 0 ? 'Top: ' + top5[0]?.profile.full_name?.split(' ')[0] : 'Ma\'lumot yo\'q'}`, color: 'text-blue-500', bg: 'bg-blue-50' },
          { icon: Clock, label: "Kutilmoqda", value: pending.length, sub: `Bugun ${todayNew} yangi`, color: 'text-amber-500', bg: 'bg-amber-50', alert: pending.length > 0 },
          { icon: CheckCircle, label: 'Tasdiqlangan', value: approved.length, sub: `Bu oy: ${approvedThisMonth} ta`, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { icon: TrendingUp, label: 'Umumiy ball', value: totalScore.toFixed(1), sub: `Tasdiqlash: ${approvalRate}%`, color: 'text-purple-500', bg: 'bg-purple-50' },
        ].map((s, i) => (
          <div key={i} className="card animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
            <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center mb-3 relative`}>
              <s.icon size={20} className={s.color} />
              {s.alert && <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-[10px] text-white font-bold flex items-center justify-center">{pending.length}</span>}
            </div>
            <div className="text-2xl font-bold text-primary-900">{s.value}</div>
            <div className="text-xs text-primary-400 mt-0.5">{s.label}</div>
            <div className="text-xs text-primary-300 mt-1 truncate">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">

        {/* ── Kutilayotgan ishlar ── */}
        <div className="card lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-primary-900 flex items-center gap-2">
              <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
              Baholash kutmoqda
            </h3>
            <Link to="/admin/submissions" className="text-xs text-accent-600 hover:text-accent-500 flex items-center gap-1 font-medium">
              Barchasi <ArrowRight size={13} />
            </Link>
          </div>
          {pendingPreview.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle size={32} className="text-emerald-300 mx-auto mb-2" />
              <p className="text-sm text-primary-400">Baholash kutayotgan ishlar yo'q ✓</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingPreview.map(sub => (
                <Link to="/admin/submissions" key={sub.id}
                  className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl border border-amber-100 hover:bg-amber-100 transition-colors">
                  <div className="w-8 h-8 bg-amber-200 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold text-amber-800">
                    {sub.profile?.full_name?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-primary-900 truncate">{sub.profile?.full_name}</div>
                    <div className="text-xs text-primary-400 truncate">
                      {lang === 'uz' ? sub.indicator?.name_uz : sub.indicator?.name_ru}
                    </div>
                  </div>
                  <div className="text-xs text-amber-600 font-medium flex-shrink-0">
                    {format(new Date(sub.created_at), 'dd.MM')}
                  </div>
                </Link>
              ))}
              {pending.length > 5 && (
                <Link to="/admin/submissions" className="block text-center text-xs text-accent-600 hover:text-accent-500 py-1 font-medium">
                  + yana {pending.length - 5} ta →
                </Link>
              )}
            </div>
          )}
        </div>

        {/* ── Top liderlar ── */}
        <div className="card lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-primary-900 flex items-center gap-2">
              <Award size={16} className="text-amber-400" />
              Top liderlar
            </h3>
            <Link to="/ratings" className="text-xs text-accent-600 hover:text-accent-500 flex items-center gap-1 font-medium">
              Reyting <ArrowRight size={13} />
            </Link>
          </div>
          {top5.length === 0 ? (
            <p className="text-sm text-primary-400 text-center py-8">Ma'lumot yo'q</p>
          ) : (
            <div className="space-y-2.5">
              {top5.map((entry, i) => (
                <div key={entry.profile.id} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                    style={{ background: i === 0 ? '#FEF3C7' : i === 1 ? '#F3F4F6' : i === 2 ? '#FEE2E2' : '#F0F4F8' }}>
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium text-primary-900 truncate">{entry.profile.full_name}</span>
                      <span className="text-sm font-bold text-accent-600 flex-shrink-0">{entry.total_score.toFixed(1)}</span>
                    </div>
                    <ProgressBar value={entry.total_score} max={100} size="sm" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Holat va kategoriya statistikasi ── */}
        <div className="card lg:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 size={16} className="text-primary-500" />
            <h3 className="font-semibold text-primary-900">Statistika</h3>
          </div>

          {/* Holat donut */}
          <div className="flex items-center justify-around mb-5 py-3 bg-primary-50 rounded-xl">
            {[
              { label: 'Kutmoqda', val: pending.length, color: 'bg-amber-400', text: 'text-amber-700' },
              { label: 'Tasdiqlandi', val: approved.length, color: 'bg-emerald-400', text: 'text-emerald-700' },
              { label: 'Rad etildi', val: rejected.length, color: 'bg-red-400', text: 'text-red-600' },
            ].map(st => (
              <div key={st.label} className="text-center">
                <div className={`w-10 h-10 ${st.color} rounded-xl flex items-center justify-center mx-auto mb-1`}>
                  <span className="text-white font-bold text-sm">{st.val}</span>
                </div>
                <span className={`text-xs font-medium ${st.text}`}>{st.label}</span>
              </div>
            ))}
          </div>

          {/* Kategoriya ballari */}
          <div className="space-y-3">
            {CATEGORIES.map(cat => {
              const catScore = approved
                .filter(s => s.indicator?.category_uz === cat.uz)
                .reduce((sum, s) => sum + Number(s.admin_score), 0);
              const maxPossible = cat.max * Math.max(ratings?.length || 1, 1);
              return (
                <div key={cat.uz}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-primary-600 truncate pr-2">{cat.uz}</span>
                    <span className="font-semibold text-primary-800 flex-shrink-0">{catScore.toFixed(0)}</span>
                  </div>
                  <ProgressBar value={catScore} max={maxPossible} size="sm" />
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* ── So'nggi faoliyat ── */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-primary-900">So'nggi yuborishlar</h3>
          <Link to="/admin/submissions" className="text-xs text-accent-600 hover:text-accent-500 flex items-center gap-1 font-medium">
            Barchasi <ArrowRight size={13} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-primary-100">
                <th className="text-left pb-2 text-xs font-semibold text-primary-400 uppercase">Lider</th>
                <th className="text-left pb-2 text-xs font-semibold text-primary-400 uppercase hidden md:table-cell">Indikator</th>
                <th className="text-left pb-2 text-xs font-semibold text-primary-400 uppercase">Holat</th>
                <th className="text-right pb-2 text-xs font-semibold text-primary-400 uppercase">Sana</th>
              </tr>
            </thead>
            <tbody>
              {subs?.slice(0, 8).map(sub => (
                <tr key={sub.id} className="border-b border-primary-50 last:border-0 hover:bg-primary-50/50 transition-colors">
                  <td className="py-2.5 pr-4">
                    <div className="font-medium text-primary-900">{sub.profile?.full_name}</div>
                    <div className="text-xs text-primary-400">{sub.profile?.university}</div>
                  </td>
                  <td className="py-2.5 pr-4 hidden md:table-cell text-primary-600 max-w-48">
                    <div className="truncate">{lang === 'uz' ? sub.indicator?.name_uz : sub.indicator?.name_ru}</div>
                  </td>
                  <td className="py-2.5 pr-4">
                    <StatusBadge status={sub.status} />
                    {sub.status === 'approved' && (
                      <span className="ml-2 text-xs font-bold text-accent-600">+{Number(sub.admin_score).toFixed(1)}</span>
                    )}
                    {sub.status === 'rejected' && sub.admin_comment && (
                      <span className="ml-2 text-xs text-red-500 italic truncate max-w-28 inline-block align-middle">{sub.admin_comment}</span>
                    )}
                  </td>
                  <td className="py-2.5 text-right text-xs text-primary-400 whitespace-nowrap">
                    {format(new Date(sub.created_at), 'dd.MM HH:mm')}
                  </td>
                </tr>
              ))}
              {(!subs || subs.length === 0) && (
                <tr><td colSpan={4} className="py-8 text-center text-sm text-primary-400">Hali hech qanday yuborishlar yo'q</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
