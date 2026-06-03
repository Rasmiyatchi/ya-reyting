import { Link } from 'react-router-dom';
import { ArrowRight, Users, FileCheck, Star, TrendingUp } from 'lucide-react';
import { useRatings } from '../../hooks/useRatings';
import { useAllSubmissions } from '../../hooks/useSubmissions';
import { useLanguage } from '../../hooks/useLanguage';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { PageLoader } from '../../components/ui/LoadingSpinner';

const CATEGORIES = [
  { uz: "O'quv-uslubiy", ru: 'Учебно-методический', max: 25, color: 'bg-blue-500' },
  { uz: 'Ilmiy-tadqiqot', ru: 'Научно-исследовательский', max: 25, color: 'bg-purple-500' },
  { uz: 'Xalqaro hamkorlik', ru: 'Международное сотрудничество', max: 25, color: 'bg-amber-500' },
  { uz: "Ma'naviy makon", ru: 'Духовно-просветительский', max: 25, color: 'bg-emerald-500' },
];

export function HomePage() {
  const { data: ratings, isLoading } = useRatings();
  const { data: allSubs } = useAllSubmissions();
  const { lang } = useLanguage();

  if (isLoading) return <PageLoader />;

  const top5 = ratings?.slice(0, 5) ?? [];
  const topLeader = ratings?.[0];
  const totalBall = allSubs?.filter(s => s.status === 'approved').reduce((s, x) => s + Number(x.admin_score), 0) ?? 0;

  // Universitetlar bo'yicha umumiy ball
  const uniMap = new Map<string, { score: number; leaders: number }>();
  for (const r of ratings ?? []) {
    const u = r.profile.university;
    if (!u) continue;
    const cur = uniMap.get(u) ?? { score: 0, leaders: 0 };
    cur.score += r.total_score;
    cur.leaders += 1;
    uniMap.set(u, cur);
  }
  const topUniversities = [...uniMap.entries()]
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  const maxUniScore = topUniversities[0]?.score || 1;

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
        <div className="relative max-w-5xl mx-auto px-6 py-20 text-center text-white">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white/80 text-xs px-3 py-1.5 rounded-full mb-6 backdrop-blur-sm border border-white/20">
            <div className="w-1.5 h-1.5 bg-accent-400 rounded-full animate-pulse" />
            Real-time monitoring
          </div>
          <h1 className="font-display text-5xl font-bold mb-4 leading-tight">
            Yoshlar Akademiyasi
          </h1>
          <p className="text-primary-200 text-lg mb-4">Chirchiq Davlat Pedagogika Universiteti</p>
          <p className="text-primary-300 text-base max-w-xl mx-auto mb-10">
            Liderlarning faoliyat ko'rsatkichlarini kuzatib boradigan professional monitoring platforma
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link to="/ratings" className="btn-accent flex items-center gap-2">
              Reytingni ko'rish <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn-ghost !text-white !border-white/30 hover:!bg-white/10">
              Tizimga kirish
            </Link>
          </div>
        </div>
        <div className="h-8 bg-slate-50" style={{ clipPath: 'ellipse(60% 100% at 50% 100%)' }} />
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {[
            { icon: Star, label: 'Umumiy ball', value: totalBall.toFixed(0), color: 'text-amber-500', bg: 'bg-amber-50' },
            { icon: Users, label: 'Faol liderlar', value: ratings?.length ?? 0, color: 'text-blue-500', bg: 'bg-blue-50' },
            { icon: FileCheck, label: 'Yuborishlar', value: allSubs?.length ?? 0, color: 'text-emerald-500', bg: 'bg-emerald-50' },
            { icon: TrendingUp, label: 'Top lider', value: topLeader?.profile.full_name?.split(' ')[0] ?? '—', color: 'text-purple-500', bg: 'bg-purple-50' },
          ].map((s, i) => (
            <div key={i} className="card animate-slide-up" style={{ animationDelay: `${i * 80}ms` }}>
              <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>
                <s.icon size={20} className={s.color} />
              </div>
              <div className="text-2xl font-bold text-primary-900">{s.value}</div>
              <div className="text-xs text-primary-400 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Top 5 */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-primary-900">Top liderlar</h2>
              <Link to="/ratings" className="text-sm text-accent-600 hover:text-accent-500 flex items-center gap-1">
                Barchasi <ArrowRight size={14} />
              </Link>
            </div>
            {top5.length === 0 ? (
              <p className="text-sm text-primary-400 text-center py-6">Ma'lumot yo'q</p>
            ) : (
              <div className="space-y-3">
                {top5.map((entry) => (
                  <div key={entry.profile.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-primary-50">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-700 flex-shrink-0">
                      {entry.rank <= 3 ? ['🥇', '🥈', '🥉'][entry.rank - 1] : entry.rank}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-primary-900 truncate">{entry.profile.full_name}</div>
                      <div className="text-xs text-primary-400 truncate">
                        {entry.profile.university}
                      </div>
                    </div>
                    <div className="text-sm font-bold text-accent-600">{entry.total_score.toFixed(1)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Category progress */}
          <div className="card">
            <h2 className="font-bold text-primary-900 mb-4">Kategoriyalar bo'yicha</h2>
            <div className="space-y-4">
              {CATEGORIES.map(cat => {
                const catSubs = allSubs?.filter(s =>
                  s.status === 'approved' && s.indicator?.category_uz === cat.uz
                ) ?? [];
                const score = catSubs.reduce((s, x) => s + Number(x.admin_score), 0);
                return (
                  <div key={cat.uz}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-medium text-primary-800">{lang === 'uz' ? cat.uz : cat.ru}</span>
                      <span className="text-primary-500">{score.toFixed(0)}</span>
                    </div>
                    <ProgressBar value={score} max={cat.max * (ratings?.length || 1)} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Top universitetlar */}
        <div className="card mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-primary-900">Top universitetlar 🏛️</h2>
            <Link to="/ratings" className="text-sm text-accent-600 hover:text-accent-500 flex items-center gap-1">
              Barchasi <ArrowRight size={14} />
            </Link>
          </div>
          {topUniversities.length === 0 ? (
            <p className="text-sm text-primary-400 text-center py-6">Ma'lumot yo'q</p>
          ) : (
            <div className="space-y-3">
              {topUniversities.map((u, i) => (
                <div key={u.name} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-700 flex-shrink-0">
                    {i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="text-sm font-semibold text-primary-900 truncate pr-2">{u.name}</span>
                      <span className="text-sm font-bold text-accent-600 flex-shrink-0">{u.score.toFixed(1)}</span>
                    </div>
                    <ProgressBar value={u.score} max={maxUniScore} size="sm" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
