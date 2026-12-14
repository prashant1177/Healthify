import { formatMinutesToDuration } from '../utils/healthUtils.js';

export function WeeklyOverview({ sevenDayData, goals }) {
  const count = Math.max(1, sevenDayData.length);
  const avgCaloriesIn = Math.round(
    sevenDayData.reduce((sum, d) => sum + d.caloriesIntake, 0) / count
  );
  const avgWaterL = Number(
    (sevenDayData.reduce((sum, d) => sum + d.waterIntakeL, 0) / count).toFixed(2)
  );
  const avgSleepHours =
    sevenDayData.reduce((sum, d) => sum + d.sleepHours, 0) / count;
  const avgCaloriesBurned = Math.round(
    sevenDayData.reduce((sum, d) => sum + d.caloriesBurned, 0) / count
  );

  const metrics = [
    {
      label: 'Daily Calorie Intake',
      valueText: `${avgCaloriesIn.toLocaleString()} kcal`,
      targetText: `Goal ${goals.caloriesIntake.toLocaleString()} kcal`,
      percent: Math.min(100, Math.round((avgCaloriesIn / goals.caloriesIntake) * 100)),
      barColor: 'bg-[#65A878]',
    },
    {
      label: 'Water Consumption',
      valueText: `${avgWaterL.toFixed(1)} L`,
      targetText: `Goal ${(goals.waterIntakeMl / 1000).toFixed(1)} L`,
      percent: Math.min(
        100,
        Math.round(((avgWaterL * 1000) / goals.waterIntakeMl) * 100)
      ),
      barColor: 'bg-[#4C91B8]',
    },
    {
      label: 'Sleep Duration',
      valueText: formatMinutesToDuration(avgSleepHours * 60),
      targetText: `Goal ${goals.sleepHours}h`,
      percent: Math.min(100, Math.round((avgSleepHours / goals.sleepHours) * 100)),
      barColor: 'bg-[#636BAE]',
    },
    {
      label: 'Calories Burned',
      valueText: `${avgCaloriesBurned.toLocaleString()} kcal`,
      targetText: `Goal ${goals.caloriesBurned.toLocaleString()} kcal`,
      percent: Math.min(
        100,
        Math.round((avgCaloriesBurned / goals.caloriesBurned) * 100)
      ),
      barColor: 'bg-[#C8843B]',
    },
  ];

  return (
    <section className="bg-white rounded-2xl border border-[#E6E8E4] p-6 shadow-[0_1px_2px_rgba(26,29,27,0.03)]">
      <div className="flex items-baseline justify-between gap-4 mb-5">
        <div>
          <h2 className="text-base font-semibold text-[#1A1D1B]">Weekly Average</h2>
          <p className="mt-0.5 text-xs text-[#646B66]">
            7-day rolling averages across your daily targets
          </p>
        </div>
        <span className="text-xs font-medium text-[#646B66] whitespace-nowrap">
          Last 7 days
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
        {metrics.map((m) => (
          <div key={m.label} className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-[#545B56]">{m.label}</span>
              <span className="text-sm font-semibold text-[#1A1D1B] tabular-nums">
                {m.valueText}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#EFF2EE] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${m.barColor}`}
                style={{ width: `${m.percent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#7A827C] tabular-nums">
              <span>{m.targetText}</span>
              <span>{m.percent}%</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
