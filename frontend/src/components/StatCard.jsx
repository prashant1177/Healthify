const TONE_MAP = {
  green: {
    iconBg: 'bg-[#EEF6F0]',
    iconColor: 'text-[#65A878]',
    barColor: 'bg-[#65A878]',
  },
  sky: {
    iconBg: 'bg-[#EDF5FA]',
    iconColor: 'text-[#4C91B8]',
    barColor: 'bg-[#4C91B8]',
  },
  indigo: {
    iconBg: 'bg-[#F0F1FA]',
    iconColor: 'text-[#636BAE]',
    barColor: 'bg-[#636BAE]',
  },
  amber: {
    iconBg: 'bg-[#FBF4E9]',
    iconColor: 'text-[#C8843B]',
    barColor: 'bg-[#C8843B]',
  },
};

export function StatCard({
  title,
  value,
  target,
  subtitle,
  progressPercent,
  icon: Icon,
  accentTone = 'green',
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(progressPercent)));
  const tone = TONE_MAP[accentTone] || TONE_MAP.green;

  return (
    <div className="bg-white rounded-2xl border border-[#E6E8E4] p-5 shadow-[0_1px_2px_rgba(26,29,27,0.03)] flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-[#646B66]">{title}</p>
          <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
            <span className="text-2xl font-bold tracking-tight text-[#1A1D1B]">
              {value}
            </span>
            <span className="text-sm font-medium text-[#7A827C]">{target}</span>
          </div>
        </div>
        <div
          className={`flex items-center justify-center w-10 h-10 rounded-xl shrink-0 ${tone.iconBg} ${tone.iconColor}`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-[#646B66] mb-1.5">
          <span>{subtitle}</span>
          <span className="font-medium text-[#1A1D1B] tabular-nums">{clamped}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#EFF2EE] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${tone.barColor}`}
            style={{ width: `${clamped}%` }}
          />
        </div>
      </div>
    </div>
  );
}
