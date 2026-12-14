import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const METRIC_CONFIG = {
  caloriesIntake: {
    label: 'Calories Intake',
    unit: 'kcal',
    color: '#65A878',
    chartType: 'bar',
    formatValue: (v) => `${v.toLocaleString()} kcal`,
  },
  caloriesBurned: {
    label: 'Calories Burned',
    unit: 'kcal',
    color: '#C8843B',
    chartType: 'bar',
    formatValue: (v) => `${v.toLocaleString()} kcal`,
  },
  waterIntakeL: {
    label: 'Water Intake',
    unit: 'L',
    color: '#4C91B8',
    chartType: 'area',
    formatValue: (v) => `${v.toFixed(1)} L`,
  },
  sleepHours: {
    label: 'Sleep Duration',
    unit: 'hrs',
    color: '#636BAE',
    chartType: 'area',
    formatValue: (v) => `${v.toFixed(1)} hrs`,
  },
};

const METRIC_KEYS = [
  'caloriesIntake',
  'caloriesBurned',
  'waterIntakeL',
  'sleepHours',
];

function CustomChartTooltip({ active, payload, metricKey }) {
  if (!active || !payload || !payload.length) return null;
  const entry = payload[0];
  const cfg = METRIC_CONFIG[metricKey];

  return (
    <div className="bg-white border border-[#E6E8E4] rounded-xl px-3.5 py-2.5 shadow-[0_8px_24px_-6px_rgba(26,29,27,0.12)]">
      <p className="text-xs font-medium text-[#646B66]">
        {entry.payload.dayShort} · {entry.payload.fullDate}
      </p>
      <p className="mt-0.5 text-sm font-bold text-[#1A1D1B] tabular-nums">
        {cfg.formatValue(Number(entry.value))}
      </p>
    </div>
  );
}

export function HealthChart({ data, activeMetric, onChangeMetric }) {
  const cfg = METRIC_CONFIG[activeMetric];
  const values = data.map((d) => d[activeMetric]);
  const avg =
    values.reduce((acc, v) => acc + v, 0) / Math.max(1, values.length);

  const formattedAvg =
    activeMetric === 'caloriesIntake' || activeMetric === 'caloriesBurned'
      ? `${Math.round(avg).toLocaleString()} ${cfg.unit}`
      : `${avg.toFixed(1)} ${cfg.unit}`;

  return (
    <section className="bg-white rounded-2xl border border-[#E6E8E4] p-6 shadow-[0_1px_2px_rgba(26,29,27,0.03)] flex flex-col justify-between h-full">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-semibold text-[#1A1D1B]">
              Weekly Activity &amp; Health Trends
            </h2>
            <p className="mt-0.5 text-xs text-[#646B66]">
              7-day average:{' '}
              <span className="font-semibold text-[#1A1D1B] tabular-nums">
                {formattedAvg}
              </span>
            </p>
          </div>
        </div>

        {/* Interactive metric switcher */}
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F4F6F3] rounded-xl mb-6"
          role="tablist"
          aria-label="Chart metric selector"
        >
          {METRIC_KEYS.map((key) => {
            const isSelected = activeMetric === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onChangeMetric(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-white text-[#1A1D1B] shadow-[0_1px_2px_rgba(26,29,27,0.06)]'
                    : 'text-[#646B66] hover:text-[#1A1D1B]'
                }`}
              >
                {METRIC_CONFIG[key].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive chart container */}
      <div className="w-full h-64 sm:h-72 min-h-[256px]">
        <ResponsiveContainer width="100%" height="100%">
          {cfg.chartType === 'bar' ? (
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: -14, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#ECEEEB"
              />
              <XAxis
                dataKey="dayShort"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#646B66', fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#7A827C', fontSize: 11 }}
                width={52}
              />
              <Tooltip
                cursor={{ fill: '#F4F6F3' }}
                content={<CustomChartTooltip metricKey={activeMetric} />}
              />
              <Bar
                dataKey={activeMetric}
                fill={cfg.color}
                radius={[8, 8, 2, 2]}
                maxBarSize={38}
              />
            </BarChart>
          ) : (
            <AreaChart
              data={data}
              margin={{ top: 8, right: 8, left: -14, bottom: 0 }}
            >
              <defs>
                <linearGradient id={`grad-${activeMetric}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={cfg.color} stopOpacity={0.22} />
                  <stop offset="95%" stopColor={cfg.color} stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#ECEEEB"
              />
              <XAxis
                dataKey="dayShort"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#646B66', fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#7A827C', fontSize: 11 }}
                width={52}
              />
              <Tooltip
                content={<CustomChartTooltip metricKey={activeMetric} />}
              />
              <Area
                type="monotone"
                dataKey={activeMetric}
                stroke={cfg.color}
                strokeWidth={2.5}
                fill={`url(#grad-${activeMetric})`}
                activeDot={{ r: 5, fill: cfg.color, stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
}
