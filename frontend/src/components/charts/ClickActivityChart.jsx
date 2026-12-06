import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export default function ClickActivityChart({ data = [], height = 260 }) {
  if (!data || data.length === 0) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center text-sm text-ink-muted border border-dashed border-border rounded-xl"
      >
        No click activity recorded yet.
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="veloxClicksFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#D9541E" stopOpacity={0.24} />
              <stop offset="95%" stopColor="#D9541E" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#DDD5C3" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: '#57534E' }}
            tickFormatter={(val) => val.slice(5)}
            axisLine={{ stroke: '#DDD5C3' }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: '#57534E' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FAF7F0',
              borderColor: '#DDD5C3',
              borderRadius: '10px',
              fontSize: '12px',
              color: '#111111',
            }}
          />
          <Area
            type="monotone"
            dataKey="clicks"
            stroke="#D9541E"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#veloxClicksFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
