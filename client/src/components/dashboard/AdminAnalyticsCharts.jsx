import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { SectionCard } from './DashboardUI.jsx';

const colors = {
  axis: 'var(--chart-axis)',
  grid: 'var(--chart-grid)',
  crimson: 'var(--chart-crimson)',
  crimsonSoft: 'var(--chart-crimson-soft)',
  gold: 'var(--chart-gold)',
  green: 'var(--chart-green)',
  mauve: 'var(--chart-mauve)',
  tooltip: 'var(--chart-tooltip-bg)',
  tooltipText: 'var(--chart-tooltip-text)',
};

const formatMonth = (value) => {
  const date = new Date(`${value}-01T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    year: '2-digit',
    timeZone: 'UTC',
  }).format(date);
};

function ChartTooltip({ active, payload, label, colors }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border px-3 py-2 shadow-warm-lg" style={{
      backgroundColor: colors.tooltip,
      borderColor: colors.grid,
      color: colors.tooltipText,
    }}>
      {label && <p className="mb-1 text-xs font-semibold">{label}</p>}
      {payload.map((item) => (
        <p key={item.dataKey} className="text-xs">
          <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: item.color || item.fill }} aria-hidden="true" />
          {item.name || item.dataKey}: <strong className="tabular-nums">{item.value}</strong>
        </p>
      ))}
    </div>
  );
}

function ChartCard({ title, children }) {
  return (
    <SectionCard title={title} className="min-w-0 p-4 sm:p-5">
      <div className="h-72 min-h-[18rem] min-w-0 w-full">{children}</div>
    </SectionCard>
  );
}

export default function AdminAnalyticsCharts({ data }) {
  const commonMargin = { top: 8, right: 12, left: -20, bottom: 4 };
  const pieColors = [colors.crimson, colors.gold, colors.green, colors.mauve, colors.crimsonSoft];
  const tooltip = <Tooltip content={<ChartTooltip colors={colors} />} />;
  const axisTick = { fill: colors.axis, fontSize: 12 };

  return (
    <>
      <ChartCard title="Requests by blood group">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.requestsByBloodGroup || []} margin={commonMargin}>
            <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="bloodGroup" tick={axisTick} axisLine={{ stroke: colors.grid }} tickLine={false} />
            <YAxis allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
            {tooltip}
            <Legend wrapperStyle={{ color: colors.axis, fontSize: 12 }} />
            <Bar dataKey="count" name="Requests" fill={colors.crimson} radius={[7, 7, 0, 0]} maxBarSize={46} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Donations per month">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.donationsPerMonth || []} margin={commonMargin}>
            <defs>
              <linearGradient id="donationsAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.crimson} stopOpacity={0.35} />
                <stop offset="95%" stopColor={colors.crimson} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" tickFormatter={formatMonth} tick={{ ...axisTick, fontSize: 11 }} axisLine={{ stroke: colors.grid }} tickLine={false} />
            <YAxis allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
            {tooltip}
            <Legend wrapperStyle={{ color: colors.axis, fontSize: 12 }} />
            <Area type="monotone" dataKey="count" name="Donations" stroke={colors.crimson} strokeWidth={2.5} fill="url(#donationsAreaFill)" activeDot={{ r: 5 }} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Users by role">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data.usersByRole || []}
              dataKey="count"
              nameKey="role"
              cx="50%"
              cy="48%"
              innerRadius={54}
              outerRadius={92}
              paddingAngle={3}
              stroke={colors.tooltip}
              strokeWidth={3}
              isAnimationActive
            >
              {(data.usersByRole || []).map((entry, index) => (
                <Cell key={entry.role} fill={pieColors[index % pieColors.length]} />
              ))}
            </Pie>
            {tooltip}
            <Legend verticalAlign="bottom" height={28} wrapperStyle={{ color: colors.axis, fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Requests by status">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.requestsByStatus || []} margin={commonMargin}>
            <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="status" tick={axisTick} axisLine={{ stroke: colors.grid }} tickLine={false} />
            <YAxis allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
            {tooltip}
            <Legend wrapperStyle={{ color: colors.axis, fontSize: 12 }} />
            <Bar dataKey="count" name="Requests" fill={colors.gold} radius={[7, 7, 0, 0]} maxBarSize={56} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </>
  );
}
