import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface Props {
  pending: number;
  approved: number;
  rejected: number;
}

export function StatusPieChart({ pending, approved, rejected }: Props) {
  const data = [
    { name: 'Tasdiqlandi', value: approved, color: '#16a085' },
    { name: 'Kutilmoqda', value: pending, color: '#f59e0b' },
    { name: "Rad etildi", value: rejected, color: '#ef4444' },
  ].filter(d => d.value > 0);

  if (data.length === 0) {
    return <div className="flex items-center justify-center h-48 text-sm text-primary-400">Ma'lumot yo'q</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3}>
          {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
        </Pie>
        <Tooltip
          contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }}
          formatter={(v) => [v, 'ta']}
        />
        <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
