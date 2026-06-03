import { useAllSubmissions } from '../../hooks/useSubmissions';
import { useIndicators } from '../../hooks/useIndicators';
import { useRatings } from '../../hooks/useRatings';
import { useLanguage } from '../../hooks/useLanguage';
import { SimpleBarChart } from '../../components/charts/BarChart';
import { StatusPieChart } from '../../components/charts/StatusPieChart';
import { PageLoader } from '../../components/ui/LoadingSpinner';

export function StatisticsPage() {
  const { data: subs, isLoading } = useAllSubmissions();
  const { data: indicators } = useIndicators();
  const { data: ratings } = useRatings();
  const { lang, t } = useLanguage();

  if (isLoading) return <PageLoader />;

  const approved = subs?.filter(s => s.status === 'approved') ?? [];
  const pending = subs?.filter(s => s.status === 'pending').length ?? 0;
  const rejected = subs?.filter(s => s.status === 'rejected').length ?? 0;
  const totalScore = approved.reduce((s, x) => s + Number(x.admin_score), 0);
  const avgScore = ratings?.length ? (totalScore / ratings.length).toFixed(1) : '0';
  const approvalRate = subs?.length ? ((approved.length / subs.length) * 100).toFixed(0) : '0';

  const byIndicator = indicators?.map(ind => ({
    name: lang === 'uz' ? ind.name_uz.slice(0, 30) : ind.name_ru.slice(0, 30),
    value: approved.filter(s => s.indicator_id === ind.id).reduce((s, x) => s + Number(x.admin_score), 0),
  })).sort((a, b) => b.value - a.value) ?? [];

  const facultyMap = new Map<string, { name: string; score: number }>();
  for (const r of ratings ?? []) {
    const name = r.profile.university;
    if (!name) continue;
    const existing = facultyMap.get(name);
    if (existing) existing.score += r.total_score;
    else facultyMap.set(name, { name, score: r.total_score });
  }
  const byFaculty = [...facultyMap.values()].sort((a, b) => b.score - a.score)
    .map(f => ({ name: f.name.slice(0, 20), value: f.score }));

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-primary-900 mb-6">{t.stats.title}</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: t.stats.totalLeaders, value: ratings?.length ?? 0 },
          { label: t.stats.totalSubmissions, value: subs?.length ?? 0 },
          { label: t.stats.avgScore, value: avgScore },
          { label: t.stats.approvalRate, value: `${approvalRate}%` },
        ].map((s, i) => (
          <div key={i} className="card text-center">
            <div className="text-3xl font-bold text-primary-900 mb-1">{s.value}</div>
            <div className="text-xs text-primary-400">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* By indicator */}
        <div className="card">
          <h2 className="font-bold text-primary-900 mb-4">{t.stats.byIndicator}</h2>
          <SimpleBarChart data={byIndicator} layout="vertical" />
        </div>

        {/* Status pie */}
        <div className="card">
          <h2 className="font-bold text-primary-900 mb-4">{t.stats.byStatus}</h2>
          <StatusPieChart pending={pending} approved={approved.length} rejected={rejected} />
        </div>

        {/* By faculty */}
        <div className="card lg:col-span-2">
          <h2 className="font-bold text-primary-900 mb-4">{t.stats.byFaculty}</h2>
          <SimpleBarChart data={byFaculty} layout="horizontal" />
        </div>
      </div>
    </div>
  );
}
