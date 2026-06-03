import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

interface Props {
  data: { name: string; value: number; max?: number }[];
  layout?: 'horizontal' | 'vertical';
  color?: string;
}

export function SimpleBarChart({ data, layout = 'vertical', color = '#16a085' }: Props) {
  if (layout === 'vertical') {
    return (
      <ResponsiveContainer width="100%" height={Math.max(200, data.length * 40)}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e8f0f7" />
          <XAxis type="number" tick={{ fontSize: 11, fill: '#3975aa' }} />
          <YAxis type="category" dataKey="name" width={200} tick={{ fontSize: 11, fill: '#1a3c5e' }} />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }}
            formatter={(v) => [typeof v === 'number' ? v.toFixed(1) : v, 'Ball']}
          />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} fill={color} />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 0, right: 10, left: 0, bottom: 40 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8f0f7" />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#1a3c5e' }} angle={-35} textAnchor="end" interval={0} />
        <YAxis tick={{ fontSize: 11, fill: '#3975aa' }} />
        <Tooltip
          contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }}
          formatter={(v) => [typeof v === 'number' ? v.toFixed(1) : v, 'Ball']}
        />
        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
          {data.map((_, i) => <Cell key={i} fill={`hsl(${180 + i * 20}, 60%, ${45 - i * 2}%)`} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
