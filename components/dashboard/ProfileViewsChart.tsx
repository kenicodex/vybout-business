'use client';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Panel } from '@/components/business';

export default function ProfileViewsChart({ series }: { series: { day: string; views: number }[] }) {
  return (
    <Panel title="Profile views this week" className="h-80">
      <ResponsiveContainer width="100%" height="85%">
        <BarChart data={series} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
          <XAxis dataKey="day" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="views" fill="#2563eb" />
        </BarChart>
      </ResponsiveContainer>
    </Panel>
  );
}
